import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'

/** A checkbox that looks like a switch. Put it inside a label. */
export function Switch({ className, ...props }: Omit<ComponentProps<'input'>, 'type'>) {
  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      className={cn(
        'relative h-7 w-12 shrink-0 cursor-pointer appearance-none rounded-full border border-input bg-muted transition-colors outline-none',
        'before:absolute before:top-0.5 before:left-0.5 before:size-5.5 before:rounded-full before:border before:border-input before:bg-card before:transition-transform',
        'checked:border-primary checked:bg-primary checked:before:translate-x-5 checked:before:border-card',
        'focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card',
        className,
      )}
      {...props}
    />
  )
}
