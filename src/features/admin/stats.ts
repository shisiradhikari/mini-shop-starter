import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'
import { practiceStats } from './practiceStats'

export type Period = 'today' | 'month' | 'year'

/** Money here is in NPR, ready for the graphs. */
export type Stats = {
  /** The words after a chart title, such as "today". */
  when: string
  /** What each point in the graphs covers, such as "last 7 days". */
  span: string
  now: number
  visitors: number
  carts: number
  orders: number
  points: { label: string; visitors: number; sales: number }[]
  byType: { buy: number; rent: number; online: number }
  deposits: number
  mostAdded: { name: string; count: number }[]
}

/** What dashboard_stats() returns. */
type Totals = {
  now: number
  visitors: number
  carts: number
  orders: number
  buy_paisa: number
  rent_paisa: number
  online_paisa: number
  deposits_paisa: number
  points: { day: string; visitors: number; sales_paisa: number }[]
  most_added: { name: string; count: number }[]
}

const words = {
  today: { when: 'today', span: 'last 7 days' },
  month: { when: 'this month', span: 'by day' },
  year: { when: 'this year', span: 'by month' },
}

function pointLabel(day: string, period: Period, isLast: boolean) {
  const date = new Date(`${day}T00:00:00Z`)
  const name = (options: Intl.DateTimeFormatOptions) =>
    date.toLocaleDateString('en-GB', { timeZone: 'UTC', ...options })
  if (period === 'month') return String(date.getUTCDate())
  if (period === 'year') return name({ month: 'short' })
  return isLast ? 'Today' : name({ weekday: 'short' })
}

export async function loadStats(period: Period): Promise<Stats> {
  if (isPractice) return practiceStats[period]
  const supabase = await getSupabase()
  const result = await supabase.rpc('dashboard_stats', { period })
  if (result.error) throw result.error
  const data = result.data as Totals
  return {
    ...words[period],
    now: data.now,
    visitors: data.visitors,
    carts: data.carts,
    orders: data.orders,
    points: data.points.map(({ day, visitors, sales_paisa }, index) => ({
      label: pointLabel(day, period, index === data.points.length - 1),
      visitors,
      sales: sales_paisa / 100,
    })),
    byType: { buy: data.buy_paisa / 100, rent: data.rent_paisa / 100, online: data.online_paisa / 100 },
    deposits: data.deposits_paisa / 100,
    mostAdded: data.most_added,
  }
}
