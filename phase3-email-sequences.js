// phase3-email-sequences.js
// Reads qualified profiles (warm_score >= 50) from "Person Profiles" and
// generates a personalised 5-touch cold email sequence per lead.
//
// Usage: node phase3-email-sequences.js [--min-warm=50] [--dry-run]
//
// Outputs:
//   sequences/[lead_id]_touch[n].md   — email copy in Markdown
//   "Email Conversations" Sheet tab   — structured log row per touch
//
// Plugins:
//   email-marketing              → sequence cadence, open-tracking scaffold
//   copywriting                  → persona-branched templates, brand voice
//   email-sequence-orchestration → day offsets, scheduling, Sheet logging

require('dotenv').config();
const fs     = require('fs');
const path   = require('path');
const sheets = require('./sheets.js');

// ── Config ───────────────────────────────────────────────────────────────────
const ICP      = JSON.parse(fs.readFileSync('./icp-config.json'));
const MIN_WARM = parseInt(process.argv.find(a => a.startsWith('--min-warm'))?.split('=')[1] ?? '50', 10);
const DRY_RUN  = process.argv.includes('--dry-run');
const SEQ_DIR  = path.join(__dirname, 'sequences');
fs.mkdirSync(SEQ_DIR, { recursive: true });

// Touch cadence (day offsets from today)
const CADENCE = [0, 3, 7, 13, 20]; // Day 1, 4, 8, 14, 21

// Profile column indexes (from phase2-enrich-profiles.js)
const P = {
  lead_id: 0, full_name: 1, company: 2, title: 3, icp_tag: 4, icp_score: 5,
  persona:  6, pain_1: 7,  pain_2: 8, pain_3: 9, motivations: 10,
  tech_stack: 11, post_1: 12, post_2: 13, pub_ref: 14,
  warm_score: 15, hook_1: 16, hook_2: 17, channel: 18, send_time: 19,
  comp_tools: 20, enriched_at: 21,
};

