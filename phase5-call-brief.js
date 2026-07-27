// phase5-call-brief.js
// Reads all sheet data for a lead, fetches company news, and generates
// a full pre-call brief saved to meeting-briefs/[lead_id]_brief.md.
//
// Usage: node phase5-call-brief.js [lead_id]   (default: L001)
//
// Plugins:
//   sales-calls              → discovery questions, demo flow
//   sales-enablement         → objection playbook, competitive context
//   competitive-intelligence → Benchtop Systems / SpectraLine comparison scripts

require('dotenv').config();
const fs     = require('fs');
const path   = require('path');
const sheets = require('./sheets.js');

const LEAD_ID = process.argv[2] || 'L001';
const ICP     = JSON.parse(fs.readFileSync('./icp-config.json'));
const OUT_DIR = path.join(__dirname, 'meeting-briefs');
fs.mkdirSync(OUT_DIR, { recursive: true });

// ── Column maps ───────────────────────────────────────────────────────────────
const L = {
  lead_id: 0, full_name: 1, first_name: 2, last_name: 3,
  title: 4, company: 5, domain: 6, email: 7, email_conf: 8,
  linkedin_url: 9, icp_tag: 10, icp_score: 11, vertical: 12,
  company_size: 13, location: 14, signal_yn: 15, signal_det: 16,
  status: 17, source: 18, imported_at: 19,
};
const P = {
  lead_id: 0, full_name: 1, company: 2, title: 3, icp_tag: 4, icp_score: 5,
  persona: 6, pain_1: 7, pain_2: 8, pain_3: 9, motivations: 10,
  tech_stack: 11, post_1: 12, post_2: 13, pub_ref: 14,
  warm_score: 15, hook_1: 16, hook_2: 17, channel: 18, send_time: 19,
  comp_tools: 20, enriched_at: 21,
};
const E = {
  lead_id: 0, touch_number: 1, sent_at: 2, subject_line: 3, preview: 4,
  opened: 5, open_count: 6, clicked: 7, replied: 8, reply_sentiment: 9,
  reply_summary: 10, next_action: 11, human_reviewed: 12, status: 13,
};
const M = {
  lead_id: 0, meeting_type: 1, scheduled_at: 2, duration_min: 3, timezone: 4,
  zoom_link: 5, reminder_24h_sent: 6, reminder_1h_sent: 7, outcome: 8,
  no_show: 9, deal_stage: 10, next_step: 11,
};

// ── Plugin: competitive-intelligence ─────────────────────────────────────────

const COMPETITOR_SCRIPTS = {
  'Benchtop Systems MicroBR': {
    headline: 'Benchtop Systems MicroBR — hardware-first, simulation-last',
    points: [
      'MicroBR systems are excellent bioreactors but the digital layer is thin — data lives in DASware, not in a predictive model.',
      'Scale-up translation from MicroBR 15/250 to pilot still requires extensive re-characterisation. Northwind Bio closes that gap with a physics-informed model that carries parameter learnings across scales.',
      'Northwind Bio is not a bioreactor replacement — it sits on top of whatever hardware they already own, including MicroBR.',
    ],
    counter: 'If they already have MicroBR hardware, position Northwind Bio as the intelligence layer that makes their MicroBR data actionable across scales.',
  },
  'SpectraLine Bio': {
    headline: 'SpectraLine — spectroscopy sensors, not process models',
    points: [
      'SpectraLine provides in-line spectroscopy for real-time metabolite monitoring — a measurement tool, not a simulation or scale-up tool.',
      'Northwind Bio is complementary: SpectraLine sensors can feed higher-quality data into Northwind Bio\'s digital twin for tighter model calibration.',
      'If they\'re evaluating SpectraLine to solve scale-up problems, gently correct the category — SpectraLine monitors what\'s happening, Northwind Bio predicts and prevents.',
    ],
    counter: 'Frame as complementary, not competitive. Offer a data-integration pathway where SpectraLine sensor streams feed the Northwind Bio model.',
  },
  'Meridian CDMO': {
    headline: 'Meridian CDMO — CDMO service, not a software tool',
    points: [
      'Meridian CDMO is a CDMO — they\'re a service provider, not a competing platform.',
      'If the prospect uses Meridian CDMO for outsourced manufacturing, Northwind Bio helps them prepare better tech transfer packages and reduces back-and-forth on process specs.',
      'Position Northwind Bio as what enables a smoother CDMO handoff — less rework, fewer deviations.',
    ],
    counter: 'Reframe: Northwind Bio makes every CDMO engagement cheaper and faster by reducing the process uncertainty the CDMO charges to solve.',
  },
};

