import { ChevronDown } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** The phone or browser's own list of choices. Give it a label. */
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return (
    <div className={cn('relative', className)}>
      <select
        data-slot="select"
        className="h-12 w-full cursor-pointer appearance-none rounded-lg border border-input bg-card pr-11 pl-4 text-base text-card-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        {...props}
      />
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-muted-foreground" />
    </div>
  )
}
