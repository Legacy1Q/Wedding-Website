import { FunctionsHttpError } from '@supabase/supabase-js'
import { getSupabaseClient } from '../lib/supabase'
import type { RsvpDraft } from './submission'

export const liveRsvpEnabled = import.meta.env.VITE_ENABLE_LIVE_RSVP === 'true'

export function liveRsvpIsConfigured() {
  if (!import.meta.env.VITE_TURNSTILE_SITE_KEY?.trim()) return false
  try {
    return !!getSupabaseClient()
  } catch {
    return false
  }
}

export async function submitLiveRsvp(response: RsvpDraft, requestId: string, challengeToken: string): Promise<string> {
  const client = getSupabaseClient()
  if (!client) throw new Error('RSVP submission is not configured.')

  const { data, error } = await client.functions.invoke<{ receipt?: unknown }>('submit-rsvp', {
    body: { ...response, requestId, challengeToken },
  })
  if (error instanceof FunctionsHttpError && [400, 409, 410, 413, 429].includes(error.context.status)) {
    const details = await error.context.json().catch(() => null)
    if (typeof details?.error === 'string') throw new Error(details.error)
  }
  if (error || typeof data?.receipt !== 'string' || !data.receipt) {
    throw new Error('We couldn’t confirm receipt. Please retry with the same details.')
  }
  return data.receipt
}
