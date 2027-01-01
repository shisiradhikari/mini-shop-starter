import { CircleAlert, CircleCheck, Clock } from 'lucide-react'
import { Badge, type BadgeVariant } from '@/components/ui/badge'
import type { OrderStatus } from '../orders'

const looks: Record<OrderStatus, { text: string; Icon: typeof Clock; variant: BadgeVariant }> = {
  paid: { text: 'Paid', Icon: CircleCheck, variant: 'success' },
  pending: { text: 'Pending', Icon: Clock, variant: 'default' },
  failed: { text: 'Failed', Icon: CircleAlert, variant: 'destructive' },
}

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const { text, Icon, variant } = looks[status]
  return (
    <Badge variant={variant}>
      <Icon aria-hidden="true" className="size-4" />
      {text}
    </Badge>
  )
}
