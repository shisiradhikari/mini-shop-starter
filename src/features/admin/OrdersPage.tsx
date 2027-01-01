import { useState } from 'react'
import { LoadStatus } from '@/components/LoadStatus'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { PriceTag } from '@/features/catalog/components/PriceTag'
import { OrderStatusBadge } from '@/features/orders/components/OrderStatusBadge'
import { kindText, loadAllOrders, orderDate, orderNumber, type AdminOrder } from '@/features/orders/orders'
import { useLoad } from '@/lib/useLoad'

const filters = [
  { value: 'all', label: 'All' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
]

function OrderCard({ order }: { order: AdminOrder }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 wrap-anywhere">
          <h2 className="font-sans text-lg font-semibold">{orderNumber(order)}</h2>
          <p className="text-sm text-muted-foreground">
            {orderDate(order)}, {order.profiles?.display_name ?? 'Reader'}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>
      <ul className="mt-4 divide-y divide-muted border-y border-muted">
        {order.order_items.map((item) => (
          <li key={item.id} className="py-2">
            <span className="block font-medium">{item.product_name}</span>
            <span className="text-sm text-muted-foreground">
              {kindText[item.kind]}{item.kind === 'buy' && `, quantity ${item.quantity}`}
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-3 font-semibold">Total <PriceTag paisa={order.total_paisa} /></p>
      {/* An address on an unpaid order must not look like a book to send. */}
      {order.status === 'paid' && order.address && (
        <div className="mt-3 rounded-md bg-muted p-3">
          <h3 className="font-sans font-semibold">Send bought books to</h3>
          <p className="mt-1 wrap-anywhere">{order.delivery_name}</p>
          <p className="wrap-anywhere">{order.address}, {order.district}</p>
          {order.phone && (
            <a
              href={`tel:${order.phone}`}
              className="inline-flex min-h-11 min-w-11 items-center rounded-md font-medium text-primary underline outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Call {order.phone}
            </a>
          )}
        </div>
      )}
    </Card>
  )
}

export function OrdersPage() {
  const { state, retry } = useLoad(loadAllOrders)
  const [filter, setFilter] = useState('all')
  const shown = state.status === 'ready' ? state.data.filter(({ status }) => filter === 'all' || status === filter) : []
  return (
    <>
      <title>Orders | Admin</title>
      <h1 className="text-3xl font-bold">Orders</h1>
      <div role="group" aria-label="Show orders" className="mt-4 flex flex-wrap gap-2">
        {filters.map(({ value, label }) => (
          <Button
            key={value}
            variant={filter === value ? 'default' : 'outline'}
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
            className="min-w-11 rounded-full px-3.5"
          >
            {label}
          </Button>
        ))}
      </div>
      {state.status !== 'ready' && <LoadStatus status={state.status} what="the orders" onRetry={retry} />}
      {state.status === 'ready' && shown.length === 0 && (
        <p className="mt-6 rounded-lg bg-muted p-6">No orders here.</p>
      )}
      <ul className="mt-6 grid items-start gap-4 md:grid-cols-2 lg:grid-cols-3">
        {shown.map((order) => <li key={order.id}><OrderCard order={order} /></li>)}
      </ul>
    </>
  )
}
