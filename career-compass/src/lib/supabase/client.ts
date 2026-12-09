import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

let client: SupabaseClient | null = null

/** True when Supabase credentials are configured for this build. */
export function isSupabaseConfigured(): boolean {
  return Boolean(url && anonKey)
}

/**
 * Lazily-created Supabase client.
 * Returns null when the env vars are missing, so the app can fall
 * back to bundled data during local development.
 */
export function getSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null
  if (!client) client = createClient(url!, anonKey!)
  return client
}
