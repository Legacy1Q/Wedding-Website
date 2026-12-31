// Private standalone Google Apps Script, with the advanced Google Sheets service enabled.
const ID_HEADERS = ['Sync Guest ID', 'Sync Household ID', 'Sync Person Type']
const RESPONSE_HEADERS = [
  'Sync Key', 'RSVP ID', 'Household ID', 'Guest ID', 'Record Type', 'RSVP Status',
  'Adults Attending', 'Children Attending', 'Approved Total', 'Dietary Restrictions',
  'Submitted Contact', 'Review Status', 'Matching Status', 'Last RSVP Update',
]
const SUBMITTED_NAME_HEADER = 'Submitted Guest Name'
const LOG_HEADERS = ['Time (UTC)', 'Result', 'Households Processed', 'Missing Tracker Rows',
  'RSVPs Rechecked', 'Response Rows', 'Details']
const INVITATION_HEADERS = ['First Name', 'Category', 'Subcategory', 'Invited Count',
  'Invitation Status', 'Plus One?', 'Household / Group']
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function syncSettings() {
  const props = PropertiesService.getScriptProperties()
  const spreadsheetId = props.getProperty('SPREADSHEET_ID')
  const url = (props.getProperty('SUPABASE_URL') || '').replace(/\/$/, '')
  const token = props.getProperty('SHEETS_SYNC_TOKEN') || ''
  if (!spreadsheetId || !/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url) || token.length < 32) {
    throw new Error('missing_sync_settings')
  }
  return { spreadsheetId, url, token }
}

function withSyncLock(action) {
  const lock = LockService.getScriptLock()
  if (!lock.tryLock(1000)) return
  try {
    return action()
  } finally {
    lock.releaseLock()
  }
}

function cleanCell(value) {
  return String(value ?? '').trim().replace(/\s+/g, ' ')
}

function normalized(value) {
  return cleanCell(value).toLowerCase()
}

function inviteColumns(headers, includeSync = true) {
  const columns = {}
  const required = [...INVITATION_HEADERS, ...(includeSync ? ID_HEADERS : [])]
  for (const name of [...required, 'Last Name']) {
    const indices = headers.flatMap((value, index) =>
      normalized(value) === normalized(name) ? [index] : [])
    if (name === 'Last Name' && indices.length === 0) continue
    if (indices.length !== 1) throw new Error('missing_or_duplicate_guest_header: ' + name)
    columns[name] = indices[0]
  }
  if (columns['Last Name'] === undefined) {
    const legacy = headers.flatMap((value, index) => normalized(value) === 'column 1' ? [index] : [])
    if (legacy.length !== 1) throw new Error('missing_or_duplicate_guest_header: Last Name')
    columns['Last Name'] = legacy[0]
  }
  return columns
}

function ownedSheet(book, name, headers) {
  const sheet = book.getSheetByName(name) || book.insertSheet(name)
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers])
    sheet.setFrozenRows(1)
  } else if (JSON.stringify(sheet.getRange(1, 1, 1, headers.length).getValues()[0]) !== JSON.stringify(headers)) {
    throw new Error('invalid_output_headers: ' + name)
  }
  return sheet
}

