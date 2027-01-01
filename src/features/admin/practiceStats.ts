import type { Period, Stats } from './stats'

const points = (labels: string[], visitors: number[], sales: number[]) =>
  labels.map((label, index) => ({ label, visitors: visitors[index], sales: sales[index] }))

/** Made-up numbers in NPR. Real ones come from dashboard_stats() in Supabase. */
export const practiceStats: Record<Period, Stats> = {
  today: {
    when: 'today',
    span: 'last 7 days',
    now: 3,
    visitors: 40,
    carts: 12,
    orders: 5,
    points: points(
      ['Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed', 'Today'],
      [22, 35, 28, 25, 31, 34, 40],
      [620, 1180, 940, 470, 790, 1095, 1333],
    ),
    byType: { buy: 1168, rent: 140, online: 25 },
    deposits: 558,
    mostAdded: [
      { name: 'Palpasa Café', count: 6 },
      { name: 'Karnali Blues', count: 4 },
      { name: 'Muna Madan', count: 2 },
    ],
  },
  month: {
    when: 'this month',
    span: 'by week',
    now: 3,
    visitors: 610,
    carts: 184,
    orders: 71,
    points: points(['1-7', '8-14', '15-21', '22-28', '29-31'], [168, 175, 190, 201, 96], [5210, 5840, 6120, 6430, 3218]),
    byType: { buy: 23468, rent: 2700, online: 650 },
    deposits: 9450,
    mostAdded: [
      { name: 'Karnali Blues', count: 81 },
      { name: 'Palpasa Café', count: 69 },
      { name: 'Muna Madan', count: 34 },
    ],
  },
  year: {
    when: 'this year',
    span: 'by month',
    now: 3,
    visitors: 4920,
    carts: 1460,
    orders: 588,
    points: points(
      ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
      [310, 335, 360, 420, 405, 390, 440, 465, 510, 560, 580, 610],
      [11200, 12100, 13400, 15900, 15100, 14800, 17200, 18300, 20500, 23100, 24600, 26818],
    ),
    byType: { buy: 184018, rent: 23200, online: 5800 },
    deposits: 92400,
    mostAdded: [
      { name: 'Karnali Blues', count: 620 },
      { name: 'Palpasa Café', count: 545 },
      { name: 'Muna Madan', count: 295 },
    ],
  },
}
