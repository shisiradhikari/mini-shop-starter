import { CircleAlert } from 'lucide-react'

export function ErrorNotice({ children }: { children: string }) {
  return (
    <p role="alert" className="flex gap-3 rounded-md bg-destructive-soft p-3 font-medium text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      {children}
    </p>
  )
}