function setupTracker() {
  return withSyncLock(() => {
    const book = SpreadsheetApp.openById(syncSettings().spreadsheetId)
    const guestSheet = book.getSheetByName('Guest List')
    if (!guestSheet || guestSheet.getLastColumn() < 1) throw new Error('missing_guest_list')
    const headers = guestSheet.getRange(1, 1, 1, guestSheet.getLastColumn()).getValues()[0]
    inviteColumns(headers, false)
    const newHeaders = ID_HEADERS.filter(name => !headers.some(value => normalized(value) === normalized(name)))
    if (newHeaders.length) {
      const end = headers.length + newHeaders.length
      if (end > guestSheet.getMaxColumns()) guestSheet.insertColumnsAfter(guestSheet.getMaxColumns(), end - guestSheet.getMaxColumns())
      guestSheet.getRange(1, headers.length + 1, 1, newHeaders.length).setValues([newHeaders])
    }
    const responses = ownedSheet(book, 'RSVP Responses', RESPONSE_HEADERS)
    ensureSubmittedNameColumn(responses)
    ownedSheet(book, 'Sync Log', LOG_HEADERS)
    const colors = {
      Accepted: '#d9ead3', Declined: '#f4cccc', Pending: '#fff2cc',
      'Partially Accepted': '#cfe2f3', 'Needs Review': '#fce5cd',
    }
    const range = responses.getRange('F2:F')
    // Preserve existing rules and avoid reinstalling the same status rules.
    const rules = responses.getConditionalFormatRules()
    for (const [status, color] of Object.entries(colors)) {
      const exists = rules.some(rule => {
        const condition = rule.getBooleanCondition()
        return condition && condition.getCriteriaType() === SpreadsheetApp.BooleanCriteria.TEXT_EQUAL_TO
          && condition.getCriteriaValues()[0] === status
          && rule.getRanges().some(existing => existing.getColumn() === 6 && existing.getRow() === 2 && existing.getNumColumns() === 1)
      })
      if (!exists) rules.push(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(status).setBackground(color).setRanges([range]).build())
    }
    responses.setConditionalFormatRules(rules)
  })
}

function columnLabel(index) {
  let letters = ''
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    letters = String.fromCharCode(65 + ((n - 1) % 26)) + letters
  }
  return letters
}

function rawWrites(spreadsheetId, data) {
  for (let index = 0; index < data.length; index += 100) {
    // RAW keeps submitted contact and dietary text from becoming formulas.
    Sheets.Spreadsheets.Values.batchUpdate({
      valueInputOption: 'RAW', data: data.slice(index, index + 100),
    }, spreadsheetId)
  }
}

function ensureSubmittedNameColumn(sheet) {
  const lastColumn = sheet.getLastColumn()
  const extraColumns = lastColumn - RESPONSE_HEADERS.length
  if (extraColumns > 0) {
    const [headers] = sheet.getRange(1, RESPONSE_HEADERS.length + 1, 1, extraColumns).getValues()
    const offset = headers.indexOf(SUBMITTED_NAME_HEADER)
    if (offset !== -1) return RESPONSE_HEADERS.length + 1 + offset
  }
  const column = lastColumn + 1
  if (column > sheet.getMaxColumns()) sheet.insertColumnsAfter(lastColumn, 1)
  sheet.getRange(1, column).setValue(SUBMITTED_NAME_HEADER)
  return column
}

