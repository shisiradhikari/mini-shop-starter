import { RENT_DAYS } from '@/lib/money'
import { isPractice } from '@/lib/practice'
import { getSupabase } from '@/lib/supabase'

const LATE_FEE_PAISA_PER_DAY = 1000
const DAY = 86_400_000
const NEPAL_OFFSET = 5.75 * 3_600_000

export type Rental = {
  id: string
  book_name: string
  deposit_paisa: number
  picked_up_at: string | null
  returned_at: string | null
  late_fee_paisa: number
  profiles: { display_name: string | null } | null
}

/** Counts calendar days in Nepal, so a book is not late until the day is over. */
const nepalDay = (time: number) => Math.floor((time + NEPAL_OFFSET) / DAY)
const days = (count: number) => `${count} ${count === 1 ? 'day' : 'days'}`

/** For display. The database works out the final fee when a book comes back. */
export function rentalState({ picked_up_at, returned_at, deposit_paisa, late_fee_paisa }: Rental) {
  const base = { due: '', fee: 0, giveBack: deposit_paisa }
  if (returned_at) {
    return { ...base, status: 'returned', text: 'Returned', fee: late_fee_paisa, giveBack: deposit_paisa - late_fee_paisa } as const
  }
  if (!picked_up_at) return { ...base, status: 'waiting', text: 'Waiting for pickup' } as const
  const left = RENT_DAYS - (nepalDay(Date.now()) - nepalDay(Date.parse(picked_up_at)))
  if (left < 0) {
    const fee = Math.min(-left * LATE_FEE_PAISA_PER_DAY, deposit_paisa)
    return { ...base, status: 'late', text: `Late by ${days(-left)}`, fee, giveBack: deposit_paisa - fee } as const
  }
  return { ...base, status: 'rented', text: 'Rented', due: left === 0 ? 'Return today' : `Return in ${days(left)}` } as const
}

const ago = (count: number) => new Date(Date.now() - count * DAY).toISOString()
const sample = (id: string, book_name: string, reader: string, deposit_paisa: number, picked_up_at: string | null): Rental => ({
  id, book_name, deposit_paisa, picked_up_at, returned_at: null, late_fee_paisa: 0, profiles: { display_name: `Sample reader ${reader}` },
})
let samples = isPractice
  ? [
      sample('1', 'Karnali Blues', 'A', 55800, ago(5)),
      sample('2', 'Palpasa Café', 'B', 31500, ago(17)),
      sample('3', 'Muna Madan', 'C', 6000, null),
    ]
  : []

const columns = 'id, book_name, deposit_paisa, picked_up_at, returned_at, late_fee_paisa, profiles(display_name)'

/** Every rental. Supabase returns all of them to admins only. */
export async function loadRentals(): Promise<Rental[]> {
  if (isPractice) return samples
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('rentals')
    .select(columns)
    .order('created_at', { ascending: false })
    .overrideTypes<Rental[], { merge: false }>()
  if (error) throw error
  return data
}

/** The books one reader still has to pick up or return. */
export async function loadMyRentals(userId: string | undefined): Promise<Rental[]> {
  if (isPractice) return samples.slice(0, 1)
  if (!userId) return []
  const supabase = await getSupabase()
  const { data, error } = await supabase
    .from('rentals')
    .select(columns)
    .eq('user_id', userId)
    .is('returned_at', null)
    .order('created_at')
    .overrideTypes<Rental[], { merge: false }>()
  if (error) throw error
  return data
}

/** The database replaces the time we send with its own and works out the fee. */
export async function moveRental(rental: Rental) {
  const now = new Date().toISOString()
  const change = rental.picked_up_at ? { returned_at: now } : { picked_up_at: now }
  if (isPractice) {
    const { fee } = rentalState(rental)
    samples = samples.map((item) => (item.id === rental.id ? { ...item, ...change, late_fee_paisa: fee } : item))
    return
  }
  const supabase = await getSupabase()
  const { error } = await supabase.from('rentals').update(change).eq('id', rental.id).select('id').single()
  if (error) throw error
}