function buildCompetitiveSection(compToolsStr, icpTag) {
  const lines = [];
  const detected = [];

  for (const [name, script] of Object.entries(COMPETITOR_SCRIPTS)) {
    if (compToolsStr && compToolsStr.includes(name)) {
      detected.push({ name, script });
    }
  }

  if (!detected.length) {
    // Default competitive landscape by ICP
    const defaults = {
      icp1: ['Benchtop Systems MicroBR'],
      icp2: ['Benchtop Systems MicroBR', 'Meridian CDMO'],
      icp3: ['SpectraLine Bio'],
    };
    const defaultNames = defaults[icpTag] || defaults.icp1;
    defaultNames.forEach(n => {
      if (COMPETITOR_SCRIPTS[n]) detected.push({ name: n, script: COMPETITOR_SCRIPTS[n] });
    });
    lines.push('> *No confirmed tools detected — showing likely competitors for this ICP.*\n');
  }

  detected.forEach(({ name, script }) => {
    lines.push(`### vs ${name}`);
    lines.push(`**${script.headline}**\n`);
    script.points.forEach(p => lines.push(`- ${p}`));
    lines.push(`\n**In-call counter:** ${script.counter}\n`);
  });

  return lines.join('\n');
}

// ── Plugin: sales-calls — Discovery questions ─────────────────────────────────

const DISCOVERY_BANKS = {
  icp1: [
    (pain1) => `What does your current experiment design process look like for ${pain1} — how many cycles are you typically running before you get a usable result?`,
    (pain1, pain2) => `When ${pain2} happens at scale, how do you currently diagnose the root cause — is it a data problem or a modelling problem?`,
    () => `How long does it take your team to go from a new process parameter hypothesis to a validated bench result? And how does that translate to your scale-up timeline?`,
    (_, __, company) => `What does the handoff look like between your R&D team and whoever owns process characterisation at ${company} — is there a structured tech-transfer workflow?`,
    () => `If you could compress one phase of your current development cycle by 50%, which phase would have the biggest impact on your programme timeline?`,
  ],
  icp2: [
    (pain1) => `How are you currently managing ${pain1} across batches — is your process characterisation data in a LIMS, an ERP, or somewhere else?`,
    (_, pain2) => `When a batch deviation related to ${pain2} occurs, what's your current root-cause process — and how long does it typically take to close?`,
    () => `Where does your current process monitoring fall short? Are you generating enough data, or is the challenge in making sense of what you already have?`,
    (pain1, _, company) => `What's the current regulatory exposure if ${pain1} isn't fully resolved before your next audit or submission at ${company}?`,
    () => `If a digital twin could reduce your process validation cycles by 60%, where would you redeploy that time and budget?`,
  ],
  icp3: [
    (pain1) => `What's your current ${pain1} strategy — are you doing systematic DOE, intuition-driven iteration, or something else?`,
    () => `At what scale are you operating now, and what's the target scale for your next milestone? What's the biggest unknown in that scale-up?`,
    (_, pain2) => `How are you currently thinking about ${pain2} relative to your next funding milestone — is it a hard blocker or a background risk?`,
    (_, __, company) => `Who at ${company} owns the process development roadmap — is that a shared decision or is it centralised in one person?`,
    () => `What would it mean for your runway if you could reduce trial-and-error experimentation by 70% over the next two scale-up cycles?`,
  ],
};

function buildDiscoveryQuestions(pain1, pain2, pain3, icpTag, company) {
  const bank = DISCOVERY_BANKS[icpTag] || DISCOVERY_BANKS.icp1;
  return bank.map((fn, i) => `${i + 1}. ${fn(pain1, pain2, company)}`).join('\n\n');
}

