type Config = { url: string; serviceKey: string; credential: string; spreadsheetId: string }
type Operation = 'import' | 'export'
type Dictionary = Record<string, unknown>

const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const encoder = new TextEncoder()

function record(value: unknown): Dictionary | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value as Dictionary : undefined
}

function isId(value: unknown) {
  return typeof value === 'string' && uuid.test(value)
}

function validRow(value: unknown) {
  const row = record(value)
  if (!row || !isId(row.id) || !isId(row.household_id)) return false
  const textFields = ['household_name', 'group_label', 'category', 'subcategory', 'invitation_status',
    'person_type', 'first_name', 'last_name']
  return textFields.every((field) => typeof row[field] === 'string' && row[field].length <= 500)
    && (row.plus_one === null || typeof row.plus_one === 'boolean')
    && (row.invited_count === null || (typeof row.invited_count === 'number'
      && Number.isInteger(row.invited_count) && row.invited_count >= 0 && row.invited_count <= 2147483647))
}

async function authorized(secret: string, supplied: string) {
  if (supplied.length !== secret.length) return false
  const [expected, provided] = await Promise.all([secret, supplied].map(async (value) =>
    new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))))
  let difference = 0
  for (let index = 0; index < expected.length; index++) difference |= expected[index] ^ provided[index]
  return difference === 0
}

async function readBody(request: Request) {
  const reader = request.body?.getReader()
  if (!reader) throw new Error('missing body')
  const decoder = new TextDecoder()
  let bytes = 0
  let text = ''
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    bytes += value.length
    if (bytes > 2_000_000) {
      await reader.cancel()
      throw new Error('oversized body')
    }
    text += decoder.decode(value, { stream: true })
  }
  return record(JSON.parse(text + decoder.decode()))
}

export function createSheetsHandler(operation: Operation, config: Config, call: typeof fetch = fetch) {
  return async (request: Request) => {
    const json = (body: unknown, status = 200) => Response.json(body, {
      status, headers: { 'Cache-Control': 'no-store' },
    })
    if (request.method !== 'POST') return json({ code: 'method_not_allowed' }, 405)
    if (config.credential.length < 32 || !config.url || !config.serviceKey || !config.spreadsheetId) {
      return json({ code: 'sync_unconfigured' }, 503)
    }
    const token = request.headers.get('x-sheets-sync-token') ?? ''
    if (!await authorized(config.credential, token)) return json({ code: 'unauthorized' }, 401)

    let body: Dictionary | undefined
    try {
      body = await readBody(request)
    } catch {
      return json({ code: 'invalid_request' }, 400)
    }
    if (body?.spreadsheet_id !== config.spreadsheetId) return json({ code: 'wrong_spreadsheet' }, 403)
    let rpc: string
    let args: Dictionary
    if (operation === 'import') {
      const rows = body.rows
      if (!Array.isArray(rows) || rows.length > 2000 || !rows.every(validRow)
        || new Set(rows.map((row) => row.id.toLowerCase())).size !== rows.length) {
        return json({ code: 'invalid_rows_or_duplicate_ids' }, 400)
      }
      rpc = 'sync_sheet_invitations'
      args = { snapshot: rows }
    } else {
      if (body.after_id != null && !isId(body.after_id)) return json({ code: 'invalid_cursor' }, 400)
      rpc = 'export_sheet_rsvps'
      args = { after_id: body.after_id ?? null }
    }

    try {
      const response = await call(new URL(`/rest/v1/rpc/${rpc}`, config.url), {
        method: 'POST',
        headers: {
          apikey: config.serviceKey,
          Authorization: `Bearer ${config.serviceKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(args),
        signal: AbortSignal.timeout(40_000),
      })
      if (response.status === 409) return json({ code: 'existing_invitations_need_handoff' }, 409)
      if (response.status === 400) return json({ code: 'invalid_sync_data' }, 400)
      if (!response.ok) return json({ code: 'sync_backend_unavailable' }, 503)
      return json(await response.json())
    } catch {
      return json({ code: 'sync_backend_unavailable' }, 503)
    }
  }
}
