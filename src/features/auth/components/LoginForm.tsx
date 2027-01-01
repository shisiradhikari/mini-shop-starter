import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'
import { logIn, sendResetLink, signUp } from '../auth'
import { ErrorNotice } from './Notice'
import { PasswordField } from './PasswordField'

type Mode = 'login' | 'signup' | 'forgot'

const words = {
  login: {
    title: 'Welcome back',
    text: 'Log in to pay, see your orders and read your online books. Your cart will stay as it is.',
    button: 'Log in',
  },
  signup: {
    title: 'Create your account',
    text: 'You need an account to pay, rent and read online. Your cart will stay as it is.',
    button: 'Sign up',
  },
  forgot: {
    title: 'Forgot your password?',
    text: 'Type your email and we will send you a link to choose a new one.',
    button: 'Send link',
  },
}

export function LoginForm({ linkFailed }: { linkFailed: boolean }) {
  const emailId = useId()
  const [mode, setMode] = useState<Mode>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isBusy, setIsBusy] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState<string | null>(
    linkFailed ? 'That email link is old or already used. Log in, or ask for a new link.' : null,
  )

  function change(next: Mode) {
    setMode(next)
    setError(null)
    setIsSent(false)
    setPassword('')
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (isBusy) return
    setIsBusy(true)
    setError(null)
    const address = email.trim()
    const problem =
      mode === 'login'
        ? await logIn(address, password)
        : mode === 'signup'
          ? await signUp(address, password)
          : await sendResetLink(address)
    setIsBusy(false)
    setError(problem)
    if (!problem && mode !== 'login') {
      setPassword('')
      setIsSent(true)
    }
  }

  if (isSent) {
    return (
      <div role="status">
        <h1 className="text-3xl font-bold">Check your email</h1>
        {/* The same words whether or not the account exists, to keep customers private. */}
        <p className="mt-2 max-w-prose wrap-anywhere text-muted-foreground">
          {mode === 'signup'
            ? `If ${email.trim()} is new here, we sent it a link. Open the link to finish signing up. If you already have an account, log in.`
            : `If ${email.trim()} has an account, we sent it a link to choose a new password.`}
        </p>
        <p className="mt-2 text-muted-foreground">Can't see it? Look in your spam folder.</p>
        <Button onClick={() => change('login')} className="mt-6">Back to log in</Button>
      </div>
    )
  }

  const { title, text, button } = words[mode]
  return (
    <>
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="mt-2 text-muted-foreground">{text}</p>

      <Card className="mt-6 p-4 sm:p-6">
        {mode !== 'forgot' && (
          <div role="group" aria-label="Log in or sign up" className="mb-6 flex rounded-lg bg-muted p-1">
            {(['login', 'signup'] as const).map((value) => (
              <Button
                key={value}
                variant="ghost"
                type="button"
                aria-pressed={mode === value}
                onClick={() => mode !== value && change(value)}
                className={cn(
                  'flex-1',
                  mode === value ? 'bg-card text-primary shadow-sm hover:bg-card' : 'text-muted-foreground',
                )}
              >
                {words[value].button}
              </Button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="grid gap-4">
          {error && <ErrorNotice>{error}</ErrorNotice>}
          <div>
            <label htmlFor={emailId} className="font-medium">Email</label>
            <Input
              id={emailId}
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="mt-2"
            />
          </div>
          {mode !== 'forgot' && (
            <PasswordField
              key={mode}
              value={password}
              onChange={setPassword}
              isNew={mode === 'signup'}
            />
          )}
          <Button type="submit" aria-disabled={isBusy} className="mt-2 aria-disabled:opacity-50">
            {isBusy ? 'Please wait…' : button}
          </Button>
        </form>

        {mode !== 'signup' && (
          <Button
            variant="ghost"
            type="button"
            onClick={() => change(mode === 'login' ? 'forgot' : 'login')}
            className="mt-4 w-full text-primary"
          >
            {mode === 'login' ? 'Forgot password?' : 'Back to log in'}
          </Button>
        )}
      </Card>

      <Button asChild variant="ghost" className="mt-4 w-full text-muted-foreground">
        <Link to="/">Continue browsing without an account</Link>
      </Button>
    </>
  )
}
