import { supabaseConfig } from './supabase'

/**
 * True only on your own computer, before .env.local has the Supabase key.
 * It opens every screen with sample data. Online it is always false.
 */
export const isPractice = import.meta.env.DEV && supabaseConfig === null
