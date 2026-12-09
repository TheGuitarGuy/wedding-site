// Saves RSVPs from the wedding site as rows in this Google Sheet.
//
// Setup (once):
//   1. Open the RSVP spreadsheet → Extensions → Apps Script.
//   2. Replace the editor's contents with this file and click Save.
//   3. Deploy → New deployment → gear icon → Web app.
//        Execute as: Me    Who has access: Anyone
//      Click Deploy and approve the permissions it asks for.
//   4. Copy the Web app URL (ends in /exec) into `rsvp.endpoint` in src/data/content.js.
//
// If you edit this script later, use Deploy → Manage deployments → edit → Version: New version,
// so the same URL keeps working.
//
// The same web app also answers the site's chat bubble: see chat.gs, which goes in this project too.
//
// Columns are matched to your existing header row by name (e.g. "Email", "Phone number",
// "Dietary restrictions", "Kids coming?"), so their order doesn't matter. The header row doesn't
// have to be row 1: the script looks for it near the top, so a title or summary above it is fine.
// Each RSVP goes in the first empty row under the headers. If there's a totals row below
// (its first cell starts with "Total") and the rows above it are full, a row is inserted
// above the totals so their formulas keep counting everything.
// Anything the site sends that has no matching column gets a new column added at the end.

// Leave blank to use the first tab, or put the tab's name here
const SHEET_NAME = 'Website RSVP Import'

// Checked in order; each header goes to the first field that matches it and hasn't been used yet.
// Optional fields are only filled in when the sheet already has a column for them.
const FIELDS = [
  { key: 'submitted', label: 'Submitted', match: (h) => /timestamp|submitted|date/.test(h) },
  { key: 'partySize', optional: true, match: (h) => /party|headcount|number of guests|# of guests/.test(h) },
  { key: 'plusOne', label: 'Plus one', match: (h) => /plus|\+ ?1|partner|spouse/.test(h) },
  { key: 'kidsDietary', label: 'Kids’ dietary restrictions', match: (h) => /kid|child/.test(h) && /diet|allerg|restrict|food/.test(h) },
  { key: 'kids', label: 'Kids’ names', match: (h) => /kid|child/.test(h) && /name/.test(h) },
  { key: 'kidsCount', optional: true, match: (h) => /kid|child/.test(h) && /attend|count|number|how many|#|total/.test(h) },
  { key: 'kidsComing', label: 'Kids coming?', match: (h) => /kid|child/.test(h) },
  { key: 'dietary', label: 'Dietary restrictions', match: (h) => /diet|allerg|restrict|food/.test(h) },
  { key: 'attending', label: 'Attending?', match: (h) => /attend|coming|going|accept|rsvp/.test(h) },
  { key: 'email', label: 'Email', match: (h) => /e-?mail/.test(h) },
  { key: 'phone', label: 'Phone', match: (h) => /phone|cell|mobile|tel/.test(h) },
  { key: 'address', label: 'Address', match: (h) => /address/.test(h) },
  { key: 'name', label: 'Name', match: (h) => /name/.test(h) },
]

// Order of any columns the script has to add (e.g. on a blank sheet)
const NEW_COLUMN_ORDER = ['submitted', 'name', 'plusOne', 'attending', 'dietary', 'kidsComing', 'kids', 'kidsDietary', 'address', 'email', 'phone']

// Opening the web app URL in a browser checks it's connected (and, the first time, asks you to authorize it)
function doGet() {
  return json({ ok: true, sheet: rsvpSheet().getName() })
}

function rsvpSheet() {
  const book = SpreadsheetApp.getActiveSpreadsheet()
  const sheet = SHEET_NAME ? book.getSheetByName(SHEET_NAME) : book.getSheets()[0]
  if (!sheet) throw new Error('No tab named "' + SHEET_NAME + '"')
  return sheet
}

function matchColumns(headers) {
  const column = {}
  headers.forEach((header, i) => {
    const h = String(header).trim().toLowerCase()
    const field = h && FIELDS.find((f) => !(f.key in column) && f.match(h))
    if (field) column[field.key] = i
  })
  return column
}

// The header row is whichever of the top rows matches the most fields
function findHeaderRow(sheet) {
  const lastRow = Math.min(sheet.getLastRow(), 30)
  const lastCol = sheet.getLastColumn()
  if (!lastRow || !lastCol) return 1
  const rows = sheet.getRange(1, 1, lastRow, lastCol).getValues()
  let best = 1
  let bestCount = 1
  rows.forEach((row, i) => {
    const count = Object.keys(matchColumns(row)).length
    if (count > bestCount) {
      best = i + 1
      bestCount = count
    }
  })
  return best
}

function doPost(e) {
  let data
  try {
    data = JSON.parse(e.postData.contents)
  } catch (err) {
    return json({ ok: false, error: 'Bad request' })
  }
  // Questions from the chat bubble (chat.gs) skip the lock below, so a slow answer never holds up an RSVP
  if (data && data.type === 'chat') return chat(data)

  const lock = LockService.getScriptLock()
  lock.waitLock(10000)
  try {
    // Honeypot: the site hides this field from people, so only bots fill it in. Pretend it worked.
    if (data && data.website) return json({ ok: true })
    const problem = invalid(data)
    if (problem) return json({ ok: false, error: problem })
    if (tooMany('rsvps', 10, 60)) return json({ ok: false, error: 'Too many RSVPs right now, please try again in a minute' })
    const sheet = rsvpSheet()

    const headerRow = findHeaderRow(sheet)
    const lastCol = sheet.getLastColumn()
    const headers = lastCol ? sheet.getRange(headerRow, 1, 1, lastCol).getValues()[0].map(String) : []
    const column = matchColumns(headers)

    // Fold answers into a neighboring column when the sheet has no column of their own
    const merged = {}
    if (!('plusOne' in column) && 'name' in column) {
      data.name = [data.name, data.plusOne].filter(Boolean).join(' + ')
      merged.plusOne = true
    }
    if ('kidsCount' in column) {
      // A count column replaces the yes/no; names (and their dietary needs) go with the kids' dietary column
      merged.kidsComing = true
      if (!('kids' in column) && 'kidsDietary' in column) {
        data.kidsDietary = (Array.isArray(data.kidList) ? data.kidList : []).map((k) => (k.dietary ? k.name + ' (' + k.dietary + ')' : k.name)).join(', ')
        merged.kids = true
      }
    }
    if ('kidsDietary' in column && !('dietary' in column)) {
      column.dietary = column.kidsDietary
      delete column.kidsDietary
      data.dietary = [data.dietary, data.kidsDietary && 'Kids: ' + data.kidsDietary].filter(Boolean).join(' · ')
      merged.kidsDietary = true
    }
    if ('kidsComing' in column && !('kids' in column) && !merged.kidsComing) {
      data.kidsComing = [data.kidsComing, data.kids].filter(Boolean).join(': ')
      merged.kids = true
    }
    const fields = FIELDS.filter((f) => !merged[f.key] && (f.key in column || !f.optional))

    fields
      .slice()
      .sort((x, y) => NEW_COLUMN_ORDER.indexOf(x.key) - NEW_COLUMN_ORDER.indexOf(y.key))
      .forEach((f) => {
        if (f.key in column) return
        headers.push(f.label)
        column[f.key] = headers.length - 1
        sheet.getRange(headerRow, headers.length).setValue(f.label)
      })

    const target = nextRow(sheet, headerRow, headers.length, column)
    fields.forEach((f) => {
      const value = f.key === 'submitted' ? new Date() : typeof data[f.key] === 'number' ? data[f.key] : clean(data[f.key])
      sheet.getRange(target, column[f.key] + 1).setValue(value)
    })
    return json({ ok: true })
  } catch (err) {
    // Details go to the script's Executions log, not back to whoever sent the request
    console.error(err)
    return json({ ok: false, error: 'Something went wrong' })
  } finally {
    lock.releaseLock()
  }
}

// The site checks these too, but anyone can post to the web app URL directly
function invalid(data) {
  if (!data || typeof data !== 'object') return 'Bad request'
  if (!String(data.name || '').trim()) return 'Missing name'
  if (data.attending !== 'Yes' && data.attending !== 'No') return 'Missing attending'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.email || '').trim())) return 'Invalid email'
  return null
}

