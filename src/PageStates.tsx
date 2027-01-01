import { Button } from '@/components/ui/button'

export function LoadingPage() {
  return <p role="status" className="p-6 text-muted-foreground">Loading…</p>
}

/** Shows when a page cannot download or stops working. */
export function ErrorPage() {
  return (
    <main className="mx-auto max-w-xl p-6">
      <title>Something went wrong | Mini Shop</title>
      <h1 className="text-3xl font-bold">Something went wrong</h1>
      <p className="mt-2 text-muted-foreground">Check your internet connection, then try again.</p>
      <Button onClick={() => window.location.reload()} className="mt-6">Try again</Button>
    </main>
  )
}
