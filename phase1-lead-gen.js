// phase1-lead-gen.js — Northwind Bio GTM Phase 1: Lead Generation
// Searches Apollo.io for leads matching icp-config.json ICPs,
// scores each lead, detects buy signals, and writes to Google Sheets.
//
// Usage: node phase1-lead-gen.js
// Requires: APOLLO_API_KEY and SPREADSHEET_ID in .env

require('dotenv').config();
const https = require('https');
const { appendRows } = require('./sheets');
const icp = require('./icp-config.json');

const APOLLO_API_KEY = process.env.APOLLO_API_KEY;
const APOLLO_HOST    = 'api.apollo.io';
const TARGET_LEADS   = 500;
const PER_PAGE       = 25;
const RATE_LIMIT_MS  = 600; // Apollo free tier: ~100 req/min

// ── APOLLO REQUEST ────────────────────────────────────────────────────────────

function apolloPost(path, body) {
  return new Promise((resolve, reject) => {
    const payload = JSON.stringify(body);
    const req = https.request(
      {
        hostname: APOLLO_HOST,
        path,
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache',
          'X-Api-Key':    APOLLO_API_KEY,
          'Content-Length': Buffer.byteLength(payload),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (c) => (raw += c));
        res.on('end', () => {
          if (res.statusCode === 429) return reject(new Error('RATE_LIMIT'));
          if (res.statusCode >= 400) return reject(new Error(`Apollo ${res.statusCode}: ${raw}`));
          try { resolve(JSON.parse(raw)); }
          catch (e) { reject(new Error('JSON parse error: ' + raw.slice(0, 200))); }
        });
      }
    );
    req.on('error', reject);
    req.write(payload);
    req.end();
  });
}

async function apolloSearchPage(titles, page) {
  return apolloPost('/v1/mixed_people/search', {
    page,
    per_page: PER_PAGE,
    person_titles: titles,
    person_seniorities: ['director', 'vp', 'c_suite', 'founder', 'senior', 'manager'],
    organization_keyword_tags: [
      'bioprocess', 'bioreactor', 'cell culture', 'fermentation',
      'cultivated meat', 'precision fermentation', 'biopharma', 'CDMO',
      'mAb', 'biofuels', 'bioplastics', 'sustainable ingredients',
      'biotech', 'life sciences', 'synthetic biology',
    ],
    contact_email_status_v2: ['verified', 'likely to engage'],
  });
}

// ── ICP SCORING ───────────────────────────────────────────────────────────────

const FUNDING_STAGE_MAP = {
  'Pre-seed–Series A': ['pre_seed', 'seed', 'series_a'],
  'Seed–Series C':     ['seed', 'series_a', 'series_b', 'series_c'],
  'Enterprise':        ['series_c', 'series_d', 'series_e', 'private_equity', 'public'],
};

function scoreLeadAgainstICP(person, org, icpDef) {
  let score = 0;
  const title   = (person.title || '').toLowerCase();
  const industry = (org.industry || '').toLowerCase();
  const desc    = (org.short_description || '').toLowerCase();
  const keywords = ((org.keywords || []).join(' ')).toLowerCase();
  const content  = `${industry} ${desc} ${keywords}`;

  // Role match: the single biggest signal (+40)
  const roleHit = icpDef.roles.some((r) => title.includes(r.toLowerCase()));
  if (roleHit) score += 40;

  // Vertical match (+25)
  const vertHit = icpDef.verticals.some((v) => content.includes(v.toLowerCase()));
  if (vertHit) score += 25;

  // Company headcount in range (+15 full, +5 within 2×)
  const [minHC, maxHC] = icpDef.company_size.split('-').map(Number);
  const hc = org.estimated_num_employees || 0;
  if (hc && hc >= minHC && hc <= maxHC) score += 15;
  else if (hc && (hc >= minHC / 2) && (hc <= maxHC * 2)) score += 5;

  // Pain-point keyword match (+10)
  const painTerms = icpDef.pain_points.flatMap((p) => p.toLowerCase().split(/[\s-]+/));
  const painHits  = painTerms.filter((t) => t.length > 3 && content.includes(t)).length;
  if (painHits >= 2) score += 10;
  else if (painHits === 1) score += 4;

  // Funding stage match (+10)
  const allowedStages = FUNDING_STAGE_MAP[icpDef.stage] || [];
  const fundStage = (org.latest_funding_stage || '').toLowerCase().replace(/\s+/g, '_');
  if (allowedStages.some((s) => fundStage.includes(s))) score += 10;

  return score;
}

function pickBestICP(person, org) {
  let best = { icp_tag: null, icp_score: 0 };
  for (const icpDef of icp.icps) {
    const score = scoreLeadAgainstICP(person, org, icpDef);
    if (score > best.icp_score) best = { icp_tag: icpDef.id, icp_score: score };
  }
  return best;
}

function meetsThreshold(icp_tag, icp_score) {
  const def = icp.icps.find((i) => i.id === icp_tag);
  return def ? icp_score >= def.score_threshold : false;
}

// ── SIGNAL DETECTION ──────────────────────────────────────────────────────────

