require('dotenv').config();
const fs = require('fs');
const path = require('path');

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const TABS = {
  leads:    'Lead Master',
  profiles: 'Person Profiles',
  emails:   'Email Conversations',
  meetings: 'Meetings Pipeline',
  callprep: 'Call Prep & Win-Loss'
};

// Set SHEETS_BACKEND=local to run the whole pipeline offline against a JSON
// file instead of Google Sheets — no credentials, no API calls. This is how
// examples/ was generated; see examples/README.md.
const LOCAL = process.env.SHEETS_BACKEND === 'local';
const LOCAL_STORE = process.env.LOCAL_STORE || path.join(__dirname, '.local-sheets.json');

// ── Local backend ────────────────────────────────────────────────────────────

function loadStore() {
  if (!fs.existsSync(LOCAL_STORE)) return {};
  return JSON.parse(fs.readFileSync(LOCAL_STORE, 'utf8'));
}

function saveStore(store) {
  fs.writeFileSync(LOCAL_STORE, JSON.stringify(store, null, 2));
}

/** 'C5' → { col: 2, row: 4 }, both zero-based. */
function parseCellRef(ref) {
  const m = /^([A-Z]+)(\d+)$/.exec(ref.replace(/\$/g, '').toUpperCase());
  if (!m) throw new Error(`Unsupported cell reference: ${ref}`);
  let col = 0;
  for (const ch of m[1]) col = col * 26 + (ch.charCodeAt(0) - 64);
  return { col: col - 1, row: parseInt(m[2], 10) - 1 };
}

// ── Google Sheets backend ────────────────────────────────────────────────────

async function sheetsClient() {
  const { google } = require('googleapis');
  const creds = JSON.parse(fs.readFileSync('./credentials.json'));
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
  return google.sheets({ version: 'v4', auth: await auth.getClient() });
}

// ── Public API ───────────────────────────────────────────────────────────────

async function appendRows(tab, rows) {
  if (LOCAL) {
    const store = loadStore();
    store[tab] = (store[tab] || []).concat(rows);
    saveStore(store);
    console.log(`✅ ${rows.length} rows → "${TABS[tab]}" (local)`);
    return;
  }
  const sheets = await sheetsClient();
  await sheets.spreadsheets.values.append({
    spreadsheetId: SPREADSHEET_ID,
    range: `${TABS[tab]}!A:A`,
    valueInputOption: 'USER_ENTERED',
    insertDataOption: 'INSERT_ROWS',
    requestBody: { values: rows }
  });
  console.log(`✅ ${rows.length} rows → "${TABS[tab]}"`);
}

async function updateCell(tab, cellRef, value) {
  if (LOCAL) {
    const store = loadStore();
    const grid = store[tab] || (store[tab] = []);
    const { col, row } = parseCellRef(cellRef);
    while (grid.length <= row) grid.push([]);
    while (grid[row].length <= col) grid[row].push('');
    grid[row][col] = value;
    saveStore(store);
    return;
  }
  const sheets = await sheetsClient();
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${TABS[tab]}!${cellRef}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[value]] }
  });
}

async function readRows(tab) {
  if (LOCAL) return loadStore()[tab] || [];
  const sheets = await sheetsClient();
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: TABS[tab]
  });
  return res.data.values || [];
}

module.exports = { appendRows, updateCell, readRows, TABS };
