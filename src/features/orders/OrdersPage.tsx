import { useCallback } from 'react'
import { Link } from 'react-router'
import { LoadStatus } from '@/components/LoadStatus'
import { PracticeNote } from '@/components/PracticeNote'
import { Badge } from '@/components/ui/badge'
import { BackToAccount } from '@/features/auth/components/BackToAccount'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { RequireLogin } from '@/features/auth/components/RequireLogin'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { loadMyRentals, rentalState } from '@/features/rent/rent'
import { useLoad } from '@/lib/useLoad'
import { OrderStatusBadge } from './components/OrderStatusBadge'
import { loadOrders, orderDate, orderNumber } from './orders'

function BooksToReturn() {
  const { user } = useAuth()
  const userId = user?.id
  const load = useCallback(() => loadMyRentals(userId), [userId])
  const { state, retry } = useLoad(load)
  if (state.status === 'error') return <LoadStatus status="error" what="your rented books" onRetry={retry} />
  if (state.status === 'loading' || state.data.length === 0) return null
  return (
    <section className="mt-6">
      <h2 className="text-xl font-semibold">Books to return</h2>
      <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {state.data.map((rental) => {
          const { status, text, due, fee, giveBack } = rentalState(rental)
          return (
            <li key={rental.id}>
              <Card className="h-full p-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-xl font-semibold">{rental.book_name}</h3>
                  <Badge variant={status === 'late' ? 'destructive' : 'default'}>{text}</Badge>
                </div>
                {due && <p className="mt-2 font-semibold text-primary">{due}</p>}
                {fee > 0 && <p className="mt-2 text-destructive">Late fee so far <PriceTag paisa={fee} /></p>}
                <p className="mt-1">{fee > 0 ? 'Deposit you get back' : 'Deposit'} <PriceTag paisa={giveBack} /></p>
                <p className="mt-1 text-muted-foreground">
                  {status === 'waiting' ? 'Pick up at our shop' : 'Return at our shop'}
                </p>
              </Card>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Orders() {
  const { user } = useAuth()
  const userId = user?.id
  const load = useCallback(() => loadOrders(userId), [userId])
  const { state, retry } = useLoad(load)
  return (
    <>
      <title>My orders | Mini Shop</title>
      <PracticeNote />
      <BackToAccount />
      <h1 className="text-3xl font-bold">My orders</h1>
      <BooksToReturn />
      {state.status !== 'ready' ? (
        <LoadStatus status={state.status} what="your orders" onRetry={retry} />
      ) : state.data.length === 0 ? (
        <div className="mt-6 rounded-lg bg-muted p-6">
          <p>You have no orders yet. Your receipts will show here.</p>
          <Button asChild className="mt-4"><Link to="/books">See all books</Link></Button>
        </div>
      ) : (
        <section className="mt-6">
          <h2 className="text-xl font-semibold">All orders</h2>
          <ul className="mt-4 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {state.data.map((order) => (
              <li key={order.id}>
                <Card className="flex h-full flex-col p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-semibold">{orderNumber(order)}</h3>
                      <p className="text-sm text-muted-foreground">{orderDate(order)}</p>
                    </div>
                    <OrderStatusBadge status={order.status} />
                  </div>
                  <p className="mt-4 flex-1">{order.order_items.map((item) => item.product_name).join(', ')}</p>
                  <p className="mt-1 font-semibold">Total <PriceTag paisa={order.total_paisa} /></p>
                  <Button asChild variant={order.status === 'paid' ? 'default' : 'outline'} className="mt-4">
                    <Link to={`/orders/${order.id}`} aria-label={`View ${orderNumber(order)}`}>
                      {order.status === 'paid' ? 'View receipt' : 'View details'}
                    </Link>
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}

export function OrdersPage() {
  return (
    <RequireLogin title="My orders" text="Log in to see your receipts and the books you need to return.">
      <Orders />
    </RequireLogin>
  )
}
