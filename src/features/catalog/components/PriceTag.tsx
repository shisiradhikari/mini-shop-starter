import { formatNpr } from '@/lib/money'
import { cn } from '@/lib/utils'

export function PriceTag({ paisa, className }: { paisa: number; className?: string }) {
  return (
    <span className={cn('font-semibold whitespace-nowrap tabular-nums', className)}>
      {formatNpr(paisa)}
    </span>
  )
}
