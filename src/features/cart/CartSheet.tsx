import { ShoppingCart } from 'lucide-react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { BookCover } from '@/features/catalog/components/BookCover'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { useProducts } from '@/features/catalog/ProductsContext'
import { depositPaisa, formatNpr, RENT_DAYS } from '@/lib/money'
import { maxQuantity, toLines, unitPaisa, type CartLine } from './cart'
import { useCart } from './CartContext'
import { CartSummary } from './components/CartSummary'
import { QuantityStepper } from './components/QuantityStepper'

const wayText = { buy: 'Buy', rent: `Rent for ${RENT_DAYS} days`, online: 'Read online' }

function CartRow({ line }: { line: CartLine }) {
  const { items, setQuantity, remove } = useCart()
  const { product, way, quantity } = line
  const max = maxQuantity(items, product, way)
  return (
    <li className="flex gap-4 rounded-lg bg-background p-3 shadow-sm">
      <BookCover product={product} decorative className="w-14 shrink-0 self-start" />
      <div className="min-w-0 flex-1">
        <h3 className="leading-snug font-semibold">{product.name}</h3>
        <div className="flex flex-wrap justify-between gap-x-4">
          <p className="text-muted-foreground">{wayText[way]}</p>
          <PriceTag paisa={unitPaisa(product, way) * quantity} />
        </div>
        {way === 'rent' && (
          <p className="text-sm text-muted-foreground">
            plus {formatNpr(depositPaisa(product.price_paisa))} returnable deposit
          </p>
        )}
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {way === 'buy' && (
            <QuantityStepper
              value={quantity}
              max={max}
              label={product.name}
              onChange={(next) => setQuantity(product, way, next)}
            />
          )}
          <Button
            variant="ghost"
            aria-label={`Remove ${product.name}, ${wayText[way]}`}
            onClick={() => remove(product.id, way)}
            className="ml-auto px-2 text-destructive"
          >
            Remove
          </Button>
        </div>
        {way === 'buy' && quantity >= max && (
          <p className="mt-1 text-sm text-muted-foreground">That is all we have in stock.</p>
        )}
      </div>
    </li>
  )
}

export function CartSheet() {
  const { items, remove } = useCart()
  const { status, products } = useProducts()
  const lines = toLines(items, products)
  const missing =
    status === 'ready'
      ? items.filter(({ productId, way }) => !lines.some((line) => line.product.id === productId && line.way === way))
      : []
  const count = lines.reduce((sum, line) => sum + line.quantity, 0)
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" aria-label={`Cart, ${count} ${count === 1 ? 'book' : 'books'}`} className="bg-card px-3 md:bg-primary md:px-4 md:text-primary-foreground md:hover:bg-primary/90">
          <ShoppingCart aria-hidden="true" className="text-primary md:text-primary-foreground" />
          <span className="tabular-nums">Cart ({count})</span>
        </Button>
      </SheetTrigger>
      <SheetContent aria-describedby={undefined}>
        <SheetTitle className="flex h-16 shrink-0 items-center px-4">Your cart</SheetTitle>
        {missing.length > 0 && (
          <div className="mx-4 rounded-md bg-muted p-3">
            <p>{missing.length === 1 ? 'A book in your cart is' : 'Some books in your cart are'} no longer available.</p>
            <Button
              variant="outline"
              className="mt-2"
              onClick={() => missing.forEach(({ productId, way }) => remove(productId, way))}
            >
              OK, remove
            </Button>
          </div>
        )}
        {lines.length === 0 ? (
          <div className="p-4">
            <p>Your cart is empty. Find a book you like.</p>
            <SheetClose asChild><Button className="mt-4">Keep browsing</Button></SheetClose>
          </div>
        ) : (
          // On very short screens the whole panel scrolls, so every book stays reachable.
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto">
            <ul className="flex-1 space-y-4 p-4">
              {lines.map((line) => (
                <CartRow key={`${line.product.id}-${line.way}`} line={line} />
              ))}
            </ul>
            <div className="bg-muted p-4 pb-[calc(1rem+env(safe-area-inset-bottom))] [@media(min-height:36rem)]:sticky [@media(min-height:36rem)]:bottom-0">
              <CartSummary items={lines} />
              <SheetClose asChild>
                <Button asChild className="mt-4 w-full"><Link to="/checkout">Go to checkout</Link></Button>
              </SheetClose>
              <SheetClose asChild>
                <Button variant="outline" className="mt-2 w-full">Keep browsing</Button>
              </SheetClose>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
