import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'

const script = readFileSync(new URL('./Code.js', import.meta.url), 'utf8')
const api = runInNewContext(script + '\n;({ planInvitations, responseRows })')
const headers = ['First Name', 'Column 1', 'Category', 'Subcategory', 'Invited Count',
  'Invitation Status', 'Plus One?', 'Household / Group', 'Sync Guest ID', 'Sync Household ID', 'Sync Person Type']

test('assigns distinct guest IDs and a shared household ID, and keeps IDs when sorted', () => {
  let sequence = 0
  const next = () => '00000000-0000-4000-8000-' + String(++sequence).padStart(12, '0')
  const rows = [
    ['Fictional', 'Person', 'family', 'Test', 1, 'Sent', '', 'Test household', '', '', 'Adult'],
    ['', '', 'Family', 'Test', 2, 'Sent', 'Yes', 'Test household', '', '', 'Count only'],
  ]
  const plan = api.planInvitations([headers, ...rows], next)
  const [adult, count] = plan.invitations
  assert.notEqual(adult.id, count.id)
  assert.equal(adult.household_id, count.household_id)
  assert.equal(adult.last_name, 'Person')
  assert.equal(count.person_type, 'count_only')
  assert.equal(count.invited_count, 2)
  assert.equal(count.plus_one, true)
  assert.equal(plan.patches.length, 4)
  const persisted = rows.map((row, index) => {
    row[8] = plan.invitations[index].id
    row[9] = plan.invitations[index].household_id
    return row
  })
  const sorted = api.planInvitations([headers, ...persisted.reverse()], () => assert.fail('ID was regenerated'))
  assert.equal(sorted.patches.length, 0)
  assert.equal(sorted.invitations[1].id, adult.id)
  persisted[0][8] = adult.id
  assert.throws(() => api.planInvitations([headers, ...persisted], next), /invalid_or_duplicate_ids/)
})

test('exports submitted attendance and approved totals separately', () => {
  const response = {
    id: 'rsvp', household_id: 'household', review_status: 'pending', matching_status: 'matched',
    attending_children: 0, invited_children: 1, contact: 'fictional@example.test',
    adults: [{ id: 'a1', guest_id: 'g1', attendance: 'accepted', dietary: '=example text', submitted_name: 'Fictional Person' }],
  }
  const [summary, adult] = api.responseRows(response)
  assert.equal(summary[5], 'Partially Accepted')
  assert.equal(summary[6], 1)
  assert.equal(summary[8], '')
  assert.equal(summary[14], '')
  assert.equal(adult[3], 'g1')
  assert.equal(adult[9], '=example text') // written using the Sheets RAW option
  assert.equal(adult[14], 'Fictional Person')
  assert.equal(api.responseRows({ ...response, review_status: 'approved', approved_adults: 1, approved_children: 0 })[0][8], 1)
})

test('backfills an existing unmatched adult in place and preserves a custom column', () => {
  const writes = []
  const { responseRows, writeResponses, RESPONSE_HEADERS } = runInNewContext(
    script + '\n;({ responseRows, writeResponses, RESPONSE_HEADERS })',
    { Sheets: { Spreadsheets: { Values: { batchUpdate: request => writes.push(request) } } } },
  )
  const receipt = '00000000-0000-4000-8000-000000000001'
  const guestResponse = '00000000-0000-4000-8000-000000000002'
  const rows = responseRows({
    id: receipt, review_status: 'needs_review', matching_status: 'unmatched', updated_at: '2026-12-31T00:00:00Z',
    attending_children: 0, invited_children: 0,
    adults: [{ id: guestResponse, attendance: 'declined', submitted_name: '=Fictional Person' }],
  })
  const values = [[...RESPONSE_HEADERS, 'My notes'],
    [...rows[0].slice(0, 14), ''], [...rows[1].slice(0, 14), 'Keep this note']]
  const sheet = {
    getLastColumn: () => values[0].length,
    getMaxColumns: () => 26,
    getMaxRows: () => 100,
    getDataRange: () => ({ getValues: () => values }),
    getRange: (row, column, _height, width) => ({
      getValues: () => [values[row - 1].slice(column - 1, column - 1 + width)],
      setValue: value => { values[row - 1][column - 1] = value },
    }),
  }

  writeResponses({ spreadsheetId: 'fixture' }, sheet, rows)
  assert.deepEqual(values[0].slice(14), ['My notes', 'Submitted Guest Name'])
  assert.equal(writes.length, 1)
  assert.equal(writes[0].valueInputOption, 'RAW')
  assert.deepEqual(Array.from(writes[0].data, patch => patch.range), ["'RSVP Responses'!A3:N3", "'RSVP Responses'!P3"])
  assert.equal(writes[0].data[1].values[0][0], '=Fictional Person')
  assert.equal(values[2][14], 'Keep this note')

  values[2][15] = '=Fictional Person'
  writeResponses({ spreadsheetId: 'fixture' }, sheet, rows)
  assert.equal(writes.length, 1)
})