// Counts one more `name` request and says whether there have already been `max` in this window of
// `seconds` (up to 6 hours). Counted across everyone, since the script can't see who's sending.
function tooMany(name, max, seconds) {
  const cache = CacheService.getScriptCache()
  const key = name + '-' + Math.floor(Date.now() / 1000 / seconds)
  const count = Number(cache.get(key) || 0)
  if (count >= max) return true
  cache.put(key, String(count + 1), Math.min(seconds * 2, 21600))
  return false
}

// First row under the headers with no name or timestamp yet, stopping at a totals row
function nextRow(sheet, headerRow, width, column) {
  const lastRow = sheet.getLastRow()
  const keyCols = ['name', 'submitted'].filter((k) => k in column).map((k) => column[k])
  if (lastRow <= headerRow) return headerRow + 1
  const rows = sheet.getRange(headerRow + 1, 1, lastRow - headerRow, width).getValues()
  for (let i = 0; i < rows.length; i++) {
    const r = headerRow + 1 + i
    if (/^\s*total/i.test(String(rows[i][0]))) {
      // Table is full: insert above its last row (inside the totals' ranges), shift that row up
      // into the new one, then reuse the last row for this RSVP
      const last = r - 1
      if (last <= headerRow) {
        sheet.insertRowBefore(r)
        return r
      }
      sheet.insertRowBefore(last)
      sheet.getRange(last + 1, 1, 1, width).copyTo(sheet.getRange(last, 1, 1, width))
      const formulas = sheet.getRange(last + 1, 1, 1, width).getFormulas()[0]
      formulas.forEach((formula, c) => {
        if (!formula) sheet.getRange(last + 1, c + 1).clearContent()
      })
      return last + 1
    }
    if (keyCols.every((c) => rows[i][c] === '')) return r
  }
  return lastRow + 1
}

// Plain text only: a leading = + - @ would make Sheets treat the answer as a formula
// (and keeps phone numbers like +1… from turning into numbers)
function clean(value) {
  const s = value == null ? '' : String(value).slice(0, 2000)
  return /^[=+\-@]/.test(s) ? "'" + s : s
}

function json(body) {
  return ContentService.createTextOutput(JSON.stringify(body)).setMimeType(ContentService.MimeType.JSON)
}
