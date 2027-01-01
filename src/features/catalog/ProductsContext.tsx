import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import { loadProducts } from './data'
import type { Product } from './types'

type Products = {
  status: 'loading' | 'ready' | 'error'
  products: Product[]
  reload: () => void
}

const ProductsContext = createContext<Products | null>(null)

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Products['status']>('loading')
  const [products, setProducts] = useState<Product[]>([])
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let isCurrent = true
    loadProducts().then(
      (loaded) => {
        if (!isCurrent) return
        setProducts(loaded)
        setStatus('ready')
      },
      (error: unknown) => {
        if (!isCurrent) return
        console.error('Could not load the books.', error)
        setStatus('error')
      },
    )
    return () => {
      isCurrent = false
    }
  }, [attempt])

  const reload = useCallback(() => {
    setStatus('loading')
    setAttempt((now) => now + 1)
  }, [])

  return <ProductsContext value={{ status, products, reload }}>{children}</ProductsContext>
}

export function useProducts() {
  const value = useContext(ProductsContext)
  if (!value) throw new Error('useProducts must be used inside ProductsProvider')
  return value
}
