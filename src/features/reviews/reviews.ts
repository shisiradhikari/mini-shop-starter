import type { Way } from '@/features/catalog/types'
import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'

export const MAX_REVIEW = 1000

export type Review = {
  id: string
  user_id: string
  reader_name: string
  kind: Way
  stars: number
  body: string
  hidden: boolean
}

export type AdminReview = Review & { products: { name: string } | null; review_reports: { count: number }[] }

export const kindText = { buy: 'Bought this book', rent: 'Rented this book', online: 'Read this book online' }

/** Made-up samples for the practice preview. Never show these as real reviews. */
let samples: AdminReview[] = isPractice
  ? [
      {
        id: '1', user_id: 'a', reader_name: 'Sample reader A', kind: 'buy', stars: 5, hidden: false,
        body: 'The print edition arrived in good condition and the verses are easy to follow.',
        products: { name: 'Muna Madan' }, review_reports: [{ count: 0 }],
      },
      {
        id: '2', user_id: 'b', reader_name: 'Sample reader B', kind: 'rent', stars: 3, hidden: false,
        body: 'A classic poem with clear language, though I needed extra time to finish it.',
        products: { name: 'Muna Madan' }, review_reports: [{ count: 1 }],
      },
    ]
  : []

export const PRACTICE_USER = 'practice-reader'
const columns = 'id, user_id, reader_name, kind, stars, body, hidden'

export async function loadReviews(productId: string): Promise<Review[]> {
  if (isPractice) return samples.filter((review) => !review.hidden)
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('reviews')
    .select(columns)
    .eq('product_id', productId)
    .eq('hidden', false)
    .order('created_at', { ascending: false })
    .overrideTypes<Review[], { merge: false }>()
  if (error) throw error
  return data
}

/** Returns a message for the reader when the review could not be saved. */
export async function postReview(productId: string, stars: number, body: string): Promise<string | null> {
  if (isPractice) {
    samples = [
      {
        id: 'mine', user_id: PRACTICE_USER, reader_name: 'You', kind: 'buy', stars, body, hidden: false,
        products: { name: 'Muna Madan' }, review_reports: [{ count: 0 }],
      },
      ...samples,
    ]
    return null
  }
  const failed = 'Your review was not saved. Check your internet connection, then try again.'
  try {
    const supabase = await getSupabase()
    const { error } = await supabase.from('reviews').insert({ product_id: productId, stars, body })
    if (!error) return null
    if (error.code === '42501') return 'You can review this book after you buy, rent or read it.'
    if (error.code === '23505') return 'You have already reviewed this book.'
    return failed
  } catch {
    return failed
  }
}

export async function reportReview(id: string) {
  if (isPractice) return
  const supabase = await getSupabase()
  const { error } = await supabase.from('review_reports').insert({ review_id: id })
  // 23505 means this reader has already reported it, which is fine.
  if (error && error.code !== '23505') throw error
}

/** Every review, with the number of reports. For the admin. */
export async function loadAllReviews(): Promise<AdminReview[]> {
  if (isPractice) return samples
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('reviews')
    .select(`${columns}, products(name), review_reports(count)`)
    .order('created_at', { ascending: false })
    .overrideTypes<AdminReview[], { merge: false }>()
  if (error) throw error
  return data
}

export async function setReviewHidden(id: string, hidden: boolean) {
  if (isPractice) {
    samples = samples.map((review) => (review.id === id ? { ...review, hidden } : review))
    return
  }
  const supabase = await getSupabase()
  const { error } = await supabase.from('reviews').update({ hidden }).eq('id', id).select('id').single()
  if (error) throw error
}