// ── Plugin: sales-enablement — Objection playbook ────────────────────────────

const OBJECTION_PLAYBOOKS = {
  'Not the right time / too busy': {
    trigger: 'We have a lot going on right now / come back next quarter',
    reframe: `Totally understood — the teams we work with are always in the middle of something. That's actually why we try to keep the demo to 30 minutes and make it process-specific. The goal isn't to add another evaluation to your plate, it's to give you one data point that's immediately useful to what you're already working on.`,
    close: `Is there a specific milestone in the next 60 days where having a better handle on [pain_1] would change the outcome?`,
  },
  'We already have tools for this': {
    trigger: 'We use Benchtop Systems / SpectraLine / internal models / Excel',
    reframe: `Northwind Bio isn't a replacement for your existing instruments or LIMS — it sits on top of your data layer and adds a physics-informed simulation layer. The teams we've helped most already had good hardware; the gap was translating bench learnings to pilot scale without losing 3–6 months of re-characterisation.`,
    close: `What tool are you using today to predict how a parameter change at bench will behave at 200L? If the answer is "engineering judgement," that's exactly the gap we close.`,
  },
  'Budget / procurement cycle': {
    trigger: 'We don\'t have budget right now / procurement takes 6 months',
    reframe: `We hear this a lot. Our fastest deployments start as a pilot on a single process — low procurement friction, defined scope, measurable output in 60 days. The pilot de-risks both sides before any larger commitment.`,
    close: `If the pilot showed a 50% reduction in your [pain_1] cycle time, what would the internal conversation look like to expand it?`,
  },
};

function buildObjectionPlaybook(pain1, icpTag) {
  return Object.entries(OBJECTION_PLAYBOOKS).map(([title, obj]) => {
    const reframe = obj.reframe.replace('[pain_1]', pain1);
    const close   = obj.close.replace('[pain_1]', pain1);
    return `### "${title}"
**Trigger:** *"${obj.trigger}"*

**Reframe:** ${reframe}

**Close question:** ${close}`;
  }).join('\n\n---\n\n');
}

// ── Plugin: sales-calls — Demo flow ──────────────────────────────────────────

const DEMO_FLOWS = {
  icp1: [
    { min: '0–5',   step: 'Context check',      detail: 'Ask 1–2 questions about their current process stage and where scale-up failure is hitting hardest. Anchor the demo to their specific answer.' },
    { min: '5–12',  step: 'Parameter space visualisation', detail: 'Show the digital twin modelling a bioreactor parameter sweep (DO, pH, feed rate). Emphasise: "This would normally be 12 bench runs — we ran it in 4 minutes."' },
    { min: '12–20', step: 'Scale translation',  detail: 'Demonstrate how learnings from a 2L model transfer to a 200L prediction. Show the confidence interval narrowing as more data is fed in.' },
    { min: '20–25', step: 'Case study overlay', detail: 'Pull up Cultivate Foods result: 80% fewer experiments, 70% faster scale-up. Map their process stage to the equivalent Cultivate Foods milestone.' },
    { min: '25–30', step: 'Fit discussion',     detail: 'Ask: "Based on what you\'ve seen, where would this land in your current workflow?" Let them place it — don\'t oversell.' },
  ],
  icp2: [
    { min: '0–5',   step: 'Context check',      detail: 'Ask about batch failure frequency, current root-cause process, and any upcoming regulatory submissions. Anchor the demo to their batch variability context.' },
    { min: '5–12',  step: 'Batch deviation analysis', detail: 'Show the digital twin running a retrospective on a batch deviation scenario — isolating the DO drift that caused a quality excursion. "This is what your data would tell you if it could talk."' },
    { min: '12–20', step: 'PID parameter optimisation', detail: 'Demonstrate tuning dissolved oxygen and pH control parameters in simulation. Show the delta between current and optimised batch profile.' },
    { min: '20–25', step: 'Regulatory evidence layer', detail: 'Show the audit trail and process characterisation report auto-generated from the digital twin run. "This is what you hand your QA team."' },
    { min: '25–30', step: 'Fit discussion',     detail: 'Ask: "Where does your current process characterisation data live, and how long would it take to connect it to a model like this?"' },
  ],
  icp3: [
    { min: '0–5',   step: 'Context check',      detail: 'Ask about current process scale, target scale, and the single biggest unknown in their scale-up. Anchor the demo to their yield or cost reduction goal.' },
    { min: '5–12',  step: 'Strain + media optimisation', detail: 'Show the digital twin screening 50 aeration/feed combinations in silico for a cell line similar to theirs. "Normally 8 weeks of bench work — this is 6 minutes."' },
    { min: '12–20', step: 'Scale-up prediction', detail: 'Demonstrate the 10L → 200L scale translation, showing which parameters hold and which need attention. Quantify the cost of getting this wrong vs. right.' },
    { min: '20–25', step: 'Runway impact framing', detail: 'Show the Cultivate Foods case: $1.2M R&D cost avoidance. Map to their burn rate. "If you\'re spending $X/month on process dev, 70% fewer experiments means Y months of runway saved."' },
    { min: '25–30', step: 'Fit discussion',     detail: 'Ask: "What does your next scale-up milestone look like, and what\'s the cost if it slips by 3 months?" Let them anchor the value.' },
  ],
};

