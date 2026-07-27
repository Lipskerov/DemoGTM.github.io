// phase2-enrich-profiles.js
// Reads qualified leads (icp_score >= 60) from "Lead Master" and writes
// enriched profiles to "Person Profiles" using icp-config.json logic.
//
// Usage: node phase2-enrich-profiles.js [--min-score 60] [--dry-run]
//
// Plugins:
//   customer-analytics  → persona_type, pain points, motivations, warm_score
//   data-enrichment     → tech_stack, recent_post_*, publication_ref  (stubs — wire Clay API key)
//   competitive-intel   → competitor_tools  (stubs — wire Clay API key)

require('dotenv').config();
const fs     = require('fs');
const sheets = require('./sheets.js');

// ── Config ──────────────────────────────────────────────────────────────────
const ICP       = JSON.parse(fs.readFileSync('./icp-config.json'));
const MIN_SCORE = parseInt(process.argv.find(a => a.startsWith('--min-score'))?.split('=')[1] ?? '60', 10);
const DRY_RUN   = process.argv.includes('--dry-run');

// Lead Master column indexes (from import-clay.js)
const COL = {
  lead_id:     0,  full_name:    1,  first_name:  2,  last_name:    3,
  title:       4,  company:      5,  domain:      6,  email:        7,
  email_conf:  8,  linkedin_url: 9,  icp_tag:    10,  icp_score:   11,
  vertical:   12,  company_size:13,  location:   14,  signal_yn:   15,
  signal_det: 16,  status:      17,  source:     18,  imported_at: 19,
};

// ── ICP lookup helpers ───────────────────────────────────────────────────────
const ICP_MAP = Object.fromEntries(ICP.icps.map(i => [i.id, i]));

function getIcpDef(tag) {
  return ICP_MAP[tag] || ICP_MAP['icp1']; // fallback
}

// ── Plugin: customer-analytics ───────────────────────────────────────────────

function resolvePersonaType(title, icpTag) {
  const t = title.toLowerCase();
  if (['founder','ceo','co-founder'].some(k => t.includes(k)))          return 'founder';
  if (['manufactur','operations','process dev','cdmo','vp ','vice president'].some(k => t.includes(k))) return 'operator';
  return 'researcher'; // default for r&d / scientist / cto
}

function getPainPoints(icpTag) {
  const def = getIcpDef(icpTag);
  const pains = def.pain_points || [];
  return [pains[0] || '', pains[1] || '', pains[2] || ''];
}

const MOTIVATION_MAP = {
  researcher: 'Reduce experiment cycles, advance scientific rigor, publish findings faster',
  operator:   'Cut batch-failure risk, achieve regulatory compliance, lower COGS per batch',
  founder:    'Hit scale milestones before next funding round, reduce burn rate on R&D, prove GMP readiness',
};

function calcWarmScore(lead) {
  let score = Math.min(parseInt(lead[COL.icp_score], 10) / 2, 40); // 0–40 from ICP score
  const conf = (lead[COL.email_conf] || '').toLowerCase();
  if (lead[COL.email])       score += (conf === 'high' || conf === 'verified') ? 15 : 8;
  if (lead[COL.linkedin_url]) score += 12;
  if (lead[COL.domain])       score += 5;
  if (lead[COL.location])     score += 5;
  if (lead[COL.company_size]) score += 5;
  if (lead[COL.signal_yn] === 'yes') score += 18; // engaged signal bumps hard
  return Math.min(Math.round(score), 100);
}

function buildHooks(lead, persona, pains) {
  const first    = lead[COL.first_name] || lead[COL.full_name].split(' ')[0];
  const company  = lead[COL.company]  || 'your team';
  const pain1    = pains[0];
  const pain2    = pains[1];
  const prodName = ICP.product;
  const caseName = ICP.case_study;

  const templates = {
    researcher: [
      `${first}, we helped a cell-cultivator team cut ${pain1} by 70% with a bioprocess digital twin — curious if ${company} faces the same bottleneck.`,
      `Saw you're working on ${pain2} — ${caseName}. Happy to show you a 10-min simulation of your exact process.`,
    ],
    operator: [
      `${first}, scale-up variability is costing biopharma teams 6–18 months on average. ${prodName} collapses that. Worth 20 min?`,
      `Most ${company}-sized ops teams we talk to flag ${pain1} as their #1 risk. We have a specific playbook — can I send it?`,
    ],
    founder: [
      `${first}, founders scaling alt-protein usually lose 40% of runway on ${pain1}. We've fixed that for teams like ${company}. Quick call?`,
      `${caseName}. If ${company} is in a similar stage, I'd love to show you the same workflow in 15 min.`,
    ],
  };

  const hooks = templates[persona] || templates.researcher;
  return [hooks[0], hooks[1]];
}

