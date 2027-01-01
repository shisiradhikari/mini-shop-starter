import type { User } from '@supabase/supabase-js'
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { getSupabase, sessionKey, supabaseConfig } from '@/lib/supabase'

// Links in Supabase emails return with details after the #. Read them before Supabase clears them.
const linkDetails = new URLSearchParams(window.location.hash.slice(1))
const cameFromEmail = linkDetails.has('access_token')

function hasSavedSession() {
  try {
    return localStorage.getItem(sessionKey) !== null
  } catch {
    return false
  }
}

type Auth = {
  status: 'loading' | 'guest' | 'customer' | 'error'
  user: User | null
  /** The email link was old or already used. */
  linkFailed: boolean
  /** The customer opened a "reset password" link and must choose a new one. */
  isResetting: boolean
  finishReset: () => void
  /** Get login ready. Guests who only browse never need it. */
  start: () => void
}

const AuthContext = createContext<Auth | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isWanted, setIsWanted] = useState(
    () => supabaseConfig !== null && (cameFromEmail || hasSavedSession()),
  )
  const [status, setStatus] = useState<Auth['status']>(isWanted ? 'loading' : 'guest')
  const [user, setUser] = useState<User | null>(null)
  const [isResetting, setIsResetting] = useState(linkDetails.get('type') === 'recovery')

  useEffect(() => {
    if (!isWanted) return
    let isCurrent = true
    let stop: (() => void) | undefined
    getSupabase().then(
      (supabase) => {
        if (!isCurrent) return
        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          setUser(session?.user ?? null)
          setStatus(session ? 'customer' : 'guest')
        })
        stop = () => data.subscription.unsubscribe()
      },
      () => {
        if (!isCurrent) return
        // Try again when login is next needed.
        setIsWanted(false)
        setStatus((now) => (now === 'loading' ? 'error' : now))
      },
    )
    return () => {
      isCurrent = false
      stop?.()
    }
  }, [isWanted])

  const start = useCallback(() => {
    if (!supabaseConfig) return
    setIsWanted(true)
    setStatus((now) => (now === 'error' ? 'loading' : now))
  }, [])
  const finishReset = useCallback(() => setIsResetting(false), [])

  return (
    <AuthContext
      value={{
        status,
        user,
        linkFailed: linkDetails.has('error'),
        isResetting,
        finishReset,
        start,
      }}
    >
      {children}
    </AuthContext>
  )
}

export function useAuth() {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside AuthProvider')
  return auth
}
