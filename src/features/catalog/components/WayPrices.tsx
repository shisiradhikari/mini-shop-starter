import { unitPaisa } from '@/features/cart/cart'
import { RENT_DAYS } from '@/lib/money'
import { hasWay, type Product, type Way } from '../types'
import { PriceTag } from './PriceTag'

const ways: { way: Way; label: string }[] = [
  { way: 'buy', label: 'Buy' },
  { way: 'rent', label: `Rent ${RENT_DAYS} days` },
  { way: 'online', label: 'Read online' },
]

/** Each way to get the book with its price. Ways the shop does not offer are left out. */
export function WayPrices({ product }: { product: Product }) {
  return (
    <dl aria-label="Ways to get this book" className="grid gap-1 text-sm">
      {ways.filter(({ way }) => hasWay(product, way)).map(({ way, label }) => (
        <div key={way} className="flex flex-wrap justify-between gap-x-2">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="ml-auto"><PriceTag paisa={unitPaisa(product, way)} /></dd>
        </div>
      ))}
    </dl>
  )
}
