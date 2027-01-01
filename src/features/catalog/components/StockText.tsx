import { cn } from '@/lib/utils'

export function StockText({ stock }: { stock: number }) {
  const text = stock <= 0 ? 'Sold out' : stock <= 3 ? `Only ${stock} left` : 'In stock'
  return (
    <span
      className={cn(
        'text-sm font-medium whitespace-nowrap',
        stock > 3 ? 'text-success' : 'text-destructive',
      )}
    >
      {text}
    </span>
  )
}
