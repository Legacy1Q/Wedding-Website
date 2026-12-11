import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | undefined

export function getSupabaseClient(): SupabaseClient | null {
  if (client) return client

  const url = import.meta.env.VITE_SUPABASE_URL?.trim()
  const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()

  if (!url && !key) return null
  if (!url || !key) {
    throw new Error('Set both VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY.')
  }
  if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
    throw new Error('The browser Supabase client requires a publishable key (sb_publishable_).')
  }

  let endpoint: URL
  try {
    endpoint = new URL(url)
  } catch {
    throw new Error('VITE_SUPABASE_URL must be a valid project URL.')
  }

  const localHttp = endpoint.protocol === 'http:'
    && ['localhost', '127.0.0.1', '[::1]'].includes(endpoint.hostname)
  if ((!localHttp && endpoint.protocol !== 'https:') || endpoint.username || endpoint.password
    || endpoint.search || endpoint.hash) {
    throw new Error('Use an HTTPS Supabase project URL or a local HTTP endpoint without credentials.')
  }

  client = createClient(endpoint.href, key)
  return client
}
