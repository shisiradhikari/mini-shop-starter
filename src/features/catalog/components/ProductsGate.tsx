import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { useProducts } from '../ProductsContext'

/** Shows its children once the books have loaded, or a way to try again. */
export function ProductsGate({ children }: { children: ReactNode }) {
  const { status, reload } = useProducts()
  if (status === 'loading') {
    return <p role="status" className="mt-8 text-muted-foreground">Loading books…</p>
  }
  if (status === 'error') {
    return (
      <div role="alert" className="mt-8 rounded-lg bg-muted p-6">
        <p className="font-semibold">We could not load the books.</p>
        <p className="mt-1">Check your internet connection, then try again.</p>
        <Button onClick={reload} className="mt-4">Try again</Button>
      </div>
    )
  }
  return children
}