function planInvitations(values, newId) {
  const columns = inviteColumns(values[0])
  const guestIds = new Set()
  const groups = new Map()
  const rows = []
  const patches = []
  const read = (cells, name) => cleanCell(cells[columns[name]])

  values.slice(1).forEach((cells, index) => {
    if (![...INVITATION_HEADERS, 'Last Name', ...ID_HEADERS].some(name => read(cells, name))) return
    const number = index + 2
    const guestId = normalized(read(cells, 'Sync Guest ID'))
    const householdId = normalized(read(cells, 'Sync Household ID'))
    const groupLabel = read(cells, 'Household / Group')
    const groupKey = normalized(groupLabel)
    if ((guestId && (!UUID_PATTERN.test(guestId) || guestIds.has(guestId)))
      || (householdId && !UUID_PATTERN.test(householdId))) {
      throw new Error('invalid_or_duplicate_ids_at_row_' + number)
    }
    if (guestId) guestIds.add(guestId)
    if (groupKey && householdId) {
      if (groups.has(groupKey) && groups.get(groupKey) !== householdId) {
        throw new Error('conflicting_household_ids_at_row_' + number)
      }
      groups.set(groupKey, householdId)
    }
    rows.push({ cells, number, guestId, householdId, groupLabel, groupKey })
  })
  if (rows.length > 2000) throw new Error('tracker_exceeds_2000_rows')

  const invitations = rows.map(({ cells, number, guestId, householdId, groupLabel, groupKey }) => {
    const id = guestId || newId()
    const household = householdId || (groupKey && groups.get(groupKey)) || newId()
    if (groupKey) groups.set(groupKey, household)
    if (!guestId) patches.push({ range: "'Guest List'!" + columnLabel(columns['Sync Guest ID']) + number, values: [[id]] })
    if (!householdId) patches.push({ range: "'Guest List'!" + columnLabel(columns['Sync Household ID']) + number, values: [[household]] })
    const first = read(cells, 'First Name')
    const last = read(cells, 'Last Name')
    const count = read(cells, 'Invited Count')
    const plus = normalized(read(cells, 'Plus One?'))
    const type = normalized(read(cells, 'Sync Person Type'))
    const status = normalized(read(cells, 'Invitation Status'))
    const rawCategory = read(cells, 'Category')
    const category = ['Church', 'Friends', 'Family'].find(name => normalized(name) === normalized(rawCategory)) || rawCategory
    return {
      id, household_id: household, group_label: groupLabel,
      household_name: groupLabel || [first, last].filter(Boolean).join(' '),
      first_name: first, last_name: last,
      category, subcategory: read(cells, 'Subcategory'),
      invited_count: /^\d+$/.test(count) && Number(count) <= 2147483647 ? Number(count) : null,
      plus_one: plus === 'yes' ? true : plus === 'no' ? false : null,
      invitation_status: !status || status === 'not sent' ? 'pending' : status === 'canceled' ? 'cancelled' : status,
      person_type: !['', 'yes', 'no'].includes(plus) ? ''
        : type === 'count only' ? 'count_only' : type,
    }
  })
  return { invitations, patches }
}

function requestSync(settings, fn, payload) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let response
    try {
      response = UrlFetchApp.fetch(settings.url + '/functions/v1/' + fn, {
        method: 'post', contentType: 'application/json', muteHttpExceptions: true,
        headers: {'x-sheets-sync-token': settings.token},
        payload: JSON.stringify({ spreadsheet_id: settings.spreadsheetId, ...payload }),
        followRedirects: false,
      })
    } catch {
      if (attempt === 2) throw new Error(fn + '_network_error')
    }
    if (response) {
      const status = response.getResponseCode()
      if (status === 200) return JSON.parse(response.getContentText())
      if (status === 409) throw new Error('existing_invitations_need_handoff')
      if (status !== 429 && status < 500) throw new Error(fn + '_http_' + status)
      if (attempt === 2) throw new Error(fn + '_http_' + status)
    }
    Utilities.sleep(1000 * (2 ** attempt))
  }
}

function responseRows(response) {
  const accepted = response.adults.filter(adult => adult.attendance === 'accepted').length
  const status = response.review_status === 'needs_review' ? 'Needs Review'
    : response.adults.length === 0 ? 'Pending'
      : accepted === 0 && response.attending_children === 0 ? 'Declined'
        : accepted === response.adults.length && response.attending_children === response.invited_children
          ? 'Accepted' : 'Partially Accepted'
  const approved = response.review_status === 'approved' ? response.approved_adults + response.approved_children : ''
  const detail = [response.review_status, response.matching_status, response.updated_at]
  return [
    [response.id, response.id, response.household_id || '', '', 'Household', status, accepted,
      response.attending_children, approved, response.children_dietary || '', response.contact || '', ...detail, ''],
    ...response.adults.map(adult => [
      adult.id, response.id, response.household_id || '', adult.guest_id || '', 'Adult',
      adult.attendance === 'accepted' ? 'Accepted' : 'Declined', '', '', '',
      adult.dietary || '', '', ...detail, adult.submitted_name ?? '',
    ]),
  ]
}

