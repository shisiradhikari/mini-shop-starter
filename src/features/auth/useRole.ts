import { useEffect, useState } from 'react'
import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'
import { useAuth } from './AuthContext'

type Role = 'loading' | 'error' | 'customer' | 'admin'

/** Used only to show or hide screens. Supabase checks the role again on every change. */
export function useRole(): Role {
  const { user } = useAuth()
  const userId = user?.id
  const [found, setFound] = useState<{ userId: string; role: Role } | null>(null)

  useEffect(() => {
    if (!userId) return
    let isCurrent = true
    const finish = (role: Role) => isCurrent && setFound({ userId, role })
    getSupabase()
      .then((supabase) => supabase.from('profiles').select('role').eq('id', userId).single())
      .then(
        ({ data, error }) => finish(error ? 'error' : data.role === 'admin' ? 'admin' : 'customer'),
        () => finish('error'),
      )
    return () => {
      isCurrent = false
    }
  }, [userId])

  if (isPractice) return 'admin'
  return found && found.userId === userId ? found.role : 'loading'
}
