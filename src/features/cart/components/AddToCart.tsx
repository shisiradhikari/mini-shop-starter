import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { hasWay, type Product, type Way } from '@/features/catalog/types'
import { countCartAdd } from '@/lib/events'
import { depositPaisa, formatNpr, RENT_DAYS } from '@/lib/money'
import { cn } from '@/lib/utils'
import { SaveButton } from '@/features/library/components/SaveButton'
import { canAdd, maxQuantity, unitPaisa } from '../cart'
import { useCart } from '../CartContext'
import { QuantityStepper } from './QuantityStepper'

export function AddToCart({ product }: { product: Product }) {
  const { items, add } = useCart()
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')

  const ways: { way: Way; name: string; note: string; missing: string }[] = [
    { way: 'buy', name: 'Buy', note: 'Keep the book.', missing: 'Sold out.' },
    {
      way: 'rent',
      name: `Rent for ${RENT_DAYS} days`,
      note: `Plus a ${formatNpr(depositPaisa(product.price_paisa))} deposit you get back. Pick up and return at our shop. Late return is NPR 10 per day, taken from the deposit.`,
      missing: product.can_rent ? 'Sold out.' : 'Not available to rent.',
    },
    {
      way: 'online',
      name: 'Read online',
      note: 'Pay once, then read any time after you log in.',
      missing: 'Not available online.',
    },
  ]
  const isOffered = (way: Way) => hasWay(product, way) && (way === 'online' || product.stock > 0)
  const [chosen, setChosen] = useState<Way | undefined>(
    () => ways.find(({ way }) => isOffered(way))?.way,
  )

  const inCartCount =
    items.find((item) => item.productId === product.id && item.way === chosen)?.quantity ?? 0
  const allowed = chosen !== undefined && canAdd(items, product, chosen)
  // Only bought books can have more than one copy.
  const left = chosen === 'buy' ? maxQuantity(items, product, 'buy') - inCartCount : 1
  const count = Math.max(1, Math.min(quantity, left))
  const reason =
    chosen === undefined
      ? 'This book is sold out.'
      : allowed
        ? ''
        : inCartCount > 0 && chosen !== 'buy'
          ? 'This is already in your cart. You can add one.'
          : 'All the copies we have are in your cart.'

  function handleAdd() {
    if (!chosen || !allowed) return
    add(product, chosen, count)
    countCartAdd(product.id)
    setQuantity(1)
    setMessage(`${product.name} is in your cart.`)
  }

  // No wrapper here: the sticky button needs the whole book column to move in.
  return (
    <>
      <fieldset className="mt-8">
        <legend className="font-serif text-xl font-semibold">Choose how to read</legend>
        <div className="mt-4 grid gap-3">
          {ways.map(({ way, name, note, missing }) => {
            const offered = isOffered(way)
            const isChosen = chosen === way
            return (
              <Card
                key={way}
                className={cn(
                  'ring-1 ring-outline has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
                  isChosen && 'ring-2 ring-primary',
                )}
              >
                <label className={cn('flex gap-4 p-4', offered && 'cursor-pointer')}>
                  <input
                    type="radio"
                    name="way"
                    value={way}
                    checked={isChosen}
                    disabled={!offered}
                    onChange={() => {
                      setChosen(way)
                      setMessage('')
                    }}
                    className="mt-1 size-5 shrink-0 accent-primary outline-none"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                      <span className="text-lg font-semibold">{name}</span>
                      {offered && <PriceTag paisa={unitPaisa(product, way)} className={cn(isChosen && 'text-primary')} />}
                    </span>
                    <span className="mt-1 block text-muted-foreground">{offered ? note : missing}</span>
                  </span>
                </label>
                {way === 'buy' && isChosen && left > 0 && (
                  <div className="flex items-center justify-between gap-4 pr-4 pb-4 pl-13">
                    <span aria-hidden="true" className="text-muted-foreground">Quantity</span>
                    <QuantityStepper
                      value={count}
                      max={left}
                      label={product.name}
                      onChange={setQuantity}
                    />
                  </div>
                )}
              </Card>
            )
          })}
        </div>
      </fieldset>

      <SaveButton product={product} className="mt-4 min-h-12 w-full rounded-lg" />

      {/* Stays above the bottom menu on phones, so it is always easy to reach. */}
      <div className="mt-2 bg-background py-2 max-lg:[@media(min-height:36rem)]:sticky max-md:[@media(min-height:36rem)]:bottom-[calc(4rem+env(safe-area-inset-bottom))] md:max-lg:[@media(min-height:36rem)]:bottom-0">
        <div role="status">
          {message && <p className="pb-2 font-medium text-success">{message}</p>}
          {reason && <p className="pb-2 text-muted-foreground">{reason}</p>}
        </div>
        <Button
          aria-disabled={!allowed}
          onClick={handleAdd}
          className="min-h-12 w-full rounded-lg aria-disabled:cursor-default aria-disabled:opacity-50"
        >
          Add to cart{chosen && `, ${formatNpr(unitPaisa(product, chosen) * count)}`}
        </Button>
      </div>
    </>
  )
}
