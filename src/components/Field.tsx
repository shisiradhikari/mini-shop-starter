import { CircleAlert } from 'lucide-react'
import { useId, type ComponentProps } from 'react'
import { Input } from './ui/input'
import { Textarea } from './ui/textarea'

type Props = { label: string; hint?: string; error?: string } & (
  | ({ multiline?: false } & ComponentProps<'input'>)
  | ({ multiline: true } & ComponentProps<'textarea'>)
)

/** A label, an input, and its hint or error. */
export function Field({ label, hint, error, ...props }: Props) {
  const id = useId()
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined
  const shared = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describedBy }
  let control
  if (props.multiline) {
    const { multiline: _, ...rest } = props
    control = <Textarea {...rest} {...shared} />
  } else {
    const { multiline: _, ...rest } = props
    control = <Input {...rest} {...shared} />
  }
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}</label>
      {control}
      {error ? (
        <FieldError id={`${id}-error`}>{error}</FieldError>
      ) : (
        hint && <p id={`${id}-hint`} className="mt-1 text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  )
}

export function FieldError({ id, children }: { id?: string; children: string }) {
  return (
    <p id={id} className="mt-1 flex gap-1.5 text-sm font-medium text-destructive">
      <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      {children}
    </p>
  )
}

/** Moves the reader to the first field with a mistake. */
export function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
}
