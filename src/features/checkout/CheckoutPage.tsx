import { Store, Wallet } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { Field, focusFirstError } from '@/components/Field'
import { PracticeNote } from '@/components/PracticeNote'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { RequireLogin } from '@/features/auth/components/RequireLogin'
import { getTotals, toLines, unitPaisa } from '@/features/cart/cart'
import { useCart } from '@/features/cart/CartContext'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { ProductsGate } from '@/features/catalog/components/ProductsGate'
import { useProducts } from '@/features/catalog/ProductsContext'
import { formatNpr, RENT_DAYS } from '@/lib/money'

const wayText = { buy: 'Buy', rent: 'Rent', online: 'Read online' }

type Errors = Partial<Record<'name' | 'phone' | 'district' | 'address', string>>

function Checkout() {
  const { items } = useCart()
  const { products } = useProducts()
  const [errors, setErrors] = useState<Errors>({})
  const [message, setMessage] = useState('')
  const lines = toLines(items, products)
  const { deposit, total } = getTotals(lines)
  const needsAddress = lines.some(({ way }) => way === 'buy')
  const rented = lines.filter(({ way }) => way === 'rent')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const text = (name: string) => String(data.get(name) ?? '').trim()
    const found: Errors = {}
    if (needsAddress) {
      if (!text('name')) found.name = 'Type your full name.'
      if (!/^9\d{9}$/.test(text('phone').replace(/[\s-]/g, ''))) {
        found.phone = 'Type a 10-digit mobile number that starts with 9.'
      }
      if (!text('district')) found.district = 'Type your district.'
      if (!text('address')) found.address = 'Type your address.'
    }
    setErrors(found)
    if (Object.keys(found).length > 0) {
      setMessage('')
      return focusFirstError(form)
    }
    // Milestone 7 sends this to api/payment.ts, which checks prices and stock again.
    setMessage('Payment is not connected yet, so nothing was ordered. Your details are fine.')
  }

  if (lines.length === 0) {
    return (
      <div className="mt-6 rounded-lg bg-muted p-6">
        <p>Your cart is empty. Add a book first.</p>
        <Button asChild className="mt-4"><Link to="/books">See all books</Link></Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate className="mt-6 grid items-start gap-4 lg:grid-cols-2 lg:gap-6">
      <div className="grid gap-4">
        {needsAddress && (
          <Card className="grid gap-4 p-4 sm:p-6">
            <h2 className="font-sans text-lg font-semibold">Delivery details for bought books</h2>
            <Field label="Full name" name="name" autoComplete="name" maxLength={100} error={errors.name} />
            <Field label="Phone number" name="phone" type="tel" autoComplete="tel-national" maxLength={15} error={errors.phone} />
            <Field label="District" name="district" autoComplete="address-level2" maxLength={50} error={errors.district} />
            <Field label="Address" name="address" autoComplete="street-address" maxLength={200} error={errors.address} />
          </Card>
        )}
        {rented.length > 0 && (
          <Card className="p-4 sm:p-6">
            <h2 className="flex items-center gap-2 font-sans text-lg font-semibold">
              <Store aria-hidden="true" className="size-6 text-primary" />
              Rental pickup
            </h2>
            <p className="mt-2 text-muted-foreground">
              {rented.map(({ product }) => product.name).join(', ')}. Pick up at our shop. Return within {RENT_DAYS} days.
            </p>
          </Card>
        )}
      </div>
      <div className="grid gap-4">
        <Card className="p-4 sm:p-6">
          <h2 className="font-sans text-lg font-semibold">Order summary</h2>
          <ul className="mt-4 grid gap-3">
            {lines.map(({ product, way, quantity }) => (
              <li key={`${product.id}-${way}`} className="flex justify-between gap-4">
                <span>{product.name} · {wayText[way]}{way === 'buy' && ` · Qty ${quantity}`}</span>
                <PriceTag paisa={unitPaisa(product, way) * quantity} />
              </li>
            ))}
            {deposit > 0 && (
              <li className="flex justify-between gap-4 text-muted-foreground">
                <span>Returnable deposit</span><PriceTag paisa={deposit} />
              </li>
            )}
          </ul>
          <p className="mt-4 flex justify-between gap-4 border-t border-muted pt-4 text-lg font-semibold">
            <span>Total</span><PriceTag paisa={total} />
          </p>
        </Card>
        <Card className="p-4 sm:p-6">
          <h2 className="flex items-center gap-2 font-sans text-lg font-semibold">
            <Wallet aria-hidden="true" className="size-6 text-primary" />
            Khalti test payment
          </h2>
          <p className="mt-2 text-muted-foreground">Test mode. No real money is taken.</p>
        </Card>
        <p role="status" className="font-medium empty:hidden">{message}</p>
        <Button type="submit" className="min-h-12">Pay {formatNpr(total)} with Khalti</Button>
        <Button asChild variant="ghost" className="text-primary"><Link to="/books">Back to books</Link></Button>
      </div>
    </form>
  )
}

export function CheckoutPage() {
  return (
    <RequireLogin title="Checkout" text="Log in to pay. Your cart will stay as it is.">
      <title>Checkout | Mini Shop</title>
      <PracticeNote />
      <h1 className="text-3xl font-bold">Review your order</h1>
      <ProductsGate><Checkout /></ProductsGate>
    </RequireLogin>
  )
}
