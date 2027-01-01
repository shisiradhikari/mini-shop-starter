import { supabaseConfig } from '@/lib/supabase'
import { practiceProducts } from './practice'
import type { Product } from './types'

/** Until the database has the category column, every book counts as Other. */
export const withCategory = (product: Product): Product => ({ ...product, category: product.category ?? 'other' })

export async function loadProducts(): Promise<Product[]> {
  if (!supabaseConfig) {
    if (import.meta.env.DEV) return practiceProducts.filter((product) => product.active)
    throw new Error('The Supabase URL and publishable key are missing.')
  }
  // A plain request keeps the first visit fast: the full Supabase package is much larger.
  // Admins may read hidden books, but the shop never shows them.
  const query = new URLSearchParams({ select: '*', active: 'eq.true', order: 'name' })
  const response = await fetch(`${supabaseConfig.url}/rest/v1/products?${query}`, {
    headers: { apikey: supabaseConfig.key },
    signal: AbortSignal.timeout(15_000),
  })
  if (!response.ok) throw new Error(`Supabase answered ${response.status}.`)
  const products: Product[] = await response.json()
  return products.map(withCategory)
}
