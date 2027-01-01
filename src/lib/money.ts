// Money is stored as whole paisa. 100 paisa = NPR 1.

export const RENT_DAYS = 14

export function formatNpr(paisa: number) {
  const rupees = (paisa / 100).toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return `NPR ${rupees}`
}

/** A percentage of the price, rounded to the nearest NPR 5. */
function percentOf(pricePaisa: number, percent: number) {
  return Math.round((pricePaisa * percent) / 100 / 500) * 500
}

// These are for display only. The server must work them out again at checkout.
export const rentPaisa = (pricePaisa: number) => percentOf(pricePaisa, 20)
export const depositPaisa = (pricePaisa: number) => pricePaisa - rentPaisa(pricePaisa)
export const onlinePaisa = (pricePaisa: number) => percentOf(pricePaisa, 30)

/** Reads a typed price such as "395" or "395.50". Returns null when it is not a price. */
export function nprToPaisa(text: string) {
  const match = /^(\d{1,7})(?:\.(\d{1,2}))?$/.exec(text.replaceAll(',', '').trim())
  if (!match) return null
  return Number(match[1]) * 100 + Number((match[2] ?? '').padEnd(2, '0'))
}