function buildDemoFlow(icpTag) {
  const flow = DEMO_FLOWS[icpTag] || DEMO_FLOWS.icp1;
  return flow.map(f =>
    `| ${f.min} min | **${f.step}** | ${f.detail} |`
  ).join('\n');
}

// ── Plugin: sales-calls — Company news fetch (stub) ──────────────────────────

async function fetchCompanyNews(company, domain) {
  // TODO: wire to NewsAPI or Perplexity API
  // NewsAPI:    GET https://newsapi.org/v2/everything?q=${company}&from=48h&apiKey=...
  // Perplexity: POST with prompt "Latest news about ${company} in the last 48 hours"
  //
  // For now: return a labelled stub so the brief is structurally complete
  return `> *Live news fetch pending — add NEWSAPI_KEY or PERPLEXITY_KEY to .env*
>
> **To populate:** \`GET https://newsapi.org/v2/everything?q=${encodeURIComponent(company)}&sortBy=publishedAt&apiKey=\${NEWSAPI_KEY}\`
>
> **Suggested searches:** "${company} funding", "${company} scale-up", "${company} partnership", "${company} hiring"`;
}

// ── Brief assembly ────────────────────────────────────────────────────────────

function buildConversationSummary(emailThread) {
  if (!emailThread.length) {
    return '> *No email touches on file for this lead.*';
  }
  const rows = emailThread.map(r => {
    const opened  = r[E.opened]  === 'TRUE' ? '✓ opened' : '—';
    const clicked = r[E.clicked] === 'TRUE' ? '✓ clicked' : '—';
    const replied = r[E.replied] === 'TRUE' ? '✓ replied' : '—';
    return `| T${r[E.touch_number]} | ${r[E.sent_at]} | ${r[E.subject_line]?.slice(0,45) || ''} | ${opened} | ${clicked} | ${replied} |`;
  });
  const table = [
    '| Touch | Sent | Subject | Opened | Clicked | Replied |',
    '|---|---|---|---|---|---|',
    ...rows,
  ].join('\n');

  const repliedTouches = emailThread.filter(r => r[E.replied] === 'TRUE');
  const summary = repliedTouches.length
    ? `**Replied to:** Touch${repliedTouches.map(r => ` ${r[E.touch_number]}`).join(',')}. Sentiment: ${repliedTouches.map(r => r[E.reply_sentiment] || 'unscored').join(', ')}.`
    : '**No replies on record.** Consider referencing the outreach at the top of the call to give them context.';

  return `${table}\n\n${summary}`;
}

