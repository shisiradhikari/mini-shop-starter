import { readSaved, writeSaved } from '@/lib/storage'

const key = 'mini-shop-reading'

export type ReadingPlace = { page: number; count: number }

function readAll(): Record<string, unknown> {
  const saved = readSaved(key)
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? (saved as Record<string, unknown>) : {}
}

/** The page where the reader stopped, saved on this device only. */
export function readPlace(productId: string): ReadingPlace | null {
  const place = readAll()[productId] as Partial<ReadingPlace> | null | undefined
  const page = Number(place?.page)
  const count = Number(place?.count)
  return Number.isInteger(page) && Number.isInteger(count) && page >= 1 && page <= count ? { page, count } : null
}

export function savePlace(productId: string, place: ReadingPlace) {
  writeSaved(key, { ...readAll(), [productId]: place })
}

export const clearPlaces = () => writeSaved(key, null)