function resolveBestChannel(lead) {
  const hasEmail = !!lead[COL.email];
  const hasLI    = !!lead[COL.linkedin_url];
  if (hasEmail && hasLI) return 'both';
  if (hasEmail)          return 'email';
  if (hasLI)             return 'linkedin';
  return 'email'; // default outreach attempt
}

// Timezone → ideal send window
const TZ_SEND = {
  'united states': 'Tuesday 9:00 AM ET',
  'california':    'Tuesday 9:00 AM PT',
  'new york':      'Tuesday 9:00 AM ET',
  'texas':         'Tuesday 9:00 AM CT',
  'germany':       'Tuesday 10:00 AM CET',
  'france':        'Tuesday 10:00 AM CET',
  'united kingdom':'Tuesday 9:30 AM GMT',
  'uk':            'Tuesday 9:30 AM GMT',
  'netherlands':   'Tuesday 10:00 AM CET',
  'singapore':     'Tuesday 9:00 AM SGT',
  'israel':        'Sunday 9:00 AM IST',   // work week starts Sunday
  'india':         'Tuesday 10:00 AM IST',
  'australia':     'Tuesday 9:00 AM AEST',
};

function resolveIdealSendTime(location) {
  if (!location) return 'Tuesday 9:00 AM ET';
  const loc = location.toLowerCase();
  for (const [key, val] of Object.entries(TZ_SEND)) {
    if (loc.includes(key)) return val;
  }
  // Europe catch-all
  if (['europe','eu ','eastern'].some(k => loc.includes(k))) return 'Tuesday 10:00 AM CET';
  return 'Tuesday 9:00 AM ET'; // safe global default
}

// ── Plugin: competitive-intelligence ────────────────────────────────────────
// Deterministic heuristics; replace with Clay enrichment call when ready.

function inferCompetitorTools(lead) {
  // Known tools to probe based on vertical / company signals
  const vert    = (lead[COL.vertical]  || '').toLowerCase();
  const company = (lead[COL.company]   || '').toLowerCase();
  const title   = (lead[COL.title]     || '').toLowerCase();

  const detected = [];

  if (['microbr','benchtop systems'].some(k => company.includes(k) || title.includes(k)))
    detected.push('Benchtop Systems MicroBR');
  if (vert.includes('cdmo') || company.includes('cdmo'))
    detected.push('SpectraLine Bio');
  if (vert.includes('biopharma') || vert.includes('pharma'))
    detected.push('Meridian CDMO');
  if (!detected.length)
    detected.push('[needs web enrichment — see Clay competitor-tools column]');

  return detected.join('; ');
}

// ── Plugin: data-enrichment-master (stubs) ───────────────────────────────────
// Wire these to your Clay API key or LinkedIn scraper for production runs.

async function fetchTechStack(lead) {
  // TODO: POST to Clay "tech stack" enrichment endpoint with lead[COL.domain]
  // For now: deterministic guess from vertical / company size
  const size = parseInt(lead[COL.company_size], 10) || 0;
  if (size < 20)  return 'Spreadsheets, manual DoE, bench bioreactors (likely)';
  if (size < 200) return 'DASware / OPC-UA, bench bioreactors, manual batch records (likely)';
  return 'Mfg ERP, LIMS, DAS layer (likely) — [enrich via Clay tech-stack column]';
}

async function fetchRecentPosts(lead) {
  // TODO: Clay LinkedIn Posts enrichment → lead[COL.linkedin_url]
  return [
    '[LinkedIn post enrichment pending — add Clay "Recent LinkedIn Posts" column]',
    '[LinkedIn post enrichment pending]',
  ];
}

async function fetchPublicationRef(lead) {
  // TODO: PubMed / Google Scholar API lookup by full_name + company
  return '[Publication lookup pending — wire PubMed API or Clay research column]';
}

// ── Core profile builder ─────────────────────────────────────────────────────

