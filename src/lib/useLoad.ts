import { useCallback, useEffect, useState } from 'react'

type State<T> = { status: 'loading' } | { status: 'error' } | { status: 'ready'; data: T }

/** Loads data when a screen opens. Give it a function that never changes, or useCallback. */
export function useLoad<T>(load: () => Promise<T>) {
  const [state, setState] = useState<State<T>>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    load().then(
      (data) => isCurrent && setState({ status: 'ready', data }),
      (error: unknown) => {
        if (!isCurrent) return
        console.error('Could not load this screen.', error)
        setState({ status: 'error' })
      },
    )
    return () => {
      isCurrent = false
    }
  }, [load, attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((now) => now + 1)
  }, [])
  return { state, retry }
}
