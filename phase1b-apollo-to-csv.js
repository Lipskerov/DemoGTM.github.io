// phase1b-apollo-to-csv.js — Northwind Bio GTM Phase 1b: Apollo → leads.csv
//
// Queries Apollo.io for leads matching icp-config.json ICPs,
// scores each lead against all 3 ICPs, and exports to leads.csv.
//
// Usage:
//   node phase1b-apollo-to-csv.js                  (500 leads)
//   node phase1b-apollo-to-csv.js --leads 20       (20 leads — for testing)
//   node phase1b-apollo-to-csv.js --out output.csv (custom output file)
//
// Output columns: name, title, company, email, linkedin_url, icp_tag, icp_score, signal_detected
// Requires: APOLLO_API_KEY in .env

require('dotenv').config();
const https = require('https');
const fs    = require('fs');
const path  = require('path');
const icp   = require('./icp-config.json');

// ── CLI args ──────────────────────────────────────────────────────────────────
const args          = process.argv.slice(2);
const targetArg     = args.find(a => a.startsWith('--leads'));
const outArg        = args.find(a => a.startsWith('--out'));
const MOCK_MODE     = args.includes('--mock');
const TARGET_LEADS  = targetArg ? parseInt(targetArg.split('=')[1] ?? args[args.indexOf(targetArg) + 1], 10) : 500;
const OUT_FILE      = outArg ? path.resolve(outArg.split('=')[1] ?? args[args.indexOf(outArg) + 1]) : path.join(__dirname, 'leads.csv');

// ── Config ────────────────────────────────────────────────────────────────────
const APOLLO_API_KEY = process.env.APOLLO_API_KEY;
const PER_PAGE       = 25;
const RATE_LIMIT_MS  = 650; // ~92 req/min — stays under Apollo free-tier limit

