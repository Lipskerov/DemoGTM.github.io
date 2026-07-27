require('dotenv').config();
const { google } = require('googleapis');
const fs = require('fs');

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const TABS = {
  leads:    'Lead Master',
  profiles: 'Person Profiles',
  emails:   'Email Conversations',
  meetings: 'Meetings Pipeline',
  callprep: 'Call Prep & Win-Loss'
};

async function getAuth() {
  const creds = JSON.parse(fs.readFileSync('./credentials.json'));
  const auth = new google.auth.GoogleAuth({
    credentials: creds,
    scopes: ['https://www.googleapis.com/auth/spreadsheets']
  });
  return auth.getClient();
}

async function appendRows(tab, rows) {
  const sheets = google.sheets({ version: 'v4', auth: await getAuth() });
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
  const sheets = google.sheets({ version: 'v4', auth: await getAuth() });
  await sheets.spreadsheets.values.update({
    spreadsheetId: SPREADSHEET_ID,
    range: `${TABS[tab]}!${cellRef}`,
    valueInputOption: 'USER_ENTERED',
    requestBody: { values: [[value]] }
  });
}

async function readRows(tab) {
  const sheets = google.sheets({ version: 'v4', auth: await getAuth() });
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId: SPREADSHEET_ID,
    range: TABS[tab]
  });
  return res.data.values || [];
}

module.exports = { appendRows, updateCell, readRows, TABS };