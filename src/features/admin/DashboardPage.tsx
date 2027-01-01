import { useCallback, useState } from 'react'
import { LoadStatus } from '@/components/LoadStatus'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatNpr } from '@/lib/money'
import { isPractice } from '@/lib/practice'
import { useLoad } from '@/lib/useLoad'
import { cn } from '@/lib/utils'
import { BarList } from './components/BarList'
import { TrendChart } from './components/TrendChart'
import { loadStats, type Period, type Stats } from './stats'

const periods = [
  { value: 'today', label: 'Today' },
  { value: 'month', label: 'This month' },
  { value: 'year', label: 'This year' },
] as const

const count = (value: number) => value.toLocaleString('en-US')
const npr = (value: number) => formatNpr(value * 100)

function Numbers({ period, stats }: { period: Period; stats: Stats }) {
  const sales = stats.byType.buy + stats.byType.rent + stats.byType.online
  const cards = [
    { label: 'Visitors', value: count(stats.visitors) },
    { label: 'Added to cart', value: count(stats.carts) },
    { label: 'Paid orders', value: count(stats.orders) },
    { label: 'Sales', value: npr(sales) },
  ]
  return (
    <>
      <Card className="mt-6 p-4">
        Using the shop now: <strong className="font-semibold">{stats.now} {stats.now === 1 ? 'person' : 'people'}</strong>
      </Card>
      <dl className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value }) => (
          <Card key={label} className="p-4">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className={cn('mt-1 font-serif font-semibold', value.length > 8 ? 'text-lg sm:text-2xl' : 'text-2xl')}>{value}</dd>
          </Card>
        ))}
      </dl>
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <TrendChart
          key={`visitors-${period}`}
          title={`People using the shop, ${stats.span}`}
          kind="line"
          points={stats.points.map(({ label, visitors }) => ({ label, value: visitors }))}
          format={count}
          valueName="People"
        />
        <TrendChart
          key={`sales-${period}`}
          title={`Sales in NPR, ${stats.span}`}
          kind="columns"
          points={stats.points.map((point) => ({ label: point.label, value: point.sales }))}
          format={(value) => `NPR ${count(value)}`}
          valueName="Sales"
        />
        <BarList
          title={`From visit to sale, ${stats.when}`}
          rows={[
            { label: 'Visitors', value: stats.visitors },
            { label: 'Added to cart', value: stats.carts },
            { label: 'Paid orders', value: stats.orders },
          ]}
        />
        <BarList
          title={`Sales by type, ${stats.when}`}
          format={npr}
          rows={[
            { label: 'Buy', value: stats.byType.buy },
            { label: 'Rent', value: stats.byType.rent },
            { label: 'Read online', value: stats.byType.online },
          ]}
          note={`Rental deposits are not counted as sales. Deposits held: ${npr(stats.deposits)}`}
        />
        {stats.mostAdded.length > 0 && (
          <BarList
            title={`Most added to cart, ${stats.when}`}
            rows={stats.mostAdded.map((book) => ({ label: book.name, value: book.count }))}
          />
        )}
      </div>
    </>
  )
}

export function DashboardPage() {
  const [period, setPeriod] = useState<Period>('today')
  const load = useCallback(() => loadStats(period), [period])
  const { state, retry } = useLoad(load)
  return (
    <>
      <title>Dashboard | Admin</title>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        {isPractice && <Badge>Sample numbers</Badge>}
      </div>
      <p id="period" className="mt-6 text-sm font-medium">Period</p>
      <div role="group" aria-labelledby="period" className="mt-2 flex max-w-xl rounded-lg bg-muted p-1">
        {periods.map(({ value, label }) => (
          <Button
            key={value}
            variant={period === value ? 'default' : 'ghost'}
            aria-pressed={period === value}
            onClick={() => setPeriod(value)}
            className="flex-auto px-2"
          >
            {label}
          </Button>
        ))}
      </div>
      {state.status === 'ready' ? (
        <Numbers period={period} stats={state.data} />
      ) : (
        <LoadStatus status={state.status} what="the numbers" onRetry={retry} />
      )}
    </>
  )
}