// ── Date helpers ─────────────────────────────────────────────────────────────
function addDays(base, n) {
  const d = new Date(base);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

// ── Copywriting plugin ───────────────────────────────────────────────────────
// Brand voice: scientific, credible, warm, concise.
// Each function returns { subject, body } for its touch.

function firstName(full) {
  return (full || '').split(' ')[0];
}

function hasRealPost(val) {
  return val && !val.startsWith('[LinkedIn');
}

function hasRealPub(val) {
  return val && !val.startsWith('[Publication');
}

// ── Touch 1: Cold opener — insight-led, no CTA ───────────────────────────────
function touch1(p) {
  const first   = firstName(p[P.full_name]);
  const company = p[P.company];
  const pain1   = p[P.pain_1];
  const pain2   = p[P.pain_2];
  const post    = p[P.post_1];
  const pub     = p[P.pub_ref];
  const persona = p[P.persona];

  // Subject: reference post > pub > pain angle
  let subject;
  if (hasRealPost(post)) {
    const snippet = post.slice(0, 55).replace(/\n/g, ' ');
    subject = `re: "${snippet}…"`;
  } else if (hasRealPub(pub)) {
    subject = `Your work on bioprocess optimisation`;
  } else {
    subject = `${pain1} — a pattern we keep seeing`;
  }

  // Insight-led opener keyed to persona — no CTA, no ask
  const insight = {
    researcher: `I've been speaking with a lot of R&D and bioprocess scientists lately. The conversation almost always comes back to the same tension: there's never enough experimental throughput to fully characterise the parameter space before scale-up pressure kicks in.\n\nThe teams handling it best have found a way to run the experimentation in silico first — not as a replacement for bench work, but as a filter. ${pain1} becomes a much smaller surface area when you can model it before you run it.`,
    operator:   `I've been talking with a lot of process and manufacturing leaders recently. ${pain1} comes up in almost every conversation — not as a distant risk, but as the variable that quietly determines whether a programme hits its timeline or doesn't.\n\nWhat I find interesting is that the teams with the best track record on ${pain2} aren't necessarily the ones with the most resources — they're the ones who've found a way to shrink the feedback loop between process hypothesis and process outcome.`,
    founder:    `I've been spending time with founders building in the bioprocess space, and one tension keeps surfacing: the pressure to move fast conflicts directly with how long it takes to learn anything useful from a physical experiment.\n\nThe founders who seem to navigate this best have found a way to compress that learning cycle — running experiments on a digital model before committing to bench or pilot scale. The impact on ${pain1} can be significant.`,
  }[persona] || `I've been speaking with bioprocess teams where ${pain1} is a recurring constraint — not a background issue, but an active drag on programme timelines.`;

  const body = `Hi ${first},

${insight}

Sharing this as a thought, not a pitch. Curious whether it maps to what you see at ${company}.

— Fedor Lipskerov, PhD
Northwind Bio | AI Bioprocess Digital Twin
${ICP.value_prop}`;

  return { subject, body };
}

// ── Touch 2: Cultivate Foods case study ────────────────────────────────────────────
function touch2(p) {
  const first   = firstName(p[P.full_name]);
  const persona = p[P.persona];
  const pain1   = p[P.pain_1];
  const pain2   = p[P.pain_2];

  const subject = `80% fewer experiments — Cultivate Foods's bioprocess result`;

  const intro = {
    researcher: `Following up on my last note. Wanted to share something concrete rather than another abstract claim.`,
    operator:   `Wanted to put some numbers behind my last email rather than leave it abstract.`,
    founder:    `One thing founders always ask us: "do you have a case study from a team our size?" Here's one.`,
  }[persona] || `Following up with something specific.`;

  const angle = {
    researcher: `Cultivate Foods's R&D team was running 3–4 experiment cycles per process parameter. With Northwind Bio's digital twin, they modelled the parameter space in silico first — and reduced bench experiments by 80%.`,
    operator:   `Cultivate Foods's process team was losing 6 weeks per scale-up iteration to ${pain1}. After deploying Northwind Bio, they cut that to under 9 days — and improved batch consistency by 40%.`,
    founder:    `Cultivate Foods reduced trial-and-error experiments by 80% and cut R&D burn by roughly $1.2M over two scale-up cycles. The digital twin replaced most of their ${pain1} loop with simulation.`,
  }[persona] || `Cultivate Foods — 80% reduction in trial-and-error experiments, faster time to GMP-ready process.`;

  const body = `Hi ${first},

${intro}

${angle}

The pattern we see is consistent: teams spending the most time on ${pain2} are usually the ones who benefit fastest from a digital twin — because it collapses the feedback loop between hypothesis and result.

Happy to send you the full breakdown if useful.

— Fedor Lipskerov, PhD
Northwind Bio | ${ICP.value_prop}`;

  return { subject, body };
}

// ── Touch 3: Pain-focused question ───────────────────────────────────────────
function touch3(p) {
  const first   = firstName(p[P.full_name]);
  const company = p[P.company];
  const pain1   = p[P.pain_1];
  const pain3   = p[P.pain_3];
  const persona = p[P.persona];

  const subject = `Quick question about ${pain1} at ${company}`;

  const framing = {
    researcher: `I'm doing a bit of informal research on where ${pain1} hits hardest in cell-based R&D teams.`,
    operator:   `I'm mapping where ${pain1} creates the most downstream risk in manufacturing and process dev pipelines.`,
    founder:    `Talking to founders scaling bioprocesses — trying to understand where ${pain1} tends to kill timelines vs. where it's manageable.`,
  }[persona] || `Mapping where ${pain1} creates the most pressure across bioprocess teams.`;

  const body = `Hi ${first},

${framing}

One question: at ${company}, is ${pain1} more of a data problem (not enough signal from the process) or a modelling problem (data exists but no good framework to act on it)?

Not looking for a long answer — even "it's mostly X" would help me calibrate.

— Fedor Lipskerov, PhD
Northwind Bio`;

  return { subject, body };
}

// ── Touch 4: ICP-matched customer story with metrics ─────────────────────────
const STORIES = {
  icp1: {
    segment: 'cell therapy biotech',
    metric1: 'media optimisation time from 8 weeks → 11 days',
    metric2: '60% reduction in failed scale-up runs',
    detail:  'Their R&D team was running 15–20 shake-flask conditions per media iteration. Northwind Bio\'s digital twin compressed that to 3 in silico screening runs + 2 bench confirmations.',
  },
  icp2: {
    segment: 'contract CDMO running 200L bioreactors',
    metric1: 'batch failure rate cut from 18% → 5%',
    metric2: 'FDA process validation submitted 4 months ahead of schedule',
    detail:  'Dissolved oxygen and pH drift were their primary variability drivers. The digital twin let them tune PID parameters in simulation before touching the physical reactor — zero production interruption.',
  },
  icp3: {
    segment: 'alt-protein startup scaling from 10L → 500L',
    metric1: 'scale-up timeline cut from 14 months → 5 months',
    metric2: '$2.1M R&D cost avoidance in year one',
    detail:  'Yield optimisation was eating their runway. With a digital twin calibrated to their strain and media, they identified the optimal aeration + feed strategy before spending on pilot runs.',
  },
};

function touch4(p) {
  const first   = firstName(p[P.full_name]);
  const pain1   = p[P.pain_1];
  const tag     = p[P.icp_tag] || 'icp1';
  const story   = STORIES[tag] || STORIES.icp1;

  const subject = `${story.metric1.split('→')[0].trim()} → ${(story.metric1.split('→')[1] || '').trim()} (${story.segment})`;

  const body = `Hi ${first},

One more data point — this one closer to your specific context.

A ${story.segment} came to us with a ${pain1} problem that was stalling their programme. Here's what happened:

· ${story.metric1}
· ${story.metric2}

${story.detail}

I mention it because the profile looks similar to ${p[P.company]}'s situation from the outside. Could be wrong — but if ${pain1} is on your critical path, it might be worth 20 minutes to compare notes.

— Fedor Lipskerov, PhD
Northwind Bio | AI Bioprocess Digital Twin`;

  return { subject, body };
}

// ── Touch 5: Soft ask or graceful close ──────────────────────────────────────
function touch5(p) {
  const first    = firstName(p[P.full_name]);
  const company  = p[P.company];
  const warmScore = parseInt(p[P.warm_score], 10);
  const pain1    = p[P.pain_1];
  const channel  = p[P.channel];

  const subject = warmScore >= 70
    ? `15 minutes — bioprocess digital twin for ${company}?`
    : `Closing the loop, ${first}`;

  const body = warmScore >= 70
    ? `Hi ${first},

I've sent a few notes over the past few weeks — I'll keep this one short.

If ${pain1} is something ${company} is actively working on, I think 15 minutes would be enough to show you whether Northwind Bio is worth a longer look. No deck, just a live walkthrough of a process that maps to yours.

If the timing isn't right, completely understood — I'll keep you on our radar and reach out again when we have something more directly relevant.

${channel === 'linkedin' ? "Feel free to connect on LinkedIn if that\u2019s easier." : "Happy to schedule something here or on LinkedIn \u2014 whichever is easier."}

— Fedor Lipskerov, PhD
Northwind Bio | ${ICP.value_prop}`
    : `Hi ${first},

I've reached out a few times over the past few weeks about how Northwind Bio helps bioprocess teams tackle ${pain1} — I'll close the loop here.

If the timing isn't right or it's not a fit, no hard feelings at all. I'll keep ${company} in mind and reach back out if we have a case study or development that's directly relevant to your work.

If you ever want to pick this up, my inbox is open.

Best,
Fedor Lipskerov, PhD
Northwind Bio | AI Bioprocess Digital Twin`;

  return { subject, body };
}

// ── Sequence orchestration ───────────────────────────────────────────────────
const TOUCH_FNS = [touch1, touch2, touch3, touch4, touch5];

function buildSequence(profile, baseDate) {
  return TOUCH_FNS.map((fn, i) => {
    const { subject, body } = fn(profile);
    const scheduledDate = addDays(baseDate, CADENCE[i]);
    return { touchNum: i + 1, scheduledDate, subject, body };
  });
}

function renderMd(profile, touch, email) {
  const preview = touch.body.replace(/\n/g, ' ').slice(0, 120);
  const toField = email
    ? `${profile[P.full_name]} <${email}>`
    : `${profile[P.full_name]} — no email on file`;
  return `---
lead_id:       ${profile[P.lead_id]}
touch:         ${touch.touchNum}
scheduled:     ${touch.scheduledDate}
persona:       ${profile[P.persona]}
icp_tag:       ${profile[P.icp_tag]}
warm_score:    ${profile[P.warm_score]}
best_channel:  ${profile[P.channel]}
ideal_send:    ${profile[P.send_time]}
subject:       ${touch.subject}
---

**To:** ${toField}
**Subject:** ${touch.subject}

---

${touch.body}

---
*Preview (120 chars):* ${preview}
`;
}

// One row per touch — full body + all tracking columns
function emailLogRow(profile, touch) {
  return [
    profile[P.lead_id],                          // A  lead_id
    touch.touchNum,                               // B  touch_number
    touch.scheduledDate,                          // C  sent_at
    touch.subject,                                // D  subject_line
    `Subject: ${touch.subject}\n\n${touch.body}`, // E  email_body (full text)
    'FALSE',                                      // F  opened
    0,                                            // G  open_count
    'FALSE',                                      // H  clicked
    'FALSE',                                      // I  replied
    '',                                           // J  reply_sentiment
    '',                                           // K  reply_summary
    'await_open',                                 // L  next_action
    'FALSE',                                      // M  human_reviewed
    'scheduled',                                  // N  status
  ];
}

// ── Main ─────────────────────────────────────────────────────────────────────
async function run() {
  console.log('✉️  Phase 3 — Email Sequence Generation');
  console.log(`   Min warm_score: ${MIN_WARM}  |  Dry run: ${DRY_RUN}\n`);

  // 1. Build lead_id → email lookup from Lead Master
  const leadRows = await sheets.readRows('leads');
  const emailByLeadId = {};
  // leadRows[0] is the header; data starts at [1]
  leadRows.slice(1).forEach(r => {
    const id    = r[0]; // lead_id col
    const email = r[7]; // email col (from import-clay.js COL layout)
    if (id && email) emailByLeadId[id] = email;
  });
  console.log(`   Email lookup built: ${Object.keys(emailByLeadId).length} addresses from Lead Master`);

  // 2. Read profiles
  const allRows = await sheets.readRows('profiles');
  if (!allRows.length) { console.log('⚠️  No rows in Person Profiles.'); return; }

  const [header, ...dataRows] = allRows;
  console.log(`   ${dataRows.length} profiles in Person Profiles`);

  // 2. Filter by warm_score
  const qualified = dataRows.filter(r => parseInt(r[P.warm_score], 10) >= MIN_WARM);
  console.log(`   ${qualified.length} profiles with warm_score ≥ ${MIN_WARM}\n`);

  if (!qualified.length) { console.log('⚠️  No profiles meet the warm_score threshold.'); return; }

  const today    = new Date().toISOString().slice(0, 10);
  const logRows  = [];
  let   filesWritten = 0;

  // 3. Generate sequences
  for (const profile of qualified) {
    const leadId  = profile[P.lead_id];
    const name    = profile[P.full_name];
    const persona = profile[P.persona];

    console.log(`\n📧 ${leadId} — ${name} (${persona}, warm=${profile[P.warm_score]})`);

    const sequence = buildSequence(profile, today);

    for (const touch of sequence) {
      const filename = `${leadId}_touch${touch.touchNum}.md`;
      const filepath = path.join(SEQ_DIR, filename);
      const email    = emailByLeadId[leadId] || '';
      const md       = renderMd(profile, touch, email);

      if (!DRY_RUN) {
        fs.writeFileSync(filepath, md, 'utf8');
        filesWritten++;
      }

      console.log(`   Touch ${touch.touchNum} [Day ${CADENCE[touch.touchNum - 1] + 1}]  ${touch.scheduledDate}  "${touch.subject.slice(0, 55)}${touch.subject.length > 55 ? '…' : ''}"`);
    }

    // One Sheet row per touch (5 rows per lead)
    sequence.forEach(touch => logRows.push(emailLogRow(profile, touch)));
  }

  // 4. Log to Email Conversations tab — one row per touch, full body in email_body col
  const EMAIL_HEADER = [
    'lead_id', 'touch_number', 'sent_at', 'subject_line', 'email_body',
    'opened', 'open_count', 'clicked', 'replied', 'reply_sentiment',
    'reply_summary', 'next_action', 'human_reviewed', 'status',
  ];

  if (DRY_RUN) {
    console.log('\n📋 DRY RUN — no files written, no Sheet rows added.');
    console.log(`   Would write ${qualified.length * 5} .md files → sequences/`);
    console.log(`   Would log   ${logRows.length} row(s) → Email Conversations (1 per lead)\n`);
    console.log('Sample Touch 1 full text:\n');
    const sample = buildSequence(qualified[0], today)[0];
    console.log(`Subject: ${sample.subject}\n\n${sample.body}`);
    return;
  }

  // Write header only if tab is empty
  const existingEmails = await sheets.readRows('emails');
  const rowsToWrite    = existingEmails.length === 0
    ? [EMAIL_HEADER, ...logRows]
    : logRows;

  await sheets.appendRows('emails', rowsToWrite);

  // 5. Summary
  console.log(`\n📊 Summary`);
  console.log(`   Sequences generated: ${qualified.length} leads × 5 touches`);
  console.log(`   .md files written:   ${filesWritten}  →  sequences/`);
  console.log(`   Sheet rows logged:   ${logRows.length} (1 per touch)  →  "Email Conversations"`);
  console.log(`\n   Columns: lead_id | touch_number | sent_at | subject_line | email_body | opened … status`);
  console.log(`   Cadence: Day 1 → Day 4 → Day 8 → Day 14 → Day 21`);
  console.log(`\n✅ Done`);
}

run().catch(console.error);
