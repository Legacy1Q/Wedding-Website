const maxBodyBytes = 384 * 1024
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

class RequestError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

function object(value: unknown): Record<string, unknown> {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    throw new RequestError(400, 'Check your RSVP details and try again.')
  }
  return value as Record<string, unknown>
}

function text(value: unknown, maxLength: number, required = false) {
  if (typeof value !== 'string' || value.includes('\0')) {
    throw new RequestError(400, 'Check your RSVP details and try again.')
  }
  const trimmed = value.trim()
  if (trimmed.length > maxLength || (required && !trimmed)) {
    throw new RequestError(400, 'Check the length of your RSVP details and try again.')
  }
  return trimmed
}

function count(value: unknown) {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 0 || value > 2_147_483_647) {
    throw new RequestError(400, 'Enter valid child attendance counts.')
  }
  return value
}

function validate(input: unknown) {
  const data = object(input)
  if (typeof data.requestId !== 'string' || !uuid.test(data.requestId)) {
    throw new RequestError(400, 'The RSVP request ID is invalid.')
  }
  if (!Array.isArray(data.adults) || data.adults.length < 1 || data.adults.length > 50) {
    throw new RequestError(400, 'Enter at least one adult and no more than 50.')
  }
  const adults = data.adults.map((item) => {
    const adult = object(item)
    if (adult.attendance !== 'accepted' && adult.attendance !== 'declined') {
      throw new RequestError(400, 'Choose an attendance response for every adult.')
    }
    return {
      firstName: text(adult.firstName, 100, true),
      lastName: text(adult.lastName, 100, true),
      attendance: adult.attendance,
      dietary: adult.attendance === 'accepted' ? text(adult.dietary, 1000) : '',
    }
  })

  const invitedChildren = count(data.invitedChildren)
  const attendingChildren = count(data.attendingChildren)
  if (attendingChildren > invitedChildren) {
    throw new RequestError(400, 'Children attending cannot exceed invited children.')
  }
  const contact = object(data.contact)
  const method = contact.method
  if (method !== 'email' && method !== 'phone') {
    throw new RequestError(400, 'Choose email or phone.')
  }
  const value = text(contact.value, method === 'email' ? 254 : 40, true)
  if (method === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    throw new RequestError(400, 'Enter a valid email address.')
  }
  if (method === 'phone') {
    const digits = value.replace(/\D/g, '').length
    if (!/^\+?[\d().\s-]+$/.test(value) || digits < 7 || digits > 15) {
      throw new RequestError(400, 'Enter a phone number with 7 to 15 digits.')
    }
  }

  return { requestId: data.requestId, payload: {
    adults, invitedChildren, attendingChildren,
    childrenDietary: attendingChildren ? text(data.childrenDietary, 1000) : '',
    contact: { method, value },
    message: text(data.message, 2000),
  } }
}

async function readJson(request: Request): Promise<unknown> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, 'Send an application/json request.')
  }
  if (!request.body) throw new RequestError(400, 'The RSVP request is empty.')
  const reader = request.body.getReader()
  const decoder = new TextDecoder()
  let size = 0
  let body = ''
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > maxBodyBytes) {
        await reader.cancel()
        throw new RequestError(413, 'The RSVP request is too large.')
      }
      body += decoder.decode(value, { stream: true })
    }
  } finally {
    reader.releaseLock()
  }
  try {
    return JSON.parse(body + decoder.decode()) as unknown
  } catch {
    throw new RequestError(400, 'The RSVP request could not be read.')
  }
}

type Config = { url: string; serviceKey: string; origins: readonly string[] }

export function createRsvpHandler(config: Config, call: typeof fetch = fetch) {
  return async (request: Request) => {
    const origin = request.headers.get('origin')
    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' })
    const json = (status: number, body: object) => Response.json(body, { status, headers })

    if (!origin || !config.origins.includes(origin)) return json(403, { error: 'Origin is not allowed.' })
    headers.set('Access-Control-Allow-Origin', origin)
    if (request.method === 'OPTIONS') {
      headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      headers.set('Access-Control-Allow-Headers', 'authorization, apikey, content-type, x-client-info')
      return new Response(null, { status: 204, headers })
    }
    if (request.method !== 'POST') return json(405, { error: 'Use POST to submit an RSVP.' })
    if (!config.url || !config.serviceKey) return json(503, { error: 'RSVP submission is temporarily unavailable.' })

    try {
      const { requestId, payload } = validate(await readJson(request))
      const rpc = await call(new URL('/rest/v1/rpc/submit_wedding_rsvp', config.url), {
        method: 'POST',
        headers: {
          apikey: config.serviceKey,
          Authorization: `Bearer ${config.serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ request_key: requestId, payload }),
        signal: AbortSignal.timeout(12000),
      })
      if (rpc.status === 410) return json(410, { error: 'RSVPs are closed. Please contact the couple.' })
      if (rpc.status === 409) return json(409, { error: 'This RSVP may already have been received. Please contact the couple before submitting again.' })
      if (!rpc.ok) return json(503, { error: 'We couldn’t confirm receipt. Please retry with the same details.' })

      const receipt: unknown = await rpc.json()
      if (typeof receipt !== 'string' || !uuid.test(receipt)) {
        return json(503, { error: 'We couldn’t confirm receipt. Please retry with the same details.' })
      }
      return json(200, { receipt })
    } catch (error) {
      if (error instanceof RequestError) return json(error.status, { error: error.message })
      return json(503, { error: 'We couldn’t confirm receipt. Please retry with the same details.' })
    }
  }
}
