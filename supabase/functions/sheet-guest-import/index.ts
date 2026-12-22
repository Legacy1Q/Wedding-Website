import { createSheetsHandler } from '../_shared/sheets-sync.ts'

Deno.serve(createSheetsHandler('import', {
  url: Deno.env.get('SUPABASE_URL') ?? '',
  serviceKey: Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
  credential: Deno.env.get('SHEETS_SYNC_TOKEN') ?? '',
  spreadsheetId: Deno.env.get('SHEETS_SPREADSHEET_ID') ?? '',
}))
