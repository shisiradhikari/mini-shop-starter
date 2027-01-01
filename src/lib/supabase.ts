import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

// Everything in a VITE_ variable is public, so a secret key must never be used here.
if (key?.startsWith('sb_secret_')) {
  throw new Error('Use the publishable key in VITE_SUPABASE_PUBLISHABLE_KEY, not the secret key.')
}

/** Empty until .env.local has the project's URL and publishable key. */
export const supabaseConfig = url && key ? { url, key } : null

/** Where this browser remembers who is logged in. */
export const sessionKey = 'mini-shop-session'

let client: Promise<SupabaseClient> | undefined

/** Downloads the Supabase package the first time login needs it, so browsing stays fast. */
export function getSupabase(): Promise<SupabaseClient> {
  if (!supabaseConfig) return Promise.reject(new Error('Supabase is not connected.'))
  const { url, key } = supabaseConfig
  client ??= import('@supabase/supabase-js').then(
    ({ createClient }) => createClient(url, key, { auth: { storageKey: sessionKey } }),
    (error: unknown) => {
      client = undefined // Let the next try download it again.
      throw error
    },
  )
  return client
}
