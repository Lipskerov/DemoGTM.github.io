// phase4-schedule-meeting.js
// Reads a lead's profile + email thread, generates scheduling materials,
// saves to meetings/[lead_id]_scheduling.md, and logs to "Meetings Pipeline".
//
// Usage: node phase4-schedule-meeting.js [lead_id]   (default: L001)
//
// Plugins:
//   sales-calls                  → slot generation, calendar template, timezone logic
//   lead-nurture-orchestration   → reminder emails, deal-stage scaffolding

require('dotenv').config();
const fs     = require('fs');
const path   = require('path');
const sheets = require('./sheets.js');

const LEAD_ID    = process.argv[2] || 'L001';
const MEETINGS   = path.join(__dirname, 'meetings');
fs.mkdirSync(MEETINGS, { recursive: true });

// Profile column indexes (phase2-enrich-profiles.js)
const P = {
  lead_id: 0, full_name: 1, company: 2, title: 3, icp_tag: 4, icp_score: 5,
  persona:  6, pain_1: 7,  pain_2: 8, pain_3: 9, motivations: 10,
  tech_stack: 11, post_1: 12, post_2: 13, pub_ref: 14,
  warm_score: 15, hook_1: 16, hook_2: 17, channel: 18, send_time: 19,
  comp_tools: 20, enriched_at: 21,
};

// Lead Master column indexes (import-clay.js)
const L = {
  lead_id: 0, full_name: 1, first_name: 2, last_name: 3,
  title: 4, company: 5, domain: 6, email: 7, email_conf: 8,
  linkedin_url: 9, icp_tag: 10, icp_score: 11, vertical: 12,
  company_size: 13, location: 14,
};

// Email Conversations column indexes (phase3)
const E = {
  lead_id: 0, touch_number: 1, sent_at: 2, subject_line: 3, preview: 4,
  opened: 5, open_count: 6, clicked: 7, replied: 8, reply_sentiment: 9,
  reply_summary: 10, next_action: 11, human_reviewed: 12, status: 13,
};

// ── Timezone helpers ──────────────────────────────────────────────────────────

// Map timezone abbreviation → UTC offset (standard time)
const TZ_OFFSET = {
  'ET': -5, 'EST': -5, 'EDT': -4,
  'CT': -6, 'CST': -6, 'CDT': -5,
  'MT': -7, 'MST': -7, 'MDT': -6,
  'PT': -8, 'PST': -8, 'PDT': -7,
  'GMT': 0, 'BST': 1,
  'CET': 1, 'CEST': 2,
  'IST': 5.5,
  'SGT': 8,
  'AEST': 10, 'AEDT': 11,
};

