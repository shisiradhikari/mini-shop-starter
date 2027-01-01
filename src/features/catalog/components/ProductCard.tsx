import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { SaveButton } from '@/features/library/components/SaveButton'
import type { Product } from '../types'
import { BookCover } from './BookCover'
import { StockText } from './StockText'
import { WayPrices } from './WayPrices'

type Props = {
  product: Product
  /** Buttons under the book. They replace the bookmark. */
  actions?: ReactNode
}

export function ProductCard({ product, actions }: Props) {
  return (
    <Card className="relative flex h-full flex-col p-4 transition-shadow focus-within:ring-2 focus-within:ring-ring hover:shadow-md">
      <div className="flex flex-1 gap-4">
        <BookCover product={product} className="w-24 shrink-0 self-start lg:w-20 xl:w-28" />
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex justify-between gap-1">
            <div className="min-w-0">
              <h3 className="text-lg leading-snug font-semibold">
                {/* The link covers the whole card, so the card is one big tap target. */}
                <Link
                  to={`/books/${product.id}`}
                  className="outline-none after:absolute after:inset-0 after:rounded-lg"
                >
                  {product.name}
                </Link>
              </h3>
              <p className="text-sm text-muted-foreground">{product.author}</p>
            </div>
            {!actions && (
              <SaveButton product={product} iconOnly className="relative z-1 -mt-2 -mr-2" />
            )}
          </div>
          <div className="mt-1 mb-3 flex flex-wrap items-center gap-x-2 gap-y-1">
            <StockText stock={product.stock} />
            {product.trending && <Badge>Trending</Badge>}
          </div>
          <div className="mt-auto"><WayPrices product={product} /></div>
        </div>
      </div>
      {actions && <div className="relative z-1 mt-4 flex gap-2">{actions}</div>}
    </Card>
  )
}
