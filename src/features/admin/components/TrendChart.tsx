import { useId, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/utils'

type Props = {
  title: string
  kind: 'line' | 'columns'
  points: { label: string; value: number }[]
  /** How to write a value, such as "NPR 1,333". */
  format: (value: number) => string
  /** Heading for the value column in the table. */
  valueName: string
}

const WIDTH = 320
const HEIGHT = 190
const LEFT = 44
const TOP = 28
const BOTTOM = 26
const PLOT = HEIGHT - TOP - BOTTOM

/** The next tidy number at or above the highest value, so the axis has even steps. */
function niceTop(highest: number) {
  const size = 10 ** Math.floor(Math.log10(Math.max(highest, 2)))
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map((step) => step * size).find((top) => top >= Math.max(highest, 2)) ?? highest
}

const short = (value: number) => (value >= 10_000 ? `${value / 1000}k` : value.toLocaleString('en-US'))

export function TrendChart({ title, kind, points, format, valueName }: Props) {
  const titleId = useId()
  const [isTable, setIsTable] = useState(false)
  const [chosen, setChosen] = useState<number | null>(null)
  // The newest point is labelled until the reader points at another one.
  const shown = Math.min(chosen ?? points.length - 1, points.length - 1)
  const top = niceTop(Math.max(...points.map(({ value }) => value)))
  const step = (WIDTH - LEFT) / points.length
  const x = (index: number) => LEFT + step * (index + 0.5)
  const y = (value: number) => TOP + PLOT * (1 - value / top)
  const barWidth = Math.min(24, step * 0.7)
  const corner = Math.min(4, barWidth / 2)
  const isNearEnd = x(shown) > WIDTH - 44
  // With many points, write every fifth label and keep space around the chosen one.
  const hasLabel = (index: number) =>
    index === shown || points.length <= 12 || (index % 5 === 0 && Math.abs(index - shown) > 2)

  return (
    <Card className="p-4 sm:p-6">
      <h2 id={titleId} className="font-sans text-lg font-semibold">{title}</h2>
      {isTable ? (
        <table className="mt-4 w-full text-left">
          <thead>
            <tr className="border-b"><th className="py-2 font-medium">When</th><th className="py-2 text-right font-medium">{valueName}</th></tr>
          </thead>
          <tbody>
            {points.map(({ label, value }, index) => (
              <tr key={index} className="border-b border-muted">
                <td className="py-2">{label}</td>
                <td className="py-2 text-right tabular-nums">{format(value)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`${title}. ${points.map(({ label, value }) => `${label}: ${format(value)}`).join(', ')}.`}
          onPointerLeave={() => setChosen(null)}
          className="mt-4 w-full overflow-visible text-xs"
        >
          {[0, 0.5, 1].map((part) => (
            <g key={part}>
              <line x1={LEFT} x2={WIDTH} y1={y(top * part)} y2={y(top * part)} className="stroke-muted" />
              <text x={LEFT - 8} y={y(top * part) + 4} textAnchor="end" className="fill-muted-foreground">
                {short(top * part)}
              </text>
            </g>
          ))}
          {kind === 'line' && (
            <polyline
              points={points.map(({ value }, index) => `${x(index)},${y(value)}`).join(' ')}
              className="fill-none stroke-primary stroke-2"
              strokeLinejoin="round"
            />
          )}
          {points.map(({ label, value }, index) => (
            <g key={index}>
              {kind === 'line' ? (
                <circle cx={x(index)} cy={y(value)} r={index === shown ? 6 : points.length > 12 ? 2.5 : 4} className="fill-primary stroke-card stroke-2" />
              ) : (
                y(0) - y(value) >= corner && <path
                  d={`M${x(index) - barWidth / 2},${y(0)} V${y(value) + corner} q0,-${corner} ${corner},-${corner} h${barWidth - corner * 2} q${corner},0 ${corner},${corner} V${y(0)} Z`}
                  className="fill-primary"
                />
              )}
              <text
                x={x(index)}
                y={HEIGHT - 6}
                textAnchor="middle"
                className={cn(index === shown ? 'fill-foreground font-semibold' : 'fill-muted-foreground')}
              >
                {hasLabel(index) && label}
              </text>
              <rect
                x={LEFT + step * index}
                y={0}
                width={step}
                height={HEIGHT}
                fill="transparent"
                onPointerEnter={() => setChosen(index)}
                onPointerDown={() => setChosen(index)}
              />
            </g>
          ))}
          {/* The card-coloured edge keeps the label clear of the grid lines. */}
          <text
            x={isNearEnd ? WIDTH : Math.max(x(shown), LEFT + 34)}
            y={y(points[shown].value) - 11}
            textAnchor={isNearEnd ? 'end' : 'middle'}
            paintOrder="stroke"
            strokeWidth={6}
            className="pointer-events-none fill-foreground stroke-card text-sm font-semibold"
          >
            {format(points[shown].value)}
          </text>
        </svg>
      )}
      <Button variant="outline" onClick={() => setIsTable(!isTable)} aria-describedby={titleId} className="mt-4 w-full">
        {isTable ? 'Show as graph' : 'Show as table'}
      </Button>
    </Card>
  )
}
