import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router'
import { Button } from '@/components/ui/button'
import { isPractice } from '@/lib/practice'
import { useAuth } from '../AuthContext'

type Props = { title: string; text: string; children: ReactNode }

/** Hides a private page from guests. Supabase rules protect the data itself. */
export function RequireLogin({ title, text, children }: Props) {
  const { status, start } = useAuth()
  const { pathname } = useLocation()
  if (status === 'customer' || isPractice) return children
  return (
    <>
      <title>{`${title} | Mini Shop`}</title>
      <h1 className="text-3xl font-bold">{title}</h1>
      {status === 'loading' && <p role="status" className="mt-4 text-muted-foreground">Checking your login…</p>}
      {status === 'error' && (
        <div role="alert" className="mt-6 rounded-lg bg-muted p-6">
          <p>We could not check your login. Check your internet connection.</p>
          <Button onClick={start} className="mt-4">Try again</Button>
        </div>
      )}
      {status === 'guest' && (
        <>
          <p className="mt-2 max-w-prose text-muted-foreground">{text}</p>
          <Button asChild className="mt-6">
            <Link to={`/account?next=${encodeURIComponent(pathname)}`}>Log in</Link>
          </Button>
        </>
      )}
    </>
  )
}
