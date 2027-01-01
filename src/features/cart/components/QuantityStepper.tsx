import { Minus, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'

type Props = {
  value: number
  max: number
  onChange: (next: number) => void
  /** The book's name, so screen readers know which quantity this is. */
  label: string
}

export function QuantityStepper({ value, max, onChange, label }: Props) {
  return (
    <div role="group" aria-label={`Quantity of ${label}`} className="flex items-center rounded-md bg-muted">
      <Button
        variant="ghost"
        aria-label="One fewer"
        aria-disabled={value <= 1}
        onClick={() => value > 1 && onChange(value - 1)}
        className="size-11 p-0 hover:bg-card aria-disabled:opacity-50"
      >
        <Minus aria-hidden="true" />
      </Button>
      <output className="w-8 text-center font-semibold tabular-nums">{value}</output>
      <Button
        variant="ghost"
        aria-label="One more"
        aria-disabled={value >= max}
        onClick={() => value < max && onChange(value + 1)}
        className="size-11 p-0 hover:bg-card aria-disabled:opacity-50"
      >
        <Plus aria-hidden="true" />
      </Button>
    </div>
  )
}