function writeResponses(settings, sheet, rows) {
  const nameColumn = ensureSubmittedNameColumn(sheet)
  const nameColumnLabel = columnLabel(nameColumn - 1)
  const existing = sheet.getDataRange().getValues()
  const byId = new Map()
  existing.slice(1).forEach((values, index) => {
    const ownedValues = [...values.slice(0, RESPONSE_HEADERS.length), values[nameColumn - 1] ?? '']
    const id = ownedValues[0]
    if (!id && !ownedValues.slice(1).some(value => value !== '')) return
    if (!UUID_PATTERN.test(String(id)) || byId.has(id)) throw new Error('invalid_or_duplicate_response_key')
    byId.set(id, { number: index + 2, values: ownedValues })
  })
  let next = existing.length + 1
  const data = rows.flatMap(values => {
    const current = byId.get(values[0])
    if (current && JSON.stringify(current.values) === JSON.stringify(values)) return []
    const number = current ? current.number : next++
    return [
      { range: "'RSVP Responses'!A" + number + ':N' + number, values: [values.slice(0, RESPONSE_HEADERS.length)] },
      { range: "'RSVP Responses'!" + nameColumnLabel + number, values: [[values[RESPONSE_HEADERS.length]]] },
    ]
  })
  if (next - 1 > sheet.getMaxRows()) sheet.insertRowsAfter(sheet.getMaxRows(), next - 1 - sheet.getMaxRows())
  rawWrites(settings.spreadsheetId, data)
}

function syncTracker() {
  return withSyncLock(() => {
    const settings = syncSettings()
    const book = SpreadsheetApp.openById(settings.spreadsheetId)
    const guests = book.getSheetByName('Guest List')
    if (!guests) throw new Error('missing_guest_list')
    const log = ownedSheet(book, 'Sync Log', LOG_HEADERS)
    let result
    let rows = []
    try {
      const before = guests.getDataRange().getValues()
      const plan = planInvitations(before, () => Utilities.getUuid())
      if (plan.patches.length) {
        if (JSON.stringify(guests.getDataRange().getValues()) !== JSON.stringify(before)) {
          throw new Error('guest_list_changed_during_id_assignment')
        }
        rawWrites(settings.spreadsheetId, plan.patches)
      }
      result = requestSync(settings, 'sheet-guest-import', { rows: plan.invitations })

      const responses = ownedSheet(book, 'RSVP Responses', RESPONSE_HEADERS)
      let cursor = null
      while (true) {
        const page = requestSync(settings, 'sheet-rsvp-export', { after_id: cursor })
        if (!Array.isArray(page) || page.length > 50) throw new Error('invalid_response_page')
        rows.push(...page.flatMap(responseRows))
        if (page.length < 50) break
        const next = page[page.length - 1].id
        if (typeof next !== 'string' || (cursor && next <= cursor)) throw new Error('invalid_response_cursor')
        cursor = next
      }
      writeResponses(settings, responses, rows)
      const details = result.conflicts.map(conflict => [conflict.code, conflict.household_id].filter(Boolean).join(' ')).join('; ')
      log.appendRow([new Date().toISOString(), details ? 'Review' : 'OK', result.households_processed,
        result.missing_rows, result.rsvps_rechecked, rows.length, details.slice(0, 4000)])
    } catch (error) {
      const message = String(error.message || '')
      const safe = /^(?:sheet-(?:guest-import|rsvp-export)_(?:http_\d+|network_error)|existing_invitations_need_handoff|[a-z_]+_at_row_\d+|[a-z_]+|(?:missing_or_duplicate_guest_header|invalid_output_headers): [A-Za-z /?]+)$/.test(message)
        ? message : 'unexpected_sync_error'
      log.appendRow([new Date().toISOString(), 'Error', result?.households_processed ?? '',
        result?.missing_rows ?? '', result?.rsvps_rechecked ?? '', rows.length, safe])
      throw new Error(safe)
    }
  })
}

function installSyncTrigger() {
  return withSyncLock(() => {
    if (!ScriptApp.getProjectTriggers().some(trigger => trigger.getHandlerFunction() === 'syncTracker')) {
      ScriptApp.newTrigger('syncTracker').timeBased().everyMinutes(5).create()
    }
  })
}