function parseIdealSendTime(sendTimeStr) {
  // e.g. "Tuesday 9:00 AM ET" → { hour: 9, tzAbbr: 'ET', tzLabel: 'ET' }
  if (!sendTimeStr) return { hour: 9, minute: 0, tzAbbr: 'ET', tzLabel: 'ET' };
  const m = sendTimeStr.match(/(\d+):(\d+)\s*(AM|PM)\s*(\w+)/i);
  if (!m) return { hour: 9, minute: 0, tzAbbr: 'ET', tzLabel: 'ET' };
  let hour = parseInt(m[1], 10);
  const min  = parseInt(m[2], 10);
  const ampm = m[3].toUpperCase();
  const tz   = m[4].toUpperCase();
  if (ampm === 'PM' && hour !== 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return { hour, minute: min, tzAbbr: tz, tzLabel: tz };
}

// Return next N occurrences of weekdays (Mon=1..Fri=5) from a base date
function nextWeekdays(baseDate, count, preferredDays = [2, 4, 2]) {
  // preferredDays: 1=Mon 2=Tue 3=Wed 4=Thu 5=Fri (repeat pattern)
  const results = [];
  const d = new Date(baseDate);
  d.setDate(d.getDate() + 1); // start from tomorrow
  let attempts = 0;
  while (results.length < count && attempts < 60) {
    const dow = d.getDay(); // 0=Sun 6=Sat
    const target = preferredDays[results.length];
    if (dow === target) results.push(new Date(d));
    d.setDate(d.getDate() + 1);
    attempts++;
  }
  return results;
}

function formatSlot(date, hour, minute, tzLabel) {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const days   = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const h12    = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const ampm   = hour >= 12 ? 'PM' : 'AM';
  const mm     = String(minute).padStart(2, '0');
  return `${days[date.getDay()]}, ${months[date.getMonth()]} ${date.getDate()} · ${h12}:${mm} ${ampm} ${tzLabel}`;
}

function isoDate(date) {
  return date.toISOString().slice(0, 10);
}

// ── Document generators ───────────────────────────────────────────────────────

function schedulingEmail(lead, profile, emailThread, slots, tzLabel) {
  const first   = (profile?.[P.full_name] || lead?.[L.full_name] || '').split(' ')[0];
  const company = profile?.[P.company]  || lead?.[L.company]  || 'your company';
  const pain1   = profile?.[P.pain_1]   || 'bioprocess scale-up';
  const email   = lead?.[L.email]       || '';

  // Pull most recent reply context if available
  const replied = emailThread.filter(r => r[E.replied] === 'TRUE');
  const lastReply = replied.length
    ? `Following your reply — glad it resonated.`
    : emailThread.length
      ? `I've reached out a couple of times about how Northwind Bio helps teams tackle ${pain1}.`
      : `I've been following up on our earlier conversation.`;

  const slotLines = slots.map((s, i) => `· Option ${i + 1}: ${s}`).join('\n');

  return `**SCHEDULING EMAIL**
To: ${first} ${email ? `<${email}>` : ''}
Subject: 30-min demo — Northwind Bio × ${company}

---

Hi ${first},

${lastReply}

Would love to show you a 30-minute live demo of Northwind Bio's bioprocess digital twin — specifically how it maps to ${pain1}. No slides, just a live walkthrough of a process that mirrors ${company}'s context.

Three options — happy to work around your calendar:

${slotLines}

Just reply with the one that works, or suggest another time and I'll make it happen.

— Fedor Lipskerov, PhD
Northwind Bio | AI Bioprocess Digital Twin
70% fewer experiments, faster scale-up, consistent quality`;
}

function calendarInvite(lead, profile, slots, tzLabel) {
  const full    = profile?.[P.full_name] || lead?.[L.full_name] || '';
  const company = profile?.[P.company]  || lead?.[L.company]  || '';
  const pain1   = profile?.[P.pain_1]   || 'bioprocess scale-up';
  const email   = lead?.[L.email]       || '[email]';
  const slot1   = slots[0] || '[TBD]';

  return `**CALENDAR INVITE TEMPLATE**
Title:    Northwind Bio Demo — ${full} / ${company}
When:     ${slot1}
Duration: 30 minutes
Location: [ZOOM_LINK_PENDING]
Guests:   ${email}, you@northwindbio.example

---

Hi ${full.split(' ')[0]},

Looking forward to our 30-minute demo call.

**Agenda:**
1. 5 min  — Your context: current process stage, where ${pain1} shows up
2. 15 min — Live walkthrough: Northwind Bio digital twin on a comparable bioprocess
3. 10 min — Q&A + fit assessment

**Zoom:** [ZOOM_LINK_PENDING]
(Link will be sent 24h before the call)

**Before we meet (optional):**
If you have a process schematic, DOE data, or any batch records you'd like me to reference during the demo, feel free to share — it makes the walkthrough much more specific.

— Fedor Lipskerov, PhD
Northwind Bio | you@northwindbio.example`;
}

function reminder24h(lead, profile, slot, tzLabel) {
  const first   = (profile?.[P.full_name] || lead?.[L.full_name] || '').split(' ')[0];
  const company = profile?.[P.company]  || lead?.[L.company]  || '';
  const email   = lead?.[L.email]       || '[email]';

  return `**24-HOUR REMINDER**
To: ${first} <${email}>
Subject: Tomorrow — Northwind Bio demo (${slot})

---

Hi ${first},

Just a quick reminder — we have our 30-minute Northwind Bio demo tomorrow:

📅 ${slot}
🔗 [ZOOM_LINK_PENDING]

If anything has come up and you need to reschedule, just reply and I'll sort it.

See you tomorrow.

— Fedor Lipskerov, PhD
Northwind Bio`;
}

function reminder1h(lead, profile, slot, tzLabel) {
  const first = (profile?.[P.full_name] || lead?.[L.full_name] || '').split(' ')[0];
  const email = lead?.[L.email]       || '[email]';

  return `**1-HOUR REMINDER**
To: ${first} <${email}>
Subject: Starting in 1 hour — Northwind Bio demo

---

Hi ${first},

Our call starts in about an hour:

📅 ${slot}
🔗 [ZOOM_LINK_PENDING]

No prep needed — just show up and we'll make the 30 minutes count.

— Fedor Lipskerov, PhD
Northwind Bio`;
}

// ── Meetings tab row ──────────────────────────────────────────────────────────

function meetingRow(lead, profile, slot1String) {
  const scheduledAt = slot1String || 'TBD';
  const timezone    = profile?.[P.send_time] || lead?.[L.location] || '';
  return [
    LEAD_ID,             // lead_id
    'demo',              // meeting_type
    scheduledAt,         // scheduled_at (human-readable, avoids Sheets serial conversion)
    30,                  // duration_min
    timezone,            // timezone (full send_time string carries the tz)
    'PENDING',           // zoom_link
    'FALSE',             // reminder_24h_sent
    'FALSE',             // reminder_1h_sent
    'pending',           // outcome
    'FALSE',             // no_show
    'discovery',         // deal_stage
    'confirm_calendar_invite', // next_step
  ];
}

// ── Main ─────────────────────────────────────────────────────────────────────

async function run() {
  console.log(`📅 Phase 4 — Meeting Scheduling  (${LEAD_ID})\n`);

  // 1. Read Lead Master — always needed for email address
  const leadRows = await sheets.readRows('leads');
  const lead = leadRows.slice(1).find(r => r[L.lead_id] === LEAD_ID) || null;
  if (!lead) {
    console.log(`⚠️  ${LEAD_ID} not found in Lead Master.`);
    process.exit(1);
  }
  console.log(`   Lead Master:   ${lead[L.full_name]} · ${lead[L.company]} · ${lead[L.email] || 'no email'}`);

  // 2. Read profile — may not exist if icp_score < 60
  const profileRows = await sheets.readRows('profiles');
  const profile = profileRows.slice(1).find(r => r[P.lead_id] === LEAD_ID) || null;
  if (profile) {
    console.log(`   Profile:       persona=${profile[P.persona]}  warm=${profile[P.warm_score]}  tz="${profile[P.send_time]}"`);
  } else {
    console.log(`   Profile:       not found — using Lead Master data only`);
  }

  // 3. Read email thread
  const emailRows  = await sheets.readRows('emails');
  const emailThread = emailRows.slice(1).filter(r => r[E.lead_id] === LEAD_ID);
  console.log(`   Email thread:  ${emailThread.length} touches on file`);

  // 4. Compute timezone + proposed slots
  const sendTimeStr = profile?.[P.send_time] || 'Tuesday 9:00 AM ET';
  const { hour, minute, tzLabel } = parseIdealSendTime(sendTimeStr);
  const today    = new Date();
  const slotDates = nextWeekdays(today, 3, [2, 4, 2]); // Tue · Thu · Tue
  const slotStrings = slotDates.map(d => formatSlot(d, hour, minute, tzLabel));

  console.log(`\n   Proposed slots (${tzLabel}):`);
  slotStrings.forEach((s, i) => console.log(`   · Option ${i + 1}: ${s}`));

  // 5. Generate documents
  const docs = {
    scheduling_email: schedulingEmail(lead, profile, emailThread, slotStrings, tzLabel),
    calendar_invite:  calendarInvite(lead, profile, slotStrings, tzLabel),
    reminder_24h:     reminder24h(lead, profile, slotStrings[0], tzLabel),
    reminder_1h:      reminder1h(lead, profile, slotStrings[0], tzLabel),
  };

  // 6. Write combined markdown file
  const md = `# Meeting Scheduling Pack — ${LEAD_ID}
Generated: ${new Date().toISOString().slice(0, 10)}
Lead:      ${lead[L.full_name]} · ${lead[L.company]}
Timezone:  ${tzLabel}  (${sendTimeStr})

---

## 1. Scheduling Email

${docs.scheduling_email}

---

## 2. Calendar Invite Template

${docs.calendar_invite}

---

## 3. 24-Hour Reminder

${docs.reminder_24h}

---

## 4. 1-Hour Reminder

${docs.reminder_1h}

---

## Proposed Slots

| # | Slot | Timezone |
|---|------|----------|
${slotStrings.map((s, i) => `| ${i + 1} | ${s} | ${tzLabel} |`).join('\n')}

## Meeting Log Entry

| Field | Value |
|---|---|
| lead_id | ${LEAD_ID} |
| meeting_type | demo |
| scheduled_at | ${slotStrings[0] || 'TBD'} |
| duration_min | 30 |
| timezone | ${sendTimeStr} |
| zoom_link | PENDING |
| reminder_24h_sent | FALSE |
| reminder_1h_sent | FALSE |
| outcome | pending |
| no_show | FALSE |
| deal_stage | discovery |
| next_step | confirm_calendar_invite |
`;

  const mdPath = path.join(MEETINGS, `${LEAD_ID}_scheduling.md`);
  fs.writeFileSync(mdPath, md, 'utf8');
  console.log(`\n   Written: meetings/${LEAD_ID}_scheduling.md`);

  // 7. Append to Meetings Pipeline tab
  const MEETING_HEADER = [
    'lead_id','meeting_type','scheduled_at','duration_min','timezone',
    'zoom_link','reminder_24h_sent','reminder_1h_sent','outcome',
    'no_show','deal_stage','next_step',
  ];
  const existingMeetings = await sheets.readRows('meetings');
  const row = meetingRow(lead, profile, slotStrings[0]);
  const rowsToWrite = existingMeetings.length === 0
    ? [MEETING_HEADER, row]
    : [row];

  await sheets.appendRows('meetings', rowsToWrite);

  console.log(`   Logged:  "Meetings Pipeline" tab`);
  console.log(`\n✅ Done — ${LEAD_ID} scheduling pack complete`);
}

run().catch(console.error);
