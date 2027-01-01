import { hasWay, type Product, type Way } from '@/features/catalog/types'
import { depositPaisa, onlinePaisa, rentPaisa } from '@/lib/money'

/** What the cart remembers. Prices always come from the current catalogue. */
export type CartItem = { productId: string; way: Way; quantity: number }

export type CartLine = { product: Product; way: Way; quantity: number }

/** Checks a saved item, because anyone can change what their browser saved. */
export function isCartItem(value: unknown): value is CartItem {
  if (typeof value !== 'object' || value === null) return false
  const { productId, way, quantity } = value as Record<string, unknown>
  return (
    typeof productId === 'string' &&
    (way === 'buy' || way === 'rent' || way === 'online') &&
    Number.isInteger(quantity) &&
    (quantity as number) > 0
  )
}

/** Joins items to the catalogue. A saved cart can be old, so it follows today's stock. */
export function toLines(items: CartItem[], products: Product[]): CartLine[] {
  const used = new Map<string, number>()
  return items.flatMap(({ productId, way, quantity }): CartLine[] => {
    const product = products.find(({ id }) => id === productId)
    if (!product || !hasWay(product, way)) return []
    if (way === 'online') return [{ product, way, quantity: 1 }]
    const taken = used.get(productId) ?? 0
    const count = Math.min(way === 'rent' ? 1 : quantity, product.stock - taken)
    if (count < 1) return []
    used.set(productId, taken + count)
    return [{ product, way, quantity: count }]
  })
}

function quantityOf(items: CartItem[], productId: string, way: Way) {
  return items.find((item) => item.productId === productId && item.way === way)?.quantity ?? 0
}

/**
 * The most of one book a reader can have in the cart in this way.
 * Bought and rented copies share the same stock. Online books use no stock.
 */
export function maxQuantity(items: CartItem[], product: Product, way: Way) {
  if (way === 'online') return product.can_read_online ? 1 : 0
  if (way === 'rent') {
    const left = product.stock - quantityOf(items, product.id, 'buy')
    return product.can_rent ? Math.max(0, Math.min(1, left)) : 0
  }
  return Math.max(0, product.stock - quantityOf(items, product.id, 'rent'))
}

export function canAdd(items: CartItem[], product: Product, way: Way) {
  return quantityOf(items, product.id, way) < maxQuantity(items, product, way)
}

/** Adding the same book in the same way again raises its quantity. */
export function addItem(items: CartItem[], product: Product, way: Way, count = 1): CartItem[] {
  const left = maxQuantity(items, product, way) - quantityOf(items, product.id, way)
  const added = Math.min(count, left)
  if (added < 1) return items
  const isSame = (item: CartItem) => item.productId === product.id && item.way === way
  return items.some(isSame)
    ? items.map((item) => (isSame(item) ? { ...item, quantity: item.quantity + added } : item))
    : [...items, { productId: product.id, way, quantity: added }]
}

export function changeQuantity(items: CartItem[], product: Product, way: Way, next: number) {
  const max = maxQuantity(items, product, way)
  if (!Number.isInteger(next) || next < 1 || next > max) return items
  return items.map((item) =>
    item.productId === product.id && item.way === way ? { ...item, quantity: next } : item,
  )
}

export function removeItem(items: CartItem[], productId: string, way: Way) {
  return items.filter((item) => item.productId !== productId || item.way !== way)
}

export function unitPaisa(product: Product, way: Way) {
  if (way === 'rent') return rentPaisa(product.price_paisa)
  if (way === 'online') return onlinePaisa(product.price_paisa)
  return product.price_paisa
}

export function getTotals(lines: CartLine[]) {
  let books = 0
  let deposit = 0
  for (const { product, way, quantity } of lines) {
    books += unitPaisa(product, way) * quantity
    if (way === 'rent') deposit += depositPaisa(product.price_paisa) * quantity
  }
  return { books, deposit, total: books + deposit }
}
