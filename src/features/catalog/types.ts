/** The same list is checked in supabase/schemas/main_tables.sql. */
export const categories = [
  { value: 'novel', label: 'Novels' },
  { value: 'stories', label: 'Short stories' },
  { value: 'poetry', label: 'Poetry' },
  { value: 'history', label: 'History and life stories' },
  { value: 'children', label: "Children's books" },
  { value: 'study', label: 'Study books' },
  { value: 'other', label: 'Other' },
] as const

export type Category = (typeof categories)[number]['value']

export const categoryLabel = (category: Category) =>
  categories.find(({ value }) => value === category)?.label ?? 'Other'

/** Matches the products table in docs/ARCHITECTURE.md. */
export type Product = {
  id: string
  name: string
  name_ne: string
  author: string
  category: Category
  description: string
  price_paisa: number
  stock: number
  image_path: string | null
  active: boolean
  can_rent: boolean
  can_read_online: boolean
  trending: boolean
  created_at: string
}

export type Way = 'buy' | 'rent' | 'online'

export function hasWay(product: Product, way: Way) {
  if (way === 'rent') return product.can_rent
  if (way === 'online') return product.can_read_online
  return true
}