async function buildProfile(lead) {
  const tag       = lead[COL.icp_tag]   || 'icp1';
  const persona   = resolvePersonaType(lead[COL.title] || '', tag);
  const [p1,p2,p3]= getPainPoints(tag);
  const motivation= MOTIVATION_MAP[persona];
  const techStack = await fetchTechStack(lead);
  const [rp1,rp2] = await fetchRecentPosts(lead);
  const pubRef    = await fetchPublicationRef(lead);
  const warmScore = calcWarmScore(lead);
  const [h1, h2]  = buildHooks(lead, persona, [p1, p2, p3]);
  const channel   = resolveBestChannel(lead);
  const sendTime  = resolveIdealSendTime(lead[COL.location]);
  const compTools = inferCompetitorTools(lead);

  return [
    lead[COL.lead_id],           // A — links back to Lead Master
    lead[COL.full_name],         // B
    lead[COL.company],           // C
    lead[COL.title],             // D
    tag,                         // E — icp_tag
    lead[COL.icp_score],         // F — icp_score
    persona,                     // G — persona_type
    p1, p2, p3,                  // H I J — pain_1/2/3
    motivation,                  // K
    techStack,                   // L — tech_stack
    rp1,                         // M — recent_post_1
    rp2,                         // N — recent_post_2
    pubRef,                      // O — publication_ref
    warmScore,                   // P — warm_score 0–100
    h1,                          // Q — hook_1
    h2,                          // R — hook_2
    channel,                     // S — best_channel
    sendTime,                    // T — ideal_send_time
    compTools,                   // U — competitor_tools
    new Date().toISOString().slice(0,10), // V — enriched_at
  ];
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  console.log('🔬 Phase 2 — Profile Enrichment');
  console.log(`   Min ICP score: ${MIN_SCORE}  |  Dry run: ${DRY_RUN}\n`);

  // 1. Read leads
  const allRows = await sheets.readRows('leads');
  if (!allRows.length) { console.log('⚠️  No rows in Lead Master.'); return; }

  const [header, ...dataRows] = allRows;
  console.log(`   ${dataRows.length} leads in Lead Master`);

  // 2. Filter qualified leads
  const qualified = dataRows.filter(r => parseInt(r[COL.icp_score], 10) >= MIN_SCORE);
  console.log(`   ${qualified.length} leads with icp_score ≥ ${MIN_SCORE}\n`);

  if (!qualified.length) { console.log('⚠️  No qualified leads to enrich.'); return; }

  // 3. Build profiles
  const profiles = [];
  for (const lead of qualified) {
    process.stdout.write(`   → ${lead[COL.full_name] || lead[COL.lead_id]} ... `);
    try {
      const profile = await buildProfile(lead);
      profiles.push(profile);
      console.log(`✅ warm=${profile[15]}`);
    } catch (err) {
      console.log(`❌ ${err.message}`);
    }
  }

  // 4. Write to Person Profiles tab
  // Column order: lead_id[0] full_name[1] company[2] title[3] icp_tag[4] icp_score[5]
  //   persona_type[6] pain_1[7] pain_2[8] pain_3[9] motivations[10]
  //   tech_stack[11] recent_post_1[12] recent_post_2[13] publication_ref[14]
  //   warm_score[15] hook_1[16] hook_2[17] best_channel[18] ideal_send_time[19]
  //   competitor_tools[20] enriched_at[21]
  const PROFILE_HEADER = [
    'lead_id','full_name','company','title','icp_tag','icp_score',
    'persona_type','pain_1','pain_2','pain_3','motivations',
    'tech_stack','recent_post_1','recent_post_2','publication_ref',
    'warm_score','hook_1','hook_2','best_channel','ideal_send_time',
    'competitor_tools','enriched_at',
  ];

  if (DRY_RUN) {
    console.log('\n📋 DRY RUN — sample profile:');
    PROFILE_HEADER.forEach((k, i) => console.log(`   ${k}: ${profiles[0]?.[i] ?? ''}`));
    return;
  }

  // Write header only when the tab is empty (first run); subsequent runs append data only
  const existingProfiles = await sheets.readRows('profiles');
  const rowsToWrite = existingProfiles.length === 0
    ? [PROFILE_HEADER, ...profiles]
    : profiles;

  await sheets.appendRows('profiles', rowsToWrite);

  // 5. Summary
  console.log('\n📊 Enrichment summary:');
  const counts = { researcher: 0, operator: 0, founder: 0 };
  profiles.forEach(p => { if (counts[p[6]] !== undefined) counts[p[6]]++; });
  Object.entries(counts).forEach(([k, v]) => v && console.log(`   · ${k}: ${v}`));

  const byChannel = { email: 0, linkedin: 0, both: 0 };
  profiles.forEach(p => { if (byChannel[p[18]] !== undefined) byChannel[p[18]]++; });
  console.log('\n   Best channel split:');
  Object.entries(byChannel).forEach(([k, v]) => v && console.log(`   · ${k}: ${v}`));

  const avgWarm = Math.round(profiles.reduce((s, p) => s + p[15], 0) / profiles.length);
  console.log(`\n   Avg warm_score: ${avgWarm}/100`);
  console.log(`\n✅ ${profiles.length} profiles → "Person Profiles" tab`);
}

run().catch(console.error);