async function buildBrief(lead, profile, emailThread, meeting, newsText) {
  const full    = lead[L.full_name]   || '';
  const first   = full.split(' ')[0];
  const company = lead[L.company]     || profile?.[P.company] || '';
  const title   = lead[L.title]       || profile?.[P.title]   || '';
  const icpTag  = lead[L.icp_tag]     || profile?.[P.icp_tag] || 'icp1';
  const icpDef  = ICP.icps.find(i => i.id === icpTag) || ICP.icps[0];

  const pain1   = profile?.[P.pain_1]    || icpDef.pain_points[0] || 'scale-up failure';
  const pain2   = profile?.[P.pain_2]    || icpDef.pain_points[1] || 'trial-and-error cost';
  const pain3   = profile?.[P.pain_3]    || icpDef.pain_points[2] || 'slow dev cycles';
  const persona = profile?.[P.persona]   || 'researcher';
  const techStk = profile?.[P.tech_stack]|| '[not enriched — ask during call]';
  const compTls = profile?.[P.comp_tools]|| '[not enriched]';
  const warmSc  = profile?.[P.warm_score]|| lead[L.icp_score] || '—';
  const pubRef  = profile?.[P.pub_ref]   || '[not enriched]';
  const post1   = profile?.[P.post_1]    || '[not enriched]';
  const post2   = profile?.[P.post_2]    || '[not enriched]';
  const motiv   = profile?.[P.motivations]|| '[not enriched]';
  const sendTm  = profile?.[P.send_time] || 'Tuesday 9:00 AM ET';
  const channel = profile?.[P.channel]   || lead[L.email] ? 'email' : 'linkedin';

  const meetingDate = meeting?.[M.scheduled_at]  || '[TBD]';
  const meetingType = meeting?.[M.meeting_type]  || 'demo';
  const dealStage   = meeting?.[M.deal_stage]    || 'discovery';
  const zoomLink    = meeting?.[M.zoom_link]     || 'PENDING';

  const now = new Date().toISOString().replace('T', ' ').slice(0, 16) + ' UTC';

  return `# Pre-Call Brief — ${full}
**Lead ID:** ${LEAD_ID} | **Generated:** ${now}
**Meeting:** ${meetingType.charAt(0).toUpperCase() + meetingType.slice(1)} · ${meetingDate} · ${sendTm}
**Zoom:** ${zoomLink}
**Deal stage:** ${dealStage} | **Warm score:** ${warmSc}/100 | **ICP:** ${icpTag} (${icpDef.name})

---

## 1. Company Snapshot — ${company}

| Field | Value |
|---|---|
| Company | ${company} |
| Domain | ${lead[L.domain] || '[unknown]'} |
| Headcount | ${lead[L.company_size] || '[unknown]'} |
| Vertical | ${lead[L.vertical] || '[unknown]'} |
| Location | ${lead[L.location] || '[unknown]'} |
| Tech stack | ${techStk} |
| Competitor tools | ${compTls} |

### Latest News (last 48h)

${newsText}

---

## 2. Person Profile — ${full}

| Field | Value |
|---|---|
| Name | ${full} |
| Title | ${title} |
| Company | ${company} |
| Location | ${lead[L.location] || '[unknown]'} |
| Email | ${lead[L.email] || '[none on file]'} |
| LinkedIn | ${lead[L.linkedin_url] || '[none on file]'} |
| Persona type | ${persona} |
| Preferred channel | ${channel} |
| Best send time | ${sendTm} |

**Motivations:** ${motiv}

**Recent LinkedIn activity:**
- ${post1}
- ${post2}

**Publications / research:**
${pubRef}

**Signal on file:** ${lead[L.signal_yn] === 'yes' ? `Yes — ${lead[L.signal_det]}` : 'None'}

---

## 3. Pain Point Map

| Priority | Pain Point | Why It Matters to ${first} |
|---|---|---|
| 🔴 Primary | **${pain1}** | Core constraint for ${icpDef.name} segment — directly impacts programme timeline |
| 🟡 Secondary | **${pain2}** | Downstream cost driver; compounds if ${pain1} isn't resolved first |
| 🟢 Tertiary | **${pain3}** | Strategic concern; relevant if conversation moves to scale |

**Motivation framing:** ${motiv}

**Demo anchor:** Open with ${pain1}. If they correct you ("actually it's ${pain2}"), follow their lead — that's the real hook.

---

## 4. Conversation History

${buildConversationSummary(emailThread)}

**Call opener suggestion:**
> "You've probably seen a couple of emails from me — I'll spare you the recap. I'd rather spend our 30 minutes on your actual process. Can you tell me where ${pain1} shows up most painfully for your team right now?"

---

## 5. Discovery Questions

${buildDiscoveryQuestions(pain1, pain2, pain3, icpTag, company)}

**Listening for:**
- Specific scale (bench / pilot / GMP)
- Current tools they'd want Northwind Bio to integrate with
- Internal champion vs. economic buyer dynamics
- Timeline pressure (regulatory, fundraising, commercial milestone)

---

## 6. Objection Playbook

${buildObjectionPlaybook(pain1, icpTag)}

---

## 7. Competitive Context

${buildCompetitiveSection(compTls, icpTag)}

---

## 8. Recommended Demo Flow

| Time | Step | What to Do |
|---|---|---|
${buildDemoFlow(icpTag)}

**Pre-demo checklist:**
- [ ] Zoom link confirmed and tested
- [ ] Demo environment loaded with a comparable bioprocess (cell line / bioreactor class)
- [ ] Cultivate Foods case study slide ready to pull up
- [ ] Slack open for real-time support from solutions team
- [ ] Follow-up email drafted (send within 1h of call)

---

*Brief generated by Northwind Bio GTM pipeline · phase5-call-brief.js*
`;
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  console.log(`📋 Phase 5 — Call Brief  (${LEAD_ID})\n`);

  // 1. Read all sheets in parallel
  const [leadRows, profileRows, emailRows, meetingRows] = await Promise.all([
    sheets.readRows('leads'),
    sheets.readRows('profiles'),
    sheets.readRows('emails'),
    sheets.readRows('meetings'),
  ]);

  const lead    = leadRows.slice(1).find(r => r[L.lead_id] === LEAD_ID) || null;
  const profile = profileRows.slice(1).find(r => r[P.lead_id] === LEAD_ID) || null;
  const emailThread = emailRows.slice(1).filter(r => r[E.lead_id] === LEAD_ID);
  const meeting = meetingRows.slice(1).find(r => r[M.lead_id] === LEAD_ID) || null;

  if (!lead) { console.log(`⚠️  ${LEAD_ID} not found in Lead Master.`); process.exit(1); }

  const company = lead[L.company] || profile?.[P.company] || '';
  const domain  = lead[L.domain]  || '';

  console.log(`   Lead:     ${lead[L.full_name]} · ${company}`);
  console.log(`   Profile:  ${profile ? `found (warm=${profile[P.warm_score]})` : 'not in profiles tab — using Lead Master'}`);
  console.log(`   Emails:   ${emailThread.length} touches`);
  console.log(`   Meeting:  ${meeting ? `${meeting[M.meeting_type]} · ${meeting[M.scheduled_at]}` : 'not found'}`);

  // 2. Fetch company news
  process.stdout.write(`\n   Fetching news for "${company}"... `);
  const newsText = await fetchCompanyNews(company, domain);
  console.log('done');

  // 3. Build brief
  process.stdout.write(`   Building brief... `);
  const briefMd = await buildBrief(lead, profile, emailThread, meeting, newsText);
  console.log('done');

  // 4. Write markdown
  const mdPath = path.join(OUT_DIR, `${LEAD_ID}_brief.md`);
  fs.writeFileSync(mdPath, briefMd, 'utf8');
  console.log(`   Written:  meeting-briefs/${LEAD_ID}_brief.md`);

  // 5. Log to callprep tab
  const CALLPREP_HEADER = [
    'lead_id', 'brief_generated_at', 'brief_delivered',
    'meeting_id', 'notes', 'win_loss', 'reason',
  ];
  const row = [LEAD_ID, new Date().toISOString(), 'FALSE', '', '', '', ''];
  const existingCallprep = await sheets.readRows('callprep');
  const rowsToWrite = existingCallprep.length === 0
    ? [CALLPREP_HEADER, row]
    : [row];
  await sheets.appendRows('callprep', rowsToWrite);

  console.log(`   Logged:   "Call Prep & Win-Loss" tab`);
  console.log(`\n✅ Brief complete → meeting-briefs/${LEAD_ID}_brief.md`);
}

run().catch(console.error);
