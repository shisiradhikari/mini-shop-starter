import { Bookmark } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Product } from '@/features/catalog/types'
import { cn } from '@/lib/utils'
import { usePlaylist } from '../PlaylistContext'

type Props = {
  product: Product
  /** Show only the icon, for use on a card. */
  iconOnly?: boolean
  className?: string
}

export function SaveButton({ product, iconOnly = false, className }: Props) {
  const { savedIds, toggle } = usePlaylist()
  const isSaved = savedIds.includes(product.id)
  return (
    <Button
      variant={iconOnly ? 'ghost' : 'outline'}
      aria-pressed={isSaved}
      aria-label={iconOnly ? `Save ${product.name} to my playlist` : undefined}
      onClick={() => toggle(product.id)}
      className={cn(iconOnly && 'size-11 p-0', className)}
    >
      <Bookmark aria-hidden="true" className={cn('text-primary', isSaved && 'fill-current')} />
      {!iconOnly && (isSaved ? 'Saved to my playlist' : 'Save to my playlist')}
    </Button>
  )
}
