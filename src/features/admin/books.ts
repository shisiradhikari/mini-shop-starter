import { practiceProducts } from '@/features/catalog/practice'
import { withCategory } from '@/features/catalog/data'
import type { Product } from '@/features/catalog/types'
import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'

export type BookValues = Omit<Product, 'id' | 'created_at'>

export const MAX_PHOTO_BYTES = 2 * 1024 * 1024
const photoTypes: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png' }

export function photoProblem(file: File) {
  if (!(file.type in photoTypes)) return 'Choose a JPG or PNG photo.'
  if (file.size > MAX_PHOTO_BYTES) return 'Choose a photo smaller than 2 MB.'
  return null
}

/** All books, including hidden ones. Supabase returns hidden books to admins only. */
export async function loadBooks(): Promise<Product[]> {
  if (isPractice) return practiceProducts
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('products').select('*').order('name')
  if (error) throw error
  return data.map(withCategory)
}

export async function uploadPhoto(file: File) {
  // A new name each time, so an old photo is never replaced by mistake.
  const path = `${crypto.randomUUID()}.${photoTypes[file.type]}`
  const supabase = await getSupabase()
  const { error } = await supabase.storage
    .from('product-images')
    .upload(path, file, { contentType: file.type, cacheControl: '31536000' })
  if (error) throw error
  return path
}

/** Updates a book, or adds one when there is no ID. */
export async function saveBook(values: Partial<BookValues>, id?: string) {
  if (isPractice) return
  const supabase = await getSupabase()
  const table = supabase.from('products')
  // select() makes a blocked update fail. Without it, Supabase reports no error.
  const { error } = await (id ? table.update(values).eq('id', id) : table.insert(values))
    .select('id')
    .single()
  if (error) throw error
}
