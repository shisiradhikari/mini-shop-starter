import { Button } from './ui/button'

type Props = { status: 'loading' | 'error'; what: string; onRetry: () => void }

export function LoadStatus({ status, what, onRetry }: Props) {
  if (status === 'loading') {
    return <p role="status" className="mt-6 text-muted-foreground">Loading {what}…</p>
  }
  return (
    <div role="alert" className="mt-6 rounded-lg bg-muted p-6">
      <p className="font-semibold">We could not load {what}.</p>
      <p className="mt-1">Check your internet connection, then try again.</p>
      <Button onClick={onRetry} className="mt-4">Try again</Button>
    </div>
  )
}
