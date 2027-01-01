import { Star } from 'lucide-react'
import { cn } from '@/lib/utils'

/** Decoration only. Always write the rating in words beside it. */
export function Stars({ value, className }: { value: number; className?: string }) {
  return (
    <span aria-hidden="true" className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={cn('size-5', star <= Math.round(value) ? 'fill-current text-primary' : 'text-muted-foreground', className)}
        />
      ))}
    </span>
  )
}
