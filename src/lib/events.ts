import { supabaseConfig } from './supabase'

const VISIT_EVERY = 4 * 60_000
const key = 'mini-shop-visit'

/** A random number for this browser tab. It says nothing about who the person is. */
function sessionId() {
  try {
    const saved = sessionStorage.getItem(key)
    if (saved) return saved
    const made = crypto.randomUUID()
    sessionStorage.setItem(key, made)
    return made
  } catch {
    return null
  }
}

function send(event: { kind: 'visit' } | { kind: 'cart'; product_id: string }) {
  const session_id = sessionId()
  if (!supabaseConfig || !session_id) return
  // No login details are sent. A lost count never stops the shop.
  fetch(`${supabaseConfig.url}/rest/v1/shop_events`, {
    method: 'POST',
    keepalive: true,
    headers: { apikey: supabaseConfig.key, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify({ session_id, ...event }),
  }).catch(() => {})
}

export const countCartAdd = (productId: string) => send({ kind: 'cart', product_id: productId })

/** Counts this tab while someone is looking at it. Returns a function that stops counting. */
export function countVisits() {
  const visit = () => {
    if (document.visibilityState === 'visible') send({ kind: 'visit' })
  }
  visit()
  const timer = setInterval(visit, VISIT_EVERY)
  return () => clearInterval(timer)
}
