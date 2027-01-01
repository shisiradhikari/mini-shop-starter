import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'

const isUuid = (id: string) => /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id)

export type Playlist = { savedIds: string[]; isShared: boolean }

/** Opens the reader's playlist, and adds any books they saved before logging in. */
export async function openPlaylist(userId: string, guestIds: string[]): Promise<Playlist> {
  const supabase = await getSupabase()
  const made = await supabase
    .from('playlists')
    .upsert({ is_shared: false }, { onConflict: 'user_id', ignoreDuplicates: true })
  if (made.error) throw made.error

  const toAdd = guestIds.filter(isUuid).map((product_id) => ({ product_id }))
  if (toAdd.length > 0) {
    const { error } = await supabase
      .from('playlist_items')
      .upsert(toAdd, { onConflict: 'user_id,product_id', ignoreDuplicates: true })
    // 23503 means a saved book is no longer in the shop. The rest of the list still matters.
    if (error && error.code !== '23503') throw error
  }

  const [list, items] = await Promise.all([
    supabase.from('playlists').select('is_shared').eq('user_id', userId).single(),
    supabase
      .from('playlist_items')
      .select('product_id')
      .eq('user_id', userId)
      .order('created_at', { ascending: false }),
  ])
  if (list.error) throw list.error
  if (items.error) throw items.error
  return { savedIds: items.data.map((item) => item.product_id), isShared: list.data.is_shared }
}

export async function changeSaved(userId: string, productId: string, isSaved: boolean) {
  const supabase = await getSupabase()
  const table = supabase.from('playlist_items')
  const { error } = isSaved
    ? await table.upsert({ product_id: productId }, { onConflict: 'user_id,product_id', ignoreDuplicates: true })
    : await table.delete().eq('user_id', userId).eq('product_id', productId)
  if (error) throw error
}

export async function changeShared(userId: string, isShared: boolean) {
  const supabase = await getSupabase()
  const { error } = await supabase
    .from('playlists')
    .update({ is_shared: isShared })
    .eq('user_id', userId)
    .select('user_id')
    .single()
  if (error) throw error
}

export type SharedList = { user_id: string; reader_name: string; playlist_items: { product_id: string }[] }

const sampleList = (reader: string, ids: string[]): SharedList => ({
  user_id: reader,
  reader_name: `Sample reader ${reader}`,
  playlist_items: ids.map((product_id) => ({ product_id })),
})

/** Lists that readers chose to share. Shows a display name, never an email. */
export async function loadSharedLists(userId: string | undefined): Promise<SharedList[]> {
  if (isPractice) {
    return [
      sampleList('A', ['palpasa-cafe', 'karnali-blues', 'muna-madan']),
      sampleList('B', ['muna-madan', 'karnali-blues']),
    ]
  }
  const supabase = await getSupabase()
  let query = supabase
    .from('playlists')
    .select('user_id, reader_name, playlist_items!inner(product_id)')
    .eq('is_shared', true)
    .limit(50)
  if (userId) query = query.neq('user_id', userId)
  const { data, error } = await query.overrideTypes<SharedList[], { merge: false }>()
  if (error) throw error
  return data
}

export type PaidBook = { product_id: string; product_name: string }

export async function loadPaidBooks(userId: string | undefined): Promise<PaidBook[]> {
  if (isPractice) return [{ product_id: 'muna-madan', product_name: 'Muna Madan' }]
  if (!userId) return []
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('order_items')
    .select('product_id, product_name, orders!inner(user_id, status)')
    .eq('kind', 'online')
    .eq('orders.user_id', userId)
    .eq('orders.status', 'paid')
  if (error) throw error
  return [...new Map(data.map((item) => [item.product_id, item])).values()]
}

// Real book text needs permission, so the sample only marks its place.
const sampleText = () =>
  Array(5).fill('यहाँ पुस्तकको पाठ देखिनेछ। यहाँ पुस्तकको पाठ देखिनेछ। यहाँ पुस्तकको पाठ देखिनेछ।').join('\n\n')

export type BookPageText = { body: string; count: number }

/** Supabase checks on every page that this reader has paid for the book. */
export async function loadPage(productId: string, page: number): Promise<BookPageText | null> {
  if (isPractice) return { body: sampleText(), count: 40 }
  if (!isUuid(productId)) return null
  const supabase = await getSupabase()
  const pages = () => supabase.from('book_pages')
  const [text, total] = await Promise.all([
    pages().select('body').eq('product_id', productId).eq('page_number', page).maybeSingle(),
    pages().select('page_number', { count: 'exact', head: true }).eq('product_id', productId),
  ])
  if (text.error) throw text.error
  if (total.error) throw total.error
  return text.data ? { body: text.data.body, count: total.count ?? 1 } : null
}

/** A line with only --- starts a new page. */
export const PAGE_BREAK = '---'

export async function loadBookText(productId: string): Promise<string> {
  if (isPractice) return ''
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('book_pages')
    .select('body')
    .eq('product_id', productId)
    .order('page_number')
  if (error) throw error
  return data.map((page) => page.body).join(`\n${PAGE_BREAK}\n`)
}

export async function saveBookText(productId: string, text: string) {
  const pages = text
    .split(/^---\s*$/m)
    .map((body) => body.trim())
    .filter(Boolean)
  if (isPractice) return pages.length
  const supabase = await getSupabase()
  if (pages.length > 0) {
    const rows = pages.map((body, index) => ({ product_id: productId, page_number: index + 1, body }))
    const { error } = await supabase.from('book_pages').upsert(rows)
    if (error) throw error
  }
  // Remove old pages left after the new last page.
  const { error } = await supabase.from('book_pages').delete().eq('product_id', productId).gt('page_number', pages.length)
  if (error) throw error
  return pages.length
}
