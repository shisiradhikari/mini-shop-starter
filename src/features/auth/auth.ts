import { getSupabase, supabaseConfig } from '@/lib/supabase'

export const MIN_PASSWORD = 8

const returnUrl = () => `${window.location.origin}/account`

const messages: Record<string, string> = {
  // The same words for a wrong email and a wrong password, so nobody can test who has an account.
  invalid_credentials: 'Email or password is not correct. Please try again.',
  email_not_confirmed: 'Please confirm your email first. Open the link we sent you.',
  email_address_invalid: 'Check your email address.',
  validation_failed: 'Check your email address.',
  weak_password: 'Choose a stronger password. Use letters and numbers.',
  same_password: 'Choose a password you have not used here before.',
  over_email_send_rate_limit: 'We have sent too many emails. Please try again later.',
  over_request_rate_limit: 'Too many tries. Please wait a few minutes.',
  signup_disabled: 'New accounts are closed right now.',
}

function explain(error: unknown) {
  if (!supabaseConfig) {
    return 'Login is not connected yet. Add the Supabase key to .env.local first.'
  }
  const code = error instanceof Error && 'code' in error ? String(error.code) : ''
  return messages[code] ?? 'That did not work. Check your internet connection, then try again.'
}

type Supabase = Awaited<ReturnType<typeof getSupabase>>

/** Runs one login step. Returns a message for the customer when it fails. */
async function run(step: (auth: Supabase['auth']) => Promise<{ error: Error | null }>) {
  try {
    const supabase = await getSupabase()
    const { error } = await step(supabase.auth)
    return error ? explain(error) : null
  } catch (error) {
    return explain(error)
  }
}

export const logIn = (email: string, password: string) =>
  run((auth) => auth.signInWithPassword({ email, password }))

export const signUp = (email: string, password: string) =>
  run((auth) => auth.signUp({ email, password, options: { emailRedirectTo: returnUrl() } }))

export const sendResetLink = (email: string) =>
  run((auth) => auth.resetPasswordForEmail(email, { redirectTo: returnUrl() }))

export const saveNewPassword = (password: string) => run((auth) => auth.updateUser({ password }))

/** Logs out on this device only. */
export const logOut = () => run((auth) => auth.signOut({ scope: 'local' }))

export async function loadDisplayName(userId: string): Promise<string> {
  const supabase = await getSupabase()
  const { data, error } = await supabase.from('profiles').select('display_name').eq('id', userId).single()
  if (error) throw error
  return data.display_name ?? ''
}

export async function saveDisplayName(userId: string, name: string) {
  const supabase = await getSupabase()
  const { error } = await supabase
    .from('profiles')
    .update({ display_name: name || null })
    .eq('id', userId)
    .select('id')
    .single()
  if (error) throw error
}
