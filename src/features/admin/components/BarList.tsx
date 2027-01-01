import { Card } from '@/components/ui/card'

type Props = {
  title: string
  rows: { label: string; value: number }[]
  format?: (value: number) => string
  note?: string
}

/** Compares a few numbers. Each value is written beside its bar. */
export function BarList({ title, rows, format = (value) => value.toLocaleString('en-US'), note }: Props) {
  const highest = Math.max(...rows.map(({ value }) => value), 1)
  return (
    <Card className="p-4 sm:p-6">
      <h2 className="font-sans text-lg font-semibold">{title}</h2>
      <dl className="mt-4 grid gap-4">
        {rows.map(({ label, value }) => (
          <div key={label}>
            <div className="flex justify-between gap-4 font-medium">
              <dt>{label}</dt>
              <dd className="tabular-nums">{format(value)}</dd>
            </div>
            <div aria-hidden="true" className="mt-1.5 h-3 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary" style={{ width: `${(value / highest) * 100}%` }} />
            </div>
          </div>
        ))}
      </dl>
      {note && <p className="mt-4 text-sm text-muted-foreground">{note}</p>}
    </Card>
  )
}
