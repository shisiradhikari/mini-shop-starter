import { Button } from '@/components/ui/button'
import type { Product } from '@/features/catalog/types'

type Props = { product: Product; onMessage: (message: string) => void }

/** Shares a link to the book's page, never the book's text. */
export function ShareButton({ product, onMessage }: Props) {
  async function share() {
    const url = `${window.location.origin}/books/${product.id}`
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, url })
        return
      }
      await navigator.clipboard.writeText(url)
      onMessage(`The link to ${product.name} was copied.`)
    } catch (error) {
      // The reader closed the share panel, so there is nothing to say.
      if (error instanceof DOMException && error.name === 'AbortError') return
      onMessage(`Copy this link to share ${product.name}: ${url}`)
    }
  }
  return (
    <Button variant="ghost" aria-label={`Share ${product.name}`} onClick={share} className="bg-muted px-3">
      Share
    </Button>
  )
}