// ── Apollo request ────────────────────────────────────────────────────────────
function apolloPost(apiPath, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = https.request(
      {
        hostname: 'api.apollo.io',
        path:     apiPath,
        method:   'POST',
        headers: {
          'Content-Type':   'application/json',
          'Cache-Control':  'no-cache',
          'X-Api-Key':      APOLLO_API_KEY,
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', c => (raw += c));
        res.on('end', () => {
          if (res.statusCode === 429) return reject(new Error('RATE_LIMIT'));
          if (res.statusCode >= 400)  return reject(new Error(`Apollo ${res.statusCode}: ${raw}`));
          try   { resolve(JSON.parse(raw)); }
          catch { reject(new Error('JSON parse error: ' + raw.slice(0, 200))); }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

function apolloSearch(titles, page) {
  return apolloPost('/v1/people/search', {
    page,
    per_page: PER_PAGE,
    person_titles: titles,
    person_seniorities: ['director', 'vp', 'c_suite', 'founder', 'senior', 'manager'],
    q_organization_keyword_tags: [
      'bioprocess', 'bioreactor', 'cell culture', 'fermentation',
      'cultivated meat', 'precision fermentation', 'biopharma', 'CDMO',
      'mAb', 'biofuels', 'bioplastics', 'sustainable ingredients',
      'biotech', 'life sciences', 'synthetic biology',
    ],
    contact_email_status: ['verified', 'likely_to_engage'],
  });
}

// ── ICP scoring ───────────────────────────────────────────────────────────────
// Scores a person+org against one ICP definition from icp-config.json.
// Uses only the fields that exist in the config: roles, pain_points.
function scoreAgainstICP(person, org, icpDef) {
  let score = 30; // base score — everyone in the search has some relevance

  const title   = (person.title || '').toLowerCase();
  const industry = (org.industry || '').toLowerCase();
  const desc    = (org.short_description || '').toLowerCase();
  const keywords = (org.keywords || []).join(' ').toLowerCase();
  const content  = `${title} ${industry} ${desc} ${keywords}`;

  // Role match: primary signal (+40)
  const roleHit = icpDef.roles.some(r => title.includes(r.toLowerCase()));
  if (roleHit) score += 40;

  // Pain-point keyword match (+20 for 2+, +8 for 1)
  const painTerms = icpDef.pain_points.flatMap(p => p.toLowerCase().split(/[\s-]+/));
  const painHits  = painTerms.filter(t => t.length > 3 && content.includes(t)).length;
  if      (painHits >= 2) score += 20;
  else if (painHits === 1) score += 8;

  // Bioprocess vertical match (+10)
  const bioTerms = [
    'bioprocess', 'biopharma', 'fermentation', 'cultivat', 'cdmo',
    'alt protein', 'biofuel', 'cell culture', 'bioreactor', 'synthetic biology',
  ];
  if (bioTerms.some(k => content.includes(k))) score += 10;

  return Math.min(score, 100);
}

function pickBestICP(person, org) {
  let best = { icp_tag: null, icp_score: 0 };
  for (const icpDef of icp.icps) {
    const score = scoreAgainstICP(person, org, icpDef);
    if (score > best.icp_score) best = { icp_tag: icpDef.id, icp_score: score };
  }
  return best;
}

// Minimum score to qualify — requires at least a role match (30 + 40 = 70)
const SCORE_THRESHOLD = 70;

// ── Signal detection ──────────────────────────────────────────────────────────
function detectSignal(org) {
  // 1. Recent funding (< 6 months)
  if (org.latest_funding_date) {
    const ageDays = (Date.now() - new Date(org.latest_funding_date)) / 86400000;
    if (ageDays < 180) {
      const stage = org.latest_funding_stage || 'funding';
      const amt   = org.latest_funding_amount
        ? ` $${(org.latest_funding_amount / 1e6).toFixed(1)}M`
        : '';
      return `${stage}${amt} (${org.latest_funding_date})`;
    }
  }

  // 2. Actively hiring
  if ((org.job_listings_count || 0) > 4) {
    return `actively_hiring: ${org.job_listings_count} open roles`;
  }

  // 3. Keyword signal in description
  const signalTerms = ['scale-up', 'cGMP', 'FDA', 'clinical trial', 'IPO', 'manufacturing'];
  const desc = org.short_description || '';
  const hit  = signalTerms.find(t => desc.toLowerCase().includes(t.toLowerCase()));
  if (hit) return `keyword: ${hit}`;

  return '';
}

// ── CSV helpers ───────────────────────────────────────────────────────────────
function csvEscape(val) {
  const s = String(val ?? '').replace(/"/g, '""');
  return /[",\n\r]/.test(s) ? `"${s}"` : s;
}

function csvRow(fields) {
  return fields.map(csvEscape).join(',');
}

// ── Mock data generator (for testing without Apollo API access) ───────────────
const MOCK_POOL = [
  { first: 'Sarah', last: 'Chen',      title: 'Head of R&D',          company: 'CellarBio',       domain: 'cellarbio.example',     email: 's.chen@cellarbio.example',     li: 'linkedin.example/in/schen',    signal: 'Series A $8M (2024-10-15)' },
  { first: 'Markus', last: 'Hoffmann', title: 'VP Manufacturing',      company: 'BioScale GmbH',   domain: 'bioscale.example',       email: 'm.hoffmann@bioscale.example',   li: 'linkedin.example/in/mhoffmann',signal: 'actively_hiring: 7 open roles' },
  { first: 'Priya', last: 'Nair',      title: 'Founder',               company: 'MycoPure',        domain: 'mycopure.example',       email: 'priya@mycopure.example',        li: 'linkedin.example/in/pnair',    signal: 'Seed $3.2M (2025-01-20)' },
  { first: 'James', last: 'O\'Brien',  title: 'CTO',                   company: 'CultivX',         domain: 'cultivx.example',       email: 'james@cultivx.example',        li: 'linkedin.example/in/jobrien',  signal: 'keyword: cGMP' },
  { first: 'Yuki', last: 'Tanaka',     title: 'Director Process Dev',  company: 'FermentaTech',    domain: 'fermentatech.example',   email: 'y.tanaka@fermentatech.example', li: 'linkedin.example/in/ytanaka',  signal: '' },
  { first: 'Elena', last: 'Rossi',     title: 'VP Research',           company: 'NovaBioproc',     domain: 'novabioproc.example',    email: 'e.rossi@novabioproc.example',   li: 'linkedin.example/in/erossi',   signal: 'Series B $22M (2024-09-01)' },
  { first: 'David', last: 'Okafor',    title: 'CEO',                   company: 'AltProtein Labs',  domain: 'altproteinlabs.example',email: 'd.okafor@altproteinlabs.example',li:'linkedin.example/in/dokafor',  signal: 'actively_hiring: 12 open roles' },
  { first: 'Katrin', last: 'Müller',   title: 'Head of Bioprocess',    company: 'BioLeap',         domain: 'bioleap.example',        email: 'k.muller@bioleap.example',      li: 'linkedin.example/in/kmuller',  signal: '' },
  { first: 'Rajan', last: 'Mehta',     title: 'VP Manufacturing',      company: 'PharmaScale',     domain: 'pharmascale.example',    email: 'r.mehta@pharmascale.example',   li: 'linkedin.example/in/rmehta',   signal: 'keyword: FDA' },
  { first: 'Clara', last: 'Dumont',    title: 'Founder',               company: 'FutureFerment',   domain: 'futureferment.example',  email: 'c.dumont@futureferment.example',li: 'linkedin.example/in/cdumont',  signal: 'Seed $1.8M (2025-01-05)' },
  { first: 'Wei', last: 'Zhang',       title: 'Head of R&D',          company: 'SynBio SG',       domain: 'synbiosg.example',      email: 'w.zhang@synbiosg.example',     li: 'linkedin.example/in/wzhang',   signal: '' },
  { first: 'Tom', last: 'Bakker',      title: 'Director Process Dev',  company: 'HollandCDMO',     domain: 'hollandcdmo.example',    email: 't.bakker@hollandcdmo.example',  li: 'linkedin.example/in/tbakker',  signal: 'actively_hiring: 6 open roles' },
  { first: 'Aisha', last: 'Al-Rashid', title: 'CTO',                   company: 'BioNova MENA',    domain: 'bionova.example',        email: 'a.rashid@bionova.example',      li: 'linkedin.example/in/arashid',  signal: 'Series A $11M (2024-11-30)' },
  { first: 'Lucas', last: 'Ferreira',  title: 'CEO',                   company: 'AquaCultiv',      domain: 'aquacultiv.example',     email: 'l.ferreira@aquacultiv.example', li: 'linkedin.example/in/lferreira',signal: '' },
  { first: 'Sophie', last: 'Larsson',  title: 'VP Research',           company: 'NordBiotech',     domain: 'nordbiotech.example',    email: 's.larsson@nordbiotech.example', li: 'linkedin.example/in/slarsson',  signal: 'keyword: scale-up' },
  { first: 'Hiroshi', last: 'Ito',     title: 'Head of Bioprocess',    company: 'OsakaBio',        domain: 'osakabio.example',       email: 'h.ito@osakabio.example',        li: 'linkedin.example/in/hito',     signal: '' },
  { first: 'Natalia', last: 'Kowalski',title: 'Head of R&D',          company: 'ProteinPL',       domain: 'proteinpl.example',      email: 'n.kowalski@proteinpl.example',  li: 'linkedin.example/in/nkowalski',signal: 'Seed $2.5M (2024-12-10)' },
  { first: 'Ben', last: 'Kruger',      title: 'VP Manufacturing',      company: 'CapeCDMO',        domain: 'capecdmo.example',       email: 'b.kruger@capecdmo.example',     li: 'linkedin.example/in/bkruger',  signal: 'keyword: cGMP' },
  { first: 'Mei', last: 'Lin',         title: 'Founder',               company: 'GreenCell',       domain: 'greencell.example',      email: 'm.lin@greencell.example',       li: 'linkedin.example/in/mlin',     signal: 'Series A $15M (2024-08-22)' },
  { first: 'Andrei', last: 'Popescu',  title: 'Director Process Dev',  company: 'EuroBioprocess',  domain: 'eurobioprocess.example', email: 'a.popescu@eurobioprocess.example',li:'linkedin.example/in/apopescu', signal: '' },
];

const ICP_MOCK_MAP = {
  'Head of R&D':           { tag: 'icp1', score: 90 },
  'CTO':                   { tag: 'icp1', score: 80 },
  'VP Research':           { tag: 'icp1', score: 85 },
  'VP Manufacturing':      { tag: 'icp2', score: 90 },
  'Director Process Dev':  { tag: 'icp2', score: 85 },
  'Founder':               { tag: 'icp3', score: 90 },
  'CEO':                   { tag: 'icp3', score: 80 },
  'Head of Bioprocess':    { tag: 'icp3', score: 85 },
};

function generateMockLeads(n) {
  const leads = [];
  for (let i = 0; i < n; i++) {
    const src  = MOCK_POOL[i % MOCK_POOL.length];
    const suffix = i >= MOCK_POOL.length ? ` ${Math.floor(i / MOCK_POOL.length) + 1}` : '';
    const { tag, score } = ICP_MOCK_MAP[src.title] || { tag: 'icp1', score: 70 };
    leads.push({
      name:            `${src.first} ${src.last}${suffix}`,
      title:           src.title,
      company:         src.company + suffix,
      email:           src.email,
      linkedin_url:    src.li,
      icp_tag:         tag,
      icp_score:       score,
      signal_detected: src.signal,
    });
  }
  return leads;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  if (!MOCK_MODE && !APOLLO_API_KEY) {
    console.error('❌  APOLLO_API_KEY missing from .env');
    process.exit(1);
  }

  const allRoles = [...new Set(icp.icps.flatMap(i => i.roles))];
  const leads    = [];
  const seenIds  = new Set();
  let page       = 1;
  let emptyPages = 0;

  console.log(`\n🚀 Northwind Bio GTM — Phase 1b: Apollo → CSV${MOCK_MODE ? ' [MOCK MODE]' : ''}`);
  console.log(`   ICPs   : ${icp.icps.map(i => `${i.id} (${i.name})`).join(', ')}`);
  console.log(`   Roles  : ${allRoles.join(', ')}`);
  console.log(`   Target : ${TARGET_LEADS} leads`);
  console.log(`   Output : ${OUT_FILE}\n`);

  // ── Mock mode: generate synthetic leads for testing ───────────────────────
  if (MOCK_MODE) {
    console.log(`   ⚠️  Mock mode — generating synthetic data (no API calls)`);
    leads.push(...generateMockLeads(TARGET_LEADS));
    console.log(`   ✅ ${leads.length} mock leads generated\n`);
  }

  while (!MOCK_MODE && leads.length < TARGET_LEADS && emptyPages < 3) {
    let data;
    try {
      data = await apolloSearch(allRoles, page);
    } catch (err) {
      if (err.message === 'RATE_LIMIT') {
        console.warn(`  ⏳ Rate limited — waiting 5s...`);
        await new Promise(r => setTimeout(r, 5000));
        continue;
      }
      console.error(`  ❌ Page ${page} failed:`, err.message);
      break;
    }

    const people = data.people || [];
    if (!people.length) { emptyPages++; page++; continue; }
    emptyPages = 0;

    let pageQualified = 0;
    for (const person of people) {
      if (leads.length >= TARGET_LEADS) break;

      const uid = person.id || person.linkedin_url;
      if (!uid || seenIds.has(uid)) continue;
      seenIds.add(uid);

      const org = person.organization || {};
      const { icp_tag, icp_score } = pickBestICP(person, org);
      if (!icp_tag || icp_score < SCORE_THRESHOLD) continue;

      leads.push({
        name:            `${person.first_name || ''} ${person.last_name || ''}`.trim(),
        title:           person.title || '',
        company:         org.name || '',
        email:           person.email || '',
        linkedin_url:    person.linkedin_url || '',
        icp_tag,
        icp_score,
        signal_detected: detectSignal(org),
      });
      pageQualified++;
    }

    console.log(
      `  Page ${String(page).padStart(2)} → ${people.length} fetched, ` +
      `${pageQualified} qualified | total: ${leads.length}/${TARGET_LEADS}`
    );

    page++;
    await new Promise(r => setTimeout(r, RATE_LIMIT_MS));
  }

  if (!leads.length) {
    console.error('\n❌ No leads generated.');
    if (!MOCK_MODE) {
      console.error('   Apollo search requires a paid plan (Basic or above).');
      console.error('   → Upgrade at https://app.apollo.io/ and retry');
      console.error('   → Or run with --mock to test the CSV pipeline without API access');
    }
    process.exit(1);
  }

  // Write CSV
  const HEADER = [
    'name', 'title', 'company', 'email',
    'linkedin_url', 'icp_tag', 'icp_score', 'signal_detected',
  ];
  const lines = [
    csvRow(HEADER),
    ...leads.map(l => csvRow([
      l.name, l.title, l.company, l.email,
      l.linkedin_url, l.icp_tag, l.icp_score, l.signal_detected,
    ])),
  ];
  fs.writeFileSync(OUT_FILE, lines.join('\n') + '\n', 'utf8');

  // Summary
  const byICP    = {};
  const withSig  = leads.filter(l => l.signal_detected).length;
  leads.forEach(l => { byICP[l.icp_tag] = (byICP[l.icp_tag] || 0) + 1; });
  const avgScore = (leads.reduce((s, l) => s + l.icp_score, 0) / leads.length).toFixed(1);

  console.log(`\n✅ ${leads.length} leads written to ${path.basename(OUT_FILE)}`);
  console.log(`\n📈 Summary`);
  console.log(`   ICP breakdown:`);
  Object.entries(byICP).forEach(([tag, n]) => {
    const def = icp.icps.find(i => i.id === tag);
    console.log(`     ${tag} (${def?.name}): ${n}`);
  });
  console.log(`   Avg ICP score    : ${avgScore}`);
  console.log(`   With buy signals : ${withSig}`);
  console.log(`   File             : ${OUT_FILE}`);
}

main().catch(err => {
  console.error('Fatal:', err);
  process.exit(1);
});
