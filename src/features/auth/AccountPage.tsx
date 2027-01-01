import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router'
import { Field } from '@/components/Field'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { isPractice } from '@/lib/practice'
import { useLoad } from '@/lib/useLoad'
import { useCart } from '@/features/cart/CartContext'
import { clearPlaces } from '@/features/library/readingPlace'
import { loadDisplayName, logOut, saveDisplayName, saveNewPassword } from './auth'
import { useAuth } from './AuthContext'
import { useRole } from './useRole'
import { LoginForm } from './components/LoginForm'
import { ErrorNotice } from './components/Notice'
import { PasswordField } from './components/PasswordField'

function NewPassword() {
  const { finishReset } = useAuth()
  const [password, setPassword] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isBusy) return
    setIsBusy(true)
    const problem = await saveNewPassword(password)
    setIsBusy(false)
    setError(problem)
    if (!problem) finishReset()
  }

  return (
    <>
      <h1 className="text-3xl font-bold">Choose a new password</h1>
      <Card className="mt-6 p-4 sm:p-6">
        <form onSubmit={submit} className="grid gap-4">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <PasswordField value={password} onChange={setPassword} isNew />
          <Button type="submit" aria-disabled={isBusy} className="mt-2 aria-disabled:opacity-50">
            {isBusy ? 'Please wait…' : 'Save password'}
          </Button>
        </form>
      </Card>
    </>
  )
}

function DisplayName({ userId }: { userId: string }) {
  const load = useCallback(() => loadDisplayName(userId), [userId])
  const { state, retry } = useLoad(load)
  const [message, setMessage] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get('display_name') ?? '').trim()
    try {
      await saveDisplayName(userId, name)
      setMessage('Your name is saved.')
    } catch {
      setMessage('Your name was not saved. Please try again.')
    }
  }

  if (state.status !== 'ready') return <LoadStatus status={state.status} what="your name" onRetry={retry} />
  return (
    <Card className="mt-4 p-4 sm:p-6">
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label="Name other readers see"
          name="display_name"
          maxLength={50}
          autoComplete="nickname"
          defaultValue={state.data}
          hint="Shown on your reviews and shared playlist. Do not use your email."
        />
        <Button type="submit" variant="outline">Save name</Button>
        <p role="status" className="font-medium empty:hidden">{message}</p>
      </form>
    </Card>
  )
}

function Account({ email, userId }: { email: string; userId: string }) {
  const { clear } = useCart()
  const role = useRole()
  const [error, setError] = useState<string | null>(null)

  async function handleLogOut() {
    const problem = await logOut()
    setError(problem)
    if (problem) return
    // The next person on this phone should not see this customer's cart or reading.
    clear()
    clearPlaces()
  }

  return (
    <>
      <h1 className="text-3xl font-bold">My account</h1>
      <Card className="mt-6 p-4 sm:p-6">
        <p className="text-muted-foreground">You are logged in as</p>
        <p className="mt-1 font-semibold wrap-anywhere">{email}</p>
        <div className="mt-6 grid gap-2">
          {role === 'admin' && <Button asChild><Link to="/admin">Admin panel</Link></Button>}
          <Button asChild variant={role === 'admin' ? 'outline' : 'default'}><Link to="/my-books">My books</Link></Button>
          <Button asChild variant="outline"><Link to="/orders">My orders</Link></Button>
          <Button variant="ghost" onClick={handleLogOut}>Log out</Button>
        </div>
        {error && <div className="mt-4"><ErrorNotice>{error}</ErrorNotice></div>}
      </Card>
      <DisplayName userId={userId} />
    </>
  )
}

/** Only go back to a page in this shop, never to another website. */
const isOwnPage = (path: string) => /^\/(orders|checkout|admin|books|my-books|read)(\/[\w-]+)*(\?tab=\w+)?$/.test(path)

export function AccountPage() {
  const { status, user, linkFailed, isResetting, start } = useAuth()
  const [params] = useSearchParams()
  const next = params.get('next')

  // Download the login package while the customer types.
  useEffect(start, [start])

  if (status === 'customer' && !isResetting && next !== null && isOwnPage(next)) return <Navigate to={next} replace />

  return (
    <div className="mx-auto max-w-md">
      <title>Account | Mini Shop</title>
      {status === 'loading' && <p role="status" className="text-muted-foreground">Checking your login…</p>}
      {status === 'error' && (
        <div className="grid gap-4">
          <ErrorNotice>We could not check your login. Check your internet connection.</ErrorNotice>
          <Button onClick={start}>Try again</Button>
        </div>
      )}
      {isPractice && <Button asChild variant="outline" className="mb-6 w-full"><Link to="/admin">Practice preview: open Admin</Link></Button>}
      {status === 'guest' && <LoginForm linkFailed={linkFailed} />}
      {/* People can save books before they log in, so these links are always here. */}
      {status !== 'customer' && (
        <nav aria-label="Your pages" className="mt-6 grid grid-cols-2 gap-2">
          <Button asChild variant="outline"><Link to="/my-books">My books</Link></Button>
          <Button asChild variant="outline"><Link to="/orders">My orders</Link></Button>
        </nav>
      )}
      {status === 'customer' && user && (isResetting ? <NewPassword /> : <Account email={user.email ?? ''} userId={user.id} />)}
    </div>
  )
}
