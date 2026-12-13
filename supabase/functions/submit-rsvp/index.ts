import { createRsvpHandler } from './handler.ts'

Deno.serve(createRsvpHandler({
  url: Deno.env.get('SUPABASE_URL') ?? '',
  serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  turnstileSecret: Deno.env.get('TURNSTILE_SECRET_KEY') ?? '',
  rateLimitSecret: Deno.env.get('RSVP_RATE_LIMIT_SECRET') ?? '',
  origins: (Deno.env.get('RSVP_ALLOWED_ORIGINS') ?? '').split(',').map((origin) => origin.trim()).filter(Boolean),
}))
