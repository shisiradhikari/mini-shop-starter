import type { Way } from '@/features/catalog/types'
import { isPractice } from '@/lib/practice'
import { RENT_DAYS } from '@/lib/money'
import { getSupabase } from '@/lib/supabase'
import { practiceOrders } from './practice'

export type OrderStatus = 'pending' | 'paid' | 'failed'

export type Order = {
  id: string
  total_paisa: number
  status: OrderStatus
  created_at: string
  delivery_name: string | null
  phone: string | null
  district: string | null
  address: string | null
  order_items: {
    id: string
    product_name: string
    unit_price_paisa: number
    quantity: number
    kind: Way
    deposit_paisa: number
  }[]
}

export type AdminOrder = Order & { profiles: { display_name: string | null } | null }

export const kindText = { buy: 'Buy', rent: `Rent for ${RENT_DAYS} days`, online: 'Read online' }

const columns =
  'id, total_paisa, status, created_at, delivery_name, phone, district, address, order_items(id, product_name, unit_price_paisa, quantity, kind, deposit_paisa)'

/** Admins may read every order, so ask only for this person's own. */
export async function loadOrders(userId: string | undefined): Promise<Order[]> {
  if (isPractice) return practiceOrders()
  if (!userId) return []
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('orders')
    .select(columns)
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .overrideTypes<Order[], { merge: false }>()
  if (error) throw error
  return data
}

/** Every order, newest first. Supabase returns all of them to admins only. */
export async function loadAllOrders(): Promise<AdminOrder[]> {
  if (isPractice) return practiceOrders().map((order) => ({ ...order, profiles: { display_name: 'Sample reader' } }))
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('orders')
    .select(`${columns}, profiles(display_name)`)
    .order('created_at', { ascending: false })
    .overrideTypes<AdminOrder[], { merge: false }>()
  if (error) throw error
  return data
}

export const orderNumber = (order: Order) => `Order #${order.id.slice(0, 8).toUpperCase()}`

const dayFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kathmandu',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

/** The date in Nepal, or "Today". */
export function orderDate(order: Order) {
  const day = dayFormat.format(new Date(order.created_at))
  return day === dayFormat.format(new Date()) ? 'Today' : day
}