function detectSignal(org) {
  const now = Date.now();

  // Recent funding (< 6 months)
  if (org.latest_funding_date) {
    const ageDays = (now - new Date(org.latest_funding_date)) / 86400000;
    if (ageDays < 180) {
      const amt = org.latest_funding_amount
        ? ` — $${(org.latest_funding_amount / 1e6).toFixed(1)}M`
        : '';
      return {
        signal_yn: 'Y',
        signal_type: 'recent_funding',
        signal_detail: `${org.latest_funding_stage || 'funding'}${amt} (${org.latest_funding_date})`,
      };
    }
  }

  // Active hiring (> 4 open roles suggests growth)
  if ((org.job_listings_count || 0) > 4) {
    return {
      signal_yn: 'Y',
      signal_type: 'actively_hiring',
      signal_detail: `${org.job_listings_count} open positions`,
    };
  }

  // Keyword signals in description
  const signalTerms = ['scale-up', 'cGMP', 'FDA', 'clinical trial', 'Series', 'IPO', 'manufacturing'];
  const desc = org.short_description || '';
  const hit  = signalTerms.find((t) => desc.toLowerCase().includes(t.toLowerCase()));
  if (hit) {
    return { signal_yn: 'Y', signal_type: 'keyword', signal_detail: hit };
  }

  return { signal_yn: 'N', signal_type: '', signal_detail: '' };
}

// ── LEAD FORMATTING ───────────────────────────────────────────────────────────

const TODAY = new Date().toISOString().split('T')[0];

function formatLead(index, person, org, icp_tag, icp_score) {
  const sig = detectSignal(org);
  const hc  = org.estimated_num_employees || '';

  // Infer vertical from org industry / description
  const content  = `${(org.industry || '')} ${(org.short_description || '')}`.toLowerCase();
  const allVerts = icp.icps.flatMap((i) => i.verticals);
  const vertical = allVerts.find((v) => content.includes(v.toLowerCase())) || (org.industry || '');

  return [
    `L${String(index).padStart(4, '0')}`,              // lead_id
    `${person.first_name || ''} ${person.last_name || ''}`.trim(), // full_name
    person.title || '',                                 // title
    org.name || '',                                     // company
    org.primary_domain || '',                           // company_domain
    person.email || '',                                 // email
    person.email_status || '',                          // email_confidence
    person.linkedin_url || '',                          // linkedin_url
    icp_tag,                                            // icp_tag
    icp_score,                                          // icp_score
    vertical,                                           // vertical
    hc,                                                 // company_size
    sig.signal_yn,                                      // signal_yn
    sig.signal_type,                                    // signal_type
    sig.signal_detail,                                  // signal_detail
    'new',                                              // status
    TODAY,                                              // created_at
  ];
}

// ── MAIN ──────────────────────────────────────────────────────────────────────

async function generateLeads() {
  if (!APOLLO_API_KEY) {
    console.error('❌  APOLLO_API_KEY missing from .env');
    process.exit(1);
  }

  const allRoles   = [...new Set(icp.icps.flatMap((i) => i.roles))];
  const leads      = [];
  const seenIds    = new Set();
  let page         = 1;
  let emptyPages   = 0;

  console.log(`\n🔍 Querying Apollo.io | roles: ${allRoles.join(', ')}`);
  console.log(`   Target: ${TARGET_LEADS} leads across ${icp.icps.length} ICPs\n`);

  while (leads.length < TARGET_LEADS && emptyPages < 3) {
    let data;
    try {
      data = await apolloSearchPage(allRoles, page);
    } catch (err) {
      if (err.message === 'RATE_LIMIT') {
        console.warn(`  ⏳ Rate limited — waiting 5s...`);
        await new Promise((r) => setTimeout(r, 5000));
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
      if (!icp_tag || !meetsThreshold(icp_tag, icp_score)) continue;

      leads.push(formatLead(leads.length + 1, person, org, icp_tag, icp_score));
      pageQualified++;
    }

    console.log(
      `  Page ${String(page).padStart(2)} → ${people.length} fetched, ` +
      `${pageQualified} qualified | total: ${leads.length}/${TARGET_LEADS}`
    );

    page++;
    await new Promise((r) => setTimeout(r, RATE_LIMIT_MS));
  }

  return leads;
}

async function main() {
  console.log('🚀 Northwind Bio GTM — Phase 1: Lead Generation');
  console.log('   ICPs:', icp.icps.map((i) => `${i.id} (${i.name})`).join(', '));

  const leads = await generateLeads();

  if (!leads.length) {
    console.error('\n❌ No leads generated. Verify APOLLO_API_KEY has search access.');
    process.exit(1);
  }

  console.log(`\n✅ ${leads.length} qualified leads ready`);

  // Header row + data
  const HEADER = [[
    'lead_id', 'full_name', 'title', 'company', 'company_domain',
    'email', 'email_confidence', 'linkedin_url', 'icp_tag', 'icp_score',
    'vertical', 'company_size', 'signal_yn', 'signal_type', 'signal_detail',
    'status', 'created_at',
  ]];

  console.log('\n📊 Writing to Google Sheets "Lead Master"...');
  await appendRows('leads', [...HEADER, ...leads]);
  console.log('   Done.\n');

  // ── SUMMARY ──────────────────────────────────────────
  const byICP    = {};
  const bySig    = { Y: 0, N: 0 };
  let   scoreSum = 0;

  for (const row of leads) {
    const [,,,,,,,, icp_tag,,,,signal_yn,,,, ] = row;
    const icp_score = row[9];
    byICP[icp_tag] = (byICP[icp_tag] || 0) + 1;
    bySig[signal_yn] = (bySig[signal_yn] || 0) + 1;
    scoreSum += Number(icp_score);
  }

  console.log('📈 Summary');
  console.log('   ICP breakdown:');
  for (const [tag, n] of Object.entries(byICP)) {
    const def = icp.icps.find((i) => i.id === tag);
    console.log(`     ${tag} (${def?.name}): ${n} leads`);
  }
  console.log(`   Avg ICP score : ${(scoreSum / leads.length).toFixed(1)}`);
  console.log(`   With signal   : ${bySig.Y || 0} leads`);
  console.log(`   Written on    : ${TODAY}`);
}

main().catch((err) => {
  console.error('Fatal:', err);
  process.exit(1);
});
