import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Product, Way } from '@/features/catalog/types'
import { readSaved, writeSaved } from '@/lib/storage'
import { addItem, changeQuantity, isCartItem, removeItem, type CartItem } from './cart'

type Cart = {
  items: CartItem[]
  add: (product: Product, way: Way, count?: number) => void
  setQuantity: (product: Product, way: Way, next: number) => void
  remove: (productId: string, way: Way) => void
  clear: () => void
}

const CartContext = createContext<Cart | null>(null)

// Only book IDs and quantities are saved. Prices always come from the catalogue.
const storageKey = 'mini-shop-cart'

function readCart(): CartItem[] {
  const saved = readSaved(storageKey)
  return Array.isArray(saved) ? saved.filter(isCartItem) : []
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState(readCart)

  useEffect(() => writeSaved(storageKey, items.length > 0 ? items : null), [items])

  // Keep other open tabs of the shop up to date.
  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === storageKey || event.key === null) setItems(readCart())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <CartContext
      value={{
        items,
        add: (product, way, count) => setItems((now) => addItem(now, product, way, count)),
        setQuantity: (product, way, next) =>
          setItems((now) => changeQuantity(now, product, way, next)),
        remove: (productId, way) => setItems((now) => removeItem(now, productId, way)),
        clear: () => setItems([]),
      }}
    >
      {children}
    </CartContext>
  )
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart must be used inside CartProvider')
  return cart
}
