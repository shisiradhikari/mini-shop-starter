import * as Dialog from '@radix-ui/react-dialog'
import { X } from 'lucide-react'
import type { ComponentProps } from 'react'
import { cn } from '@/lib/utils'
import { Button } from './button'

export const Sheet = Dialog.Root
export const SheetTrigger = Dialog.Trigger
export const SheetClose = Dialog.Close

export function SheetTitle({ className, ...props }: ComponentProps<typeof Dialog.Title>) {
  return <Dialog.Title className={cn('text-xl font-semibold', className)} {...props} />
}

export function SheetContent({ className, children, ...props }: ComponentProps<typeof Dialog.Content>) {
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-30 bg-background/80" />
      <Dialog.Content
        className={cn(
          'fixed inset-y-0 right-0 z-40 flex w-[calc(100%-1.5rem)] max-w-md flex-col bg-card text-card-foreground shadow-lg outline-none',
          className,
        )}
        {...props}
      >
        {children}
        <Dialog.Close asChild>
          <Button variant="ghost" aria-label="Close" className="absolute top-2 right-2 size-11 p-0">
            <X aria-hidden="true" />
          </Button>
        </Dialog.Close>
      </Dialog.Content>
    </Dialog.Portal>
  )
}
