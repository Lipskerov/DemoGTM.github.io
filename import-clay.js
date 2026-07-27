// import-clay.js
// Usage: node import-clay.js /path/to/your_clay_export.xlsx

require('dotenv').config();
const XLSX   = require('xlsx');
const sheets = require('./sheets.js');

// ── Column mapping: Clay column name → pipeline field ──────
// Add or edit mappings to match your Clay table's column names
const MAP = {
  'First Name':          'first_name',
  'Last Name':           'last_name',
  'Full Name':           'full_name',
  'Name':                'full_name',
  'Job Title':           'title',
  'Title':               'title',
  'Company Name':        'company',
  'Company':             'company',
  'Company Domain':      'company_domain',
  'Company Website':     'company_domain',
  'Domain':              'company_domain',
  'Work Email':          'email',
  'Email':               'email',
  'Email Confidence':    'email_confidence',
  'LinkedIn':            'linkedin_url',
  'LinkedIn URL':        'linkedin_url',
  'LinkedIn Profile URL':'linkedin_url',
  'Person Linkedin Url': 'linkedin_url',
  'Location':            'location',
  'City':                'location',
  'Country':             'location',
  'Company Size':        'company_size',
  'Employee Count':      'company_size',
  'Industry':            'vertical',
  'Seniority':           'seniority',
};

// ICP scoring — matches Northwind Bio's 3 ICPs
function scoreICP(row) {
  const title   = (row.title   || '').toLowerCase();
  const vert    = (row.vertical || '').toLowerCase();
  const company = (row.company  || '').toLowerCase();

  const icp1kw = ['r&d','research','cto','science','scientist'];
  const icp2kw = ['manufactur','process','operations','cdmo','vp'];
  const icp3kw = ['founder','ceo','bioprocess','ferment','cultivat'];
  const bioV   = ['bioprocess','biopharma','fermentation','cultivat','cdmo','alt protein','biofuel'];

  let score = 30;
  let tag   = 'unqualified';

  if (bioV.some(k => vert.includes(k) || company.includes(k))) score += 20;
  if (icp1kw.some(k => title.includes(k))) { score += 30; tag = 'icp1'; }
  else if (icp2kw.some(k => title.includes(k))) { score += 30; tag = 'icp2'; }
  else if (icp3kw.some(k => title.includes(k))) { score += 30; tag = 'icp3'; }

  return { icp_tag: tag, icp_score: Math.min(score, 100) };
}

async function importClay(filePath) {
  const wb   = XLSX.readFile(filePath);
  const ws   = wb.Sheets[wb.SheetNames[0]];
  const data = XLSX.utils.sheet_to_json(ws);
  const now  = new Date().toISOString().slice(0,10);

  console.log(`📊 Parsing ${data.length} rows from Clay...`);
  console.log(`   Columns found: ${Object.keys(data[0]).join(', ')}\n`);

  const rows = data.map((raw, i) => {
    // Map Clay columns → pipeline fields
    const r = {};
    Object.entries(raw).forEach(([col, val]) => {
      const mapped = MAP[col];
      if (mapped) r[mapped] = String(val ?? '').trim();
    });

    // Build full_name if missing
    if (!r.full_name && r.first_name)
      r.full_name = [r.first_name, r.last_name].filter(Boolean).join(' ');

    const { icp_tag, icp_score } = scoreICP(r);

    return [
      `L${String(i+1).padStart(3,'0')}`,  // lead_id: L001, L002…
      r.full_name        || '',
      r.first_name       || '',
      r.last_name        || '',
      r.title            || '',
      r.company          || '',
      r.company_domain   || '',
      r.email            || '',
      r.email_confidence || '',
      r.linkedin_url     || '',
      icp_tag,
      icp_score,
      r.vertical         || '',
      r.company_size     || '',
      r.location         || '',
      '',                   // signal_yn — filled by Phase 2
      '',                   // signal_detail
      'new',               // status
      'clay',              // source
      now                  // imported_at
    ];
  });

  await sheets.appendRows('leads', rows);
  console.log(`\n✅ Done — ${rows.length} leads written to "Lead Master" tab`);
  console.log(`   ICP breakdown:`);
  ['icp1','icp2','icp3','unqualified'].forEach(t => {
    const n = rows.filter(r => r[10] === t).length;
    if (n) console.log(`   · ${t}: ${n}`);
  });
}

importClay(process.argv[2]).catch(console.error);