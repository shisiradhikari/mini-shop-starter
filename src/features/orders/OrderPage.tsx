import { ArrowLeft } from 'lucide-react'
import { useCallback } from 'react'
import { Link, useParams } from 'react-router'
import { LoadStatus } from '@/components/LoadStatus'
import { PracticeNote } from '@/components/PracticeNote'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { useAuth } from '@/features/auth/AuthContext'
import { RequireLogin } from '@/features/auth/components/RequireLogin'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { useLoad } from '@/lib/useLoad'
import { OrderStatusBadge } from './components/OrderStatusBadge'
import { kindText, loadOrders, orderDate, orderNumber } from './orders'

const statusText = {
  paid: 'We have received your payment.',
  pending: 'We are still checking this payment. You have not been marked as paid yet.',
  failed: 'This payment did not go through. You can order again from the shop.',
}

function Receipt() {
  const { id } = useParams()
  const { user } = useAuth()
  const userId = user?.id
  const load = useCallback(() => loadOrders(userId), [userId])
  const { state, retry } = useLoad(load)
  if (state.status !== 'ready') return <LoadStatus status={state.status} what="your order" onRetry={retry} />

  const order = state.data.find((item) => item.id === id)
  if (!order) {
    return (
      <>
        <h1 className="mt-4 text-3xl font-bold">We could not find that order</h1>
        <p className="mt-2 text-muted-foreground">Check that you are logged in with the right account.</p>
      </>
    )
  }
  const deposit = order.order_items.reduce((sum, item) => sum + item.deposit_paisa * item.quantity, 0)
  return (
    <>
      <title>{`${orderNumber(order)} | Mini Shop`}</title>
      <h1 className="mt-4 text-3xl font-bold">{order.status === 'paid' ? 'Receipt' : 'Order details'}</h1>
      <Card className="mt-6 p-4 sm:p-6">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-sans font-semibold">{orderNumber(order)}</h2>
            <p className="text-sm text-muted-foreground">{orderDate(order)}</p>
          </div>
          <OrderStatusBadge status={order.status} />
        </div>
        <p className="mt-2">{statusText[order.status]}</p>
        {order.status === 'pending' && <Button variant="outline" onClick={retry} className="mt-3">Check again</Button>}
        {order.status === 'failed' && <Button asChild className="mt-3"><Link to="/books">See all books</Link></Button>}
        <ul className="mt-4 divide-y divide-muted border-y border-muted">
          {order.order_items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3">
              <span>
                <span className="block font-medium">{item.product_name}</span>
                <span className="text-sm text-muted-foreground">
                  {kindText[item.kind]}
                  {item.quantity > 1 && <>, {item.quantity} × <PriceTag paisa={item.unit_price_paisa} /></>}
                </span>
              </span>
              <PriceTag paisa={item.unit_price_paisa * item.quantity} />
            </li>
          ))}
        </ul>
        {deposit > 0 && (
          <p className="mt-3 flex justify-between gap-4"><span>Returnable deposit</span><PriceTag paisa={deposit} /></p>
        )}
        <p className="mt-3 flex justify-between gap-4 text-lg font-semibold">
          <span>Total</span><PriceTag paisa={order.total_paisa} />
        </p>
      </Card>
      {order.address && (
        <Card className="mt-4 p-4 sm:p-6">
          <h2 className="font-sans font-semibold">Delivery</h2>
          <p className="mt-2 wrap-anywhere">{order.delivery_name}, {order.phone}</p>
          <p className="wrap-anywhere">{order.address}, {order.district}</p>
        </Card>
      )}
    </>
  )
}

export function OrderPage() {
  return (
    <div className="mx-auto max-w-xl">
      <RequireLogin title="My orders" text="Log in to see your receipt.">
        <PracticeNote />
        <Button asChild variant="ghost" className="-ml-4">
          <Link to="/orders"><ArrowLeft aria-hidden="true" />Back to my orders</Link>
        </Button>
        <Receipt />
      </RequireLogin>
    </div>
  )
}
