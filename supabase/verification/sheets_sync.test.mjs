import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createSheetsHandler } from '../functions/_shared/sheets-sync.ts'

const credential = 'fictional-integration-secret-for-test'
const config = {
  url: 'https://fictional.supabase.co', serviceKey: 'fictional-service-key',
  credential, spreadsheetId: 'fictional-spreadsheet',
}
function request(payload, token = credential) {
  return new Request('http://localhost', {
    method: 'POST', headers: { 'x-sheets-sync-token': token },
    body: JSON.stringify({ spreadsheet_id: config.spreadsheetId, ...payload }),
  })
}

test('blocks missing credentials, wrong tracker, and invalid requests before RPC', async () => {
  for (const direction of ['import', 'export']) {
    const handler = createSheetsHandler(direction, config, () => assert.fail('Unexpected RPC'))
    assert.equal((await handler(request({}, ''))).status, 401)
    assert.equal((await handler(request({}, credential.replace('fictional', 'invented!')))).status, 401)
    assert.equal((await handler(request({ spreadsheet_id: 'different' }))).status, 403)
    assert.equal((await handler(request({ rows: [{}], after_id: 'invalid' }))).status, 400)
  }
})

test('passes the authorized snapshot and cursor only to their dedicated RPCs', async () => {
  for (const [operation, body, expected] of [
    ['import', { rows: [] }, ['sync_sheet_invitations', { snapshot: [] }]],
    ['export', {}, ['export_sheet_rsvps', { after_id: null }]],
  ]) {
    const handler = createSheetsHandler(operation, config, async (url, options) => {
      assert.equal(url.pathname, '/rest/v1/rpc/' + expected[0])
      assert.deepEqual(JSON.parse(options.body), expected[1])
      assert.equal(options.headers.Authorization, 'Bearer ' + config.serviceKey)
      return Response.json({ fictional: true })
    })
    const response = await handler(request(body))
    assert.equal(response.status, 200)
    assert.deepEqual(await response.json(), { fictional: true })
    assert.equal(response.headers.get('cache-control'), 'no-store')
  }
})

test('fails closed and returns a retryable error without disclosing backend details', async () => {
  const handler = createSheetsHandler('export', config, async () => {
    return Response.json({ private: 'discard this' }, { status: 500 })
  })
  const response = await handler(request({}))
  assert.equal(response.status, 503)
  assert.deepEqual(await response.json(), { code: 'sync_backend_unavailable' })
})
