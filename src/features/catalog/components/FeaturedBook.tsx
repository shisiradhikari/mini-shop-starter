import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import type { Product } from '../types'
import { BookCover } from './BookCover'

/** One large card for the newest book. It sits below the search on every screen. */
export function FeaturedBook({ product }: { product: Product }) {
  return (
    <section aria-labelledby="latest-book">
      <Card className="flex gap-4 p-4 sm:gap-6 sm:p-6">
        <BookCover product={product} decorative className="w-28 shrink-0 self-start sm:w-40" />
        <div className="flex min-w-0 flex-1 flex-col items-start">
          <h2 id="latest-book" className="font-sans text-sm font-semibold text-primary">Latest book</h2>
          <h3 className="mt-1 font-serif text-xl leading-snug font-semibold lg:text-2xl">{product.name}</h3>
          <p lang="ne" className="font-serif text-muted-foreground">{product.name_ne}</p>
          <p className="mt-1 text-sm text-muted-foreground sm:text-base">{product.author}</p>
          <p className="mt-2 line-clamp-3 max-sm:hidden">{product.description}</p>
          <div className="mt-auto pt-4">
            <Button asChild>
              <Link to={`/books/${product.id}`} aria-label={`See this book, ${product.name}`}>See this book</Link>
            </Button>
          </div>
        </div>
      </Card>
    </section>
  )
}
