import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useAuth } from '@/features/auth/AuthContext'
import { readSaved, writeSaved } from '@/lib/storage'
import { changeSaved, changeShared, openPlaylist } from './library'

// A guest's list stays in this browser. After login, it moves to the reader's account.
const storageKey = 'mini-shop-playlist'

function readGuestList(): string[] {
  const saved = readSaved(storageKey)
  return Array.isArray(saved) ? saved.filter((id) => typeof id === 'string') : []
}

function writeGuestList(ids: string[]) {
  writeSaved(storageKey, ids.length > 0 ? ids : null)
}

type PlaylistValue = {
  savedIds: string[]
  toggle: (productId: string) => void
  isShared: boolean
  share: (isShared: boolean) => void
  /** Why the last change failed, or an empty string. */
  problem: string
}

const PlaylistContext = createContext<PlaylistValue | null>(null)

export function PlaylistProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const userId = user?.id
  const [savedIds, setSavedIds] = useState(readGuestList)
  const [isShared, setIsShared] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    setProblem('')
    if (!userId) {
      setSavedIds(readGuestList())
      setIsShared(false)
      return
    }
    let isCurrent = true
    openPlaylist(userId, readGuestList()).then(
      (playlist) => {
        writeGuestList([])
        if (!isCurrent) return
        setSavedIds(playlist.savedIds)
        setIsShared(playlist.isShared)
      },
      (error: unknown) => {
        console.error('Could not load the playlist.', error)
        if (isCurrent) setProblem('We could not load your saved books. Refresh the page to try again.')
      },
    )
    return () => {
      isCurrent = false
    }
  }, [userId])

  // Keep other open tabs of the shop up to date for guests.
  useEffect(() => {
    if (userId) return
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setSavedIds(readGuestList())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [userId])

  function toggle(productId: string) {
    const isSaved = !savedIds.includes(productId)
    const change = (ids: string[], add: boolean) => {
      const rest = ids.filter((id) => id !== productId)
      return add ? [productId, ...rest] : rest
    }
    const next = change(savedIds, isSaved)
    setSavedIds(next)
    setProblem('')
    if (!userId) return writeGuestList(next)
    changeSaved(userId, productId, isSaved).catch(() => {
      setSavedIds((now) => change(now, !isSaved))
      setProblem('Your playlist was not changed. Please try again.')
    })
  }

  function share(next: boolean) {
    setIsShared(next)
    setProblem('')
    if (!userId) return
    changeShared(userId, next).catch(() => {
      setIsShared(!next)
      setProblem('Sharing was not changed. Please try again.')
    })
  }

  return (
    <PlaylistContext value={{ savedIds, toggle, isShared, share, problem }}>{children}</PlaylistContext>
  )
}

export function usePlaylist() {
  const playlist = useContext(PlaylistContext)
  if (!playlist) throw new Error('usePlaylist must be used inside PlaylistProvider')
  return playlist
}
