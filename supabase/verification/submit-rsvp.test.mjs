import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createRsvpHandler } from '../functions/submit-rsvp/handler.ts'

const origin = 'http://localhost:5173'
const config = { url: 'https://fictional.supabase.co', serviceKey: 'fake-service-key', origins: [origin], turnstileSecret: 'fake-turnstile-secret', rateLimitSecret: 'fictional-rate-limit-secret-for-tests' }
const fixture = {
  challengeToken: 'sample-token',
  requestId: '2ede7b55-d96c-4eca-b151-e2bf5a1ab824',
  adults: [{ firstName: ' Sample ', lastName: 'Guest', attendance: 'accepted', dietary: '' }],
  contact: { method: 'email', value: 'guest@example.test' },
  invitedChildren: 0, attendingChildren: 0, childrenDietary: '', message: '',
}
const receipt = '08e0171a-469c-4a30-9f5e-223302d2a15e'

function verified(url) {
  if (url.hostname === 'challenges.cloudflare.com') {
    return Response.json({ success: true, action: 'wedding_rsvp', hostname: 'localhost' })
  }
}

function request(payload, from = origin, method = 'POST') {
  return new Request('http://localhost', {
    method,
    headers: { origin: from, 'content-type': 'application/json' },
    body: method === 'POST' ? JSON.stringify(payload) : undefined,
  })
}

test('rejects untrusted origins and malformed or oversized payloads before RPC', async () => {
  const handler = createRsvpHandler(config, () => assert.fail('Unexpected RPC'))
  assert.equal((await handler(request(null, origin, 'OPTIONS'))).status, 204)
  assert.equal((await handler(request(fixture, 'https://unknown.example'))).status, 403)
  assert.equal((await handler(request({ ...fixture, attendingChildren: 1 }))).status, 400)
  assert.equal((await handler(request({ ...fixture, message: 'x'.repeat(400000) }))).status, 413)
})

test('passes the idempotency key and cleaned request to the private RPC and returns only the receipt', async () => {
  const handler = createRsvpHandler(config, async (url, options) => {
    const challenge = verified(url)
    if (challenge) return challenge
    assert.equal(url.pathname, '/rest/v1/rpc/submit_wedding_rsvp')
    const data = JSON.parse(options.body)
    assert.equal(data.request_key, fixture.requestId)
    assert.equal(data.payload.adults[0].firstName, 'Sample')
    assert.equal(data.payload.contact.value, 'guest@example.test')
    assert.match(data.contact_bucket, /^[0-9a-f]{64}$/)
    assert.equal(data.payload.challengeToken, undefined)
    return Response.json(receipt)
  })
  const response = await handler(request(fixture))
  assert.equal(response.status, 200)
  assert.deepEqual(await response.json(), { receipt })
})

test('reports conflicts, deadline expiry, and backend failures without returning raw database errors', async () => {
  for (const [databaseStatus, expectedStatus] of [[409, 409], [410, 410], [429, 429], [500, 503]]) {
    const handler = createRsvpHandler(config, async (url) => verified(url) ?? Response.json({ details: 'private details' }, { status: databaseStatus }))
    const response = await handler(request(fixture))
    assert.equal(response.status, expectedStatus)
    assert.doesNotMatch(await response.text(), /private details/)
  }
})

test('rejects failed and wrong-host challenges before reaching the database', async () => {
  for (const challenge of [
    { success: false },
    { success: true, action: 'wedding_rsvp', hostname: 'wrong.example' },
    { success: true, action: 'different_action', hostname: 'localhost' },
  ]) {
    const handler = createRsvpHandler(config, async (url) => {
      assert.equal(url.pathname, '/turnstile/v0/siteverify')
      return Response.json(challenge)
    })
    assert.equal((await handler(request(fixture))).status, 400)
  }
})
