// make-slides.js — generates slides-ph4-ph5.pptx
// Run: node make-slides.js

const PptxGenJS = require('pptxgenjs');
const pptx = new PptxGenJS();

// ── Slide dimensions: 16:9 (10 × 5.625 inches default) ──
pptx.layout = 'LAYOUT_WIDE'; // 13.33 × 7.5 inches

// ── Design tokens ──
const C = {
  blue:      '1C1CB8',
  blueMid:   '2525CC',
  blueDeep:  '0D0D55',
  white:     'FFFFFF',
  amber:     'F59E0B',
  amberDim:  'F59E0B',
  pink:      'EC4899',
  teal:      '00C9A7',
  purple:    'C4B5FD',
  dimText:   'AAAACC',    // muted white on blue
  bodyText:  'E0E0FF',    // body copy on blue
  cardBg:    '242484',    // slightly lighter blue for cards
  cardBg2:   '1a1a7a',
  whiteFg:   '1A1A6E',    // navy text on white
  white85:   'D9D9FF',
};

const FONT = 'Calibri'; // universally available on Mac/PC

// Helper: thin separator line
function hRule(slide, y) {
  slide.addShape(pptx.ShapeType.rect, {
    x: 0.4, y, w: 12.53, h: 0.01,
    fill: { color: 'FFFFFF', transparency: 80 },
    line: { color: 'FFFFFF', width: 0, transparency: 100 },
  });
}

// Helper: solid filled rounded rect card
function card(slide, opts) {
  const { x, y, w, h, color = C.cardBg, radius = 0.08, alpha = 0 } = opts;
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h,
    rectRadius: radius,
    fill: { color, transparency: alpha },
    line: { color: 'FFFFFF', width: 0.5, transparency: 75 },
  });
}

// Helper: metric cell (white bg)
function metricCell(slide, x, y, w, h, num, lbl, color) {
  slide.addShape(pptx.ShapeType.rect, {
    x, y, w, h,
    fill: { color: C.white },
    line: { color: 'E8EAF6', width: 0.75 },
  });
  slide.addText(num, {
    x, y: y + 0.06, w, h: h * 0.55,
    align: 'center', valign: 'bottom',
    fontSize: 26, bold: true, color,
    fontFace: FONT, charSpacing: -1,
  });
  slide.addText(lbl.toUpperCase(), {
    x, y: y + h * 0.58, w, h: h * 0.38,
    align: 'center', valign: 'top',
    fontSize: 6.5, bold: true, color: '999999',
    fontFace: FONT, charSpacing: 1,
  });
}

// ══════════════════════════════════════════════════════════════
// SLIDE 1 — Demo Scheduling Engine
// ══════════════════════════════════════════════════════════════
const s1 = pptx.addSlide();

// Background gradient simulation — deep blue fill
s1.background = { color: C.blue };

// Accent glow (top-right ellipse decoration — shape with low opacity)
s1.addShape(pptx.ShapeType.ellipse, {
  x: 9.5, y: -0.8, w: 5, h: 3.5,
  fill: { color: '3535E8', transparency: 70 },
  line: { color: '3535E8', width: 0, transparency: 100 },
});

// ── Badge ──
s1.addShape(pptx.ShapeType.roundRect, {
  x: 0.4, y: 0.22, w: 3.6, h: 0.28,
  rectRadius: 0.14,
  fill: { color: C.amber, transparency: 82 },
  line: { color: C.amber, width: 0.75, transparency: 40 },
});
s1.addText('📅  PHASE 4 · DEMO SCHEDULING ENGINE', {
  x: 0.4, y: 0.22, w: 3.6, h: 0.28,
  align: 'center', valign: 'middle',
  fontSize: 7, bold: true, color: C.amber,
  fontFace: FONT, charSpacing: 1.2,
});

// ── Title ──
s1.addText('Timezone-Aware Demo Scheduling', {
  x: 0.4, y: 0.57, w: 9.5, h: 0.42,
  fontSize: 22, bold: true, color: C.white,
  fontFace: FONT, charSpacing: -0.5,
});
s1.addText('From Slot Logic to Auto-Generated Meet Links', {
  x: 0.4, y: 0.97, w: 9.5, h: 0.34,
  fontSize: 16, bold: true, color: C.amber,
  fontFace: FONT,
});

// Slide number
s1.addText('01 / 02', {
  x: 11.5, y: 0.3, w: 1.6, h: 0.25,
  align: 'right', fontSize: 9, color: C.dimText, fontFace: FONT,
});

// ── Metrics Row ──
const mY = 1.38, mH = 0.72;
const mW = 2.0, mGap = 0.08;
const mColors = [C.amber, C.amber, C.amber, C.amber];
const metrics = [
  ['15', 'TZ Mappings'],
  ['3', 'Proposed Slots'],
  ['4', 'Auto-Gen Docs'],
  ['30', 'Min Demo Default'],
];
metrics.forEach(([num, lbl], i) => {
  metricCell(s1, 0.4 + i * (mW + mGap), mY, mW, mH, num, lbl, C.amber);
});

hRule(s1, 2.18);

// ── 3 column layout ──
// Col 1: x=0.4, w=3.9  — How It Works + TZ Tags
// Col 2: x=4.5, w=4.5  — 4 Docs + Code + Chain
// Col 3: x=9.15, w=4.1 — Google Meet API details

const bodyY = 2.28;
const bodyH = 4.5;

// ── COL 1: How It Works ──
card(s1, { x: 0.4, y: bodyY, w: 3.9, h: 3.1, color: C.cardBg });
s1.addText('HOW IT WORKS — SYSTEM LOGIC', {
  x: 0.55, y: bodyY + 0.1, w: 3.6, h: 0.22,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});

const steps = [
  ['1', 'Reads ideal_send_time from Profiles tab', '"Tuesday 9:00 AM ET"'],
  ['2', 'Regex parses hour, AM/PM, timezone abbreviation', ''],
  ['3', 'Walks forward Tue → Thu → Tue pattern', ''],
  ['4', 'Skips weekends automatically', 'Exception: IST (Sunday included)'],
  ['5', 'Outputs formatted local-time slot', '"Thursday, Mar 6 · 9:00 AM ET"'],
];

steps.forEach(([num, main, sub], i) => {
  const sy = bodyY + 0.42 + i * 0.52;
  // Step circle
  s1.addShape(pptx.ShapeType.ellipse, {
    x: 0.55, y: sy, w: 0.22, h: 0.22,
    fill: { color: C.amber }, line: { color: C.amber, width: 0 },
  });
  s1.addText(num, {
    x: 0.55, y: sy, w: 0.22, h: 0.22,
    align: 'center', valign: 'middle',
    fontSize: 7, bold: true, color: C.white, fontFace: FONT,
  });
  s1.addText(main, {
    x: 0.85, y: sy, w: 3.3, h: 0.22,
    fontSize: 9.5, color: C.bodyText, fontFace: FONT,
  });
  if (sub) {
    s1.addText(sub, {
      x: 0.85, y: sy + 0.2, w: 3.3, h: 0.18,
      fontSize: 8, color: C.dimText, fontFace: FONT, italic: true,
    });
  }
});

// TZ Tags card
card(s1, { x: 0.4, y: bodyY + 3.2, w: 3.9, h: 1.2, color: C.cardBg });
s1.addText('TIMEZONE COVERAGE — 15 MAPPINGS', {
  x: 0.55, y: bodyY + 3.3, w: 3.6, h: 0.2,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});
const tzList = ['ET','EDT','CT','CST','MT','PT','PST','GMT','BST','CET','CEST','IST','SGT','AEST','AEDT'];
const tzPerRow = 8;
tzList.forEach((tz, i) => {
  const col = i % tzPerRow;
  const row = Math.floor(i / tzPerRow);
  const tx = 0.55 + col * 0.48;
  const ty = bodyY + 3.58 + row * 0.32;
  s1.addShape(pptx.ShapeType.roundRect, {
    x: tx, y: ty, w: 0.44, h: 0.22,
    rectRadius: 0.03,
    fill: { color: C.amber, transparency: 85 },
    line: { color: C.amber, width: 0.5, transparency: 50 },
  });
  s1.addText(tz, {
    x: tx, y: ty, w: 0.44, h: 0.22,
    align: 'center', valign: 'middle',
    fontSize: 7, bold: true, color: C.amber, fontFace: FONT,
  });
});

// ── COL 2: 4 Documents ──
card(s1, { x: 4.45, y: bodyY, w: 4.4, h: 1.75, color: C.cardBg });
s1.addText('4 DOCUMENTS AUTO-CREATED PER LEAD', {
  x: 4.6, y: bodyY + 0.1, w: 4.1, h: 0.2,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});

const docs = [
  ['①', 'Scheduling email', '— pain-anchored intro + 3 timezone-adjusted slots'],
  ['②', 'Calendar invite', '— 30-min agenda + Meet/Zoom placeholder'],
  ['③', '24-hour reminder', '— join link + reschedule option'],
  ['④', '1-hour reminder', '— condensed, "no prep needed"'],
];
docs.forEach(([num, title, desc], i) => {
  const dy = bodyY + 0.38 + i * 0.32;
  s1.addText(num, { x: 4.6, y: dy, w: 0.22, h: 0.22, fontSize: 9, bold: true, color: C.amber, fontFace: FONT });
  s1.addText(title, { x: 4.85, y: dy, w: 1.2, h: 0.22, fontSize: 9.5, bold: true, color: C.white, fontFace: FONT });
  s1.addText(desc, { x: 6.08, y: dy, w: 2.7, h: 0.22, fontSize: 9, color: C.dimText, fontFace: FONT });
});
s1.addText('Saved → meetings/{LEAD_ID}_scheduling.md  ·  Logged → "Meetings Pipeline" tab', {
  x: 4.6, y: bodyY + 1.67, w: 4.1, h: 0.18,
  fontSize: 7.5, color: C.dimText, fontFace: FONT, italic: true,
});

// Code box
card(s1, { x: 4.45, y: bodyY + 1.85, w: 4.4, h: 1.55, color: '0a0a35' });
s1.addText('INTEGRATION — Google Calendar API → Meet Auto-Inject', {
  x: 4.6, y: bodyY + 1.95, w: 4.1, h: 0.2,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});
const codeLines = [
  { text: '// calendar.events.insert() + conferenceDataVersion: 1', color: 'F59E0B', alpha: 50 },
  { text: 'const event = {', color: C.bodyText },
  { text: "  summary: `Northwind Bio Demo — ${full} / ${company}`,", color: C.purple },
  { text: "  start:   { dateTime: slot1.toISOString() },", color: C.purple },
  { text: "  conferenceData: { createRequest: { requestId: LEAD_ID } }", color: C.purple },
  { text: '};', color: C.bodyText },
  { text: 'const meetLink = res.data.conferenceData.entryPoints[0].uri;', color: '3B82F6' },
  { text: '// → meet.google.com/xyz-abcd — injected into all 4 docs', color: C.dimText },
];
codeLines.forEach((line, i) => {
  s1.addText(line.text, {
    x: 4.6, y: bodyY + 2.22 + i * 0.155,
    w: 4.15, h: 0.155,
    fontSize: 7.5, color: line.color || C.bodyText,
    fontFace: 'Courier New',
  });
});

// System Effect Chain
card(s1, { x: 4.45, y: bodyY + 3.5, w: 4.4, h: 0.88, color: C.cardBg });
s1.addText('SYSTEM EFFECT', {
  x: 4.6, y: bodyY + 3.6, w: 4.1, h: 0.18,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});
const chain = ['Slot Proposal', 'Booking', 'Meet Link', 'Invite Sent', 'Reminders'];
chain.forEach((node, i) => {
  const cx = 4.6 + i * 0.84;
  s1.addShape(pptx.ShapeType.roundRect, {
    x: cx, y: bodyY + 3.85, w: 0.72, h: 0.22,
    rectRadius: 0.04,
    fill: { color: 'FFFFFF', transparency: 88 },
    line: { color: 'FFFFFF', width: 0.5, transparency: 65 },
  });
  s1.addText(node, {
    x: cx, y: bodyY + 3.85, w: 0.72, h: 0.22,
    align: 'center', valign: 'middle',
    fontSize: 6.5, bold: true, color: C.white, fontFace: FONT,
  });
  if (i < chain.length - 1) {
    s1.addText('→', {
      x: cx + 0.73, y: bodyY + 3.85, w: 0.1, h: 0.22,
      align: 'center', valign: 'middle',
      fontSize: 9, color: C.dimText, fontFace: FONT,
    });
  }
});

// ── COL 3: Google Meet API details ──
card(s1, { x: 9.0, y: bodyY, w: 4.1, h: 4.38, color: C.cardBg });
s1.addText('GOOGLE MEET REST API', {
  x: 9.15, y: bodyY + 0.1, w: 3.8, h: 0.22,
  fontSize: 7, bold: true, color: C.amber, fontFace: FONT, charSpacing: 1,
});
s1.addShape(pptx.ShapeType.roundRect, {
  x: 10.6, y: bodyY + 0.1, w: 1.2, h: 0.22,
  rectRadius: 0.06,
  fill: { color: C.amber, transparency: 78 },
  line: { color: C.amber, width: 0.5, transparency: 45 },
});
s1.addText('NEXT 30 DAYS', {
  x: 10.6, y: bodyY + 0.1, w: 1.2, h: 0.22,
  align: 'center', valign: 'middle',
  fontSize: 6.5, bold: true, color: C.amber, fontFace: FONT, charSpacing: 0.8,
});

const apiPoints = [
  ['Placeholder', 'ZOOM_LINK_PENDING in all 4 docs'],
  ['Integration', 'calendar.events.insert()'],
  ['Parameter', 'conferenceDataVersion: 1'],
  ['Returns', 'conferenceData.entryPoints[0].uri'],
  ['Output', 'meet.google.com/xyz-abcd'],
  ['Timing', 'Fires on booking confirmation only'],
  ['Side effect', 'Google auto-sends attendee invite'],
];
apiPoints.forEach(([label, value], i) => {
  const ay = bodyY + 0.44 + i * 0.44;
  s1.addText(label, {
    x: 9.15, y: ay, w: 1.2, h: 0.22,
    fontSize: 8, bold: true, color: C.dimText, fontFace: FONT,
  });
  s1.addText(value, {
    x: 10.38, y: ay, w: 2.55, h: 0.22,
    fontSize: 9, color: C.bodyText, fontFace: FONT,
    fontFace: i <= 4 ? 'Courier New' : FONT,
  });
});

// Vertical dividers between columns
s1.addShape(pptx.ShapeType.line, {
  x: 4.38, y: bodyY, w: 0, h: bodyH,
  line: { color: 'FFFFFF', width: 0.5, transparency: 80 },
});
s1.addShape(pptx.ShapeType.line, {
  x: 8.92, y: bodyY, w: 0, h: bodyH,
  line: { color: 'FFFFFF', width: 0.5, transparency: 80 },
});

// ── Speaker Note ──
s1.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 6.85, w: 12.53, h: 0.45,
  fill: { color: 'FFFFFF', transparency: 92 },
  line: { color: 'FFFFFF', width: 0, transparency: 100 },
});
s1.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 6.85, w: 0.04, h: 0.45,
  fill: { color: 'FFFFFF', transparency: 50 },
  line: { color: 'FFFFFF', width: 0, transparency: 100 },
});
s1.addText('"This isn\'t manual scheduling. It\'s deterministic slot generation tied to timezone intelligence and automated meeting creation. The rep never thinks about timezones, formatting, or reminder flows. It\'s one command."', {
  x: 0.55, y: 6.85, w: 12.3, h: 0.45,
  valign: 'middle', fontSize: 8, color: C.dimText, fontFace: FONT, italic: true,
});


// ══════════════════════════════════════════════════════════════
// SLIDE 2 — Intelligence Brief Engine
// ══════════════════════════════════════════════════════════════
const s2 = pptx.addSlide();
s2.background = { color: C.blue };

// Accent glow
s2.addShape(pptx.ShapeType.ellipse, {
  x: 9.5, y: -0.8, w: 5, h: 3.5,
  fill: { color: 'CC2288', transparency: 80 },
  line: { color: 'CC2288', width: 0, transparency: 100 },
});

// ── Badge ──
s2.addShape(pptx.ShapeType.roundRect, {
  x: 0.4, y: 0.22, w: 3.7, h: 0.28,
  rectRadius: 0.14,
  fill: { color: C.pink, transparency: 82 },
  line: { color: C.pink, width: 0.75, transparency: 40 },
});
s2.addText('📋  PHASE 5 · INTELLIGENCE BRIEF ENGINE', {
  x: 0.4, y: 0.22, w: 3.7, h: 0.28,
  align: 'center', valign: 'middle',
  fontSize: 7, bold: true, color: C.pink,
  fontFace: FONT, charSpacing: 1.2,
});

// ── Title ──
s2.addText('Intelligence Brief Engine —', {
  x: 0.4, y: 0.57, w: 9.5, h: 0.42,
  fontSize: 22, bold: true, color: C.white, fontFace: FONT, charSpacing: -0.5,
});
s2.addText('Zero Manual Meeting Prep', {
  x: 0.4, y: 0.97, w: 9.5, h: 0.34,
  fontSize: 16, bold: true, color: C.pink, fontFace: FONT,
});

s2.addText('02 / 02', {
  x: 11.5, y: 0.3, w: 1.6, h: 0.25,
  align: 'right', fontSize: 9, color: C.dimText, fontFace: FONT,
});

// ── Metrics Row + System Overview ──
const s2mY = 1.38;
const s2metrics = [
  ['8', 'Brief Sections'],
  ['5', 'Discovery Qs'],
  ['3', 'Objections'],
  ['3', 'Competitors'],
];
s2metrics.forEach(([num, lbl], i) => {
  metricCell(s2, 0.4 + i * (mW + mGap), s2mY, mW, mH, num, lbl, C.pink);
});

// System overview card (right of metrics)
card(s2, { x: 8.6, y: s2mY, w: 4.53, h: mH, color: C.cardBg });
s2.addText('SYSTEM OVERVIEW', {
  x: 8.75, y: s2mY + 0.06, w: 4.2, h: 0.18,
  fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 1,
});
const sysPoints = [
  'Reads all 4 Sheet tabs in parallel — Promise.all()',
  'Assembles 8-section structured markdown brief',
  'Fully algorithmic pain + ICP logic — no manual research',
];
sysPoints.forEach((pt, i) => {
  s2.addText('· ' + pt, {
    x: 8.75, y: s2mY + 0.3 + i * 0.135,
    w: 4.2, h: 0.135,
    fontSize: 8.5, color: C.bodyText, fontFace: FONT,
  });
});

hRule(s2, 2.18);

// ── 3 column layout: Pain Map + Discovery | Objections + Leverage ──
const s2bY = 2.28;

// ── PAIN MAP ──
card(s2, { x: 0.4, y: s2bY, w: 5.5, h: 1.35, color: C.cardBg });
s2.addText('🔴  PRE-CALL PAIN MAP — AUTO-PRIORITIZED  (Brief Section 3)', {
  x: 0.55, y: s2bY + 0.09, w: 5.2, h: 0.2,
  fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 0.8,
});

// Table headers
const tHdrs = ['Priority', 'Field', 'Source', 'Demo Anchor Instruction'];
const tX = [0.55, 1.62, 2.5, 3.2];
const tW = [1.0, 0.85, 0.68, 2.5];
tHdrs.forEach((h, i) => {
  s2.addText(h.toUpperCase(), {
    x: tX[i], y: s2bY + 0.33, w: tW[i], h: 0.18,
    fontSize: 6.5, bold: true, color: C.dimText, fontFace: FONT, charSpacing: 0.8,
  });
});
// separator
s2.addShape(pptx.ShapeType.line, {
  x: 0.55, y: s2bY + 0.53, w: 5.2, h: 0,
  line: { color: 'FFFFFF', width: 0.5, transparency: 70 },
});

const painRows = [
  ['🔴 Primary', 'pain_1', 'Ph 2 enrich', 'Open here. If they redirect → follow that thread — that\'s the real hook'],
  ['🟡 Secondary', 'pain_2', 'Ph 2 enrich', 'Downstream cost multiplier if primary persists'],
  ['🟢 Tertiary', 'pain_3', 'Ph 2 enrich', 'Strategic pressure — scale, fundraising, runway'],
];
painRows.forEach((row, i) => {
  const ry = s2bY + 0.6 + i * 0.25;
  s2.addText(row[0], { x: tX[0], y: ry, w: tW[0], h: 0.22, fontSize: 9.5, bold: true, color: C.white, fontFace: FONT });
  s2.addText(row[1], { x: tX[1], y: ry, w: tW[1], h: 0.22, fontSize: 8.5, color: C.purple, fontFace: 'Courier New' });
  s2.addText(row[2], { x: tX[2], y: ry, w: tW[2], h: 0.22, fontSize: 8, color: C.dimText, fontFace: FONT });
  s2.addText(row[3], { x: tX[3], y: ry, w: tW[3], h: 0.22, fontSize: 8.5, color: C.bodyText, fontFace: FONT });
});

// ── DISCOVERY QUESTIONS ──
card(s2, { x: 0.4, y: s2bY + 1.45, w: 5.5, h: 3.3, color: C.cardBg });
s2.addText('DISCOVERY ENGINE — ICP-BRANCHED QUESTION BANKS', {
  x: 0.55, y: s2bY + 1.55, w: 5.2, h: 0.2,
  fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 0.8,
});

const discQs = [
  ['Q1 · Experiment Design', '"How many cycles before a usable result on [pain_1]?"'],
  ['Q2 · Root Cause at Scale', '"When [pain_2] hits at scale — data problem or modelling problem?"'],
  ['Q3 · Timeline Compression', '"Compress one phase 50% — which matters most to programme?"'],
  ['Q4 · Tech Transfer Ownership', '"Who owns the process roadmap — centralised or distributed?"'],
  ['Q5 · Value Anchor', '"What does 70% fewer experiments mean for your runway?"'],
];
discQs.forEach(([label, q], i) => {
  const qy = s2bY + 1.82 + i * 0.58;
  // left border accent
  s2.addShape(pptx.ShapeType.rect, {
    x: 0.55, y: qy, w: 0.04, h: 0.48,
    fill: { color: C.pink, transparency: 20 },
    line: { color: C.pink, width: 0, transparency: 100 },
  });
  s2.addShape(pptx.ShapeType.roundRect, {
    x: 0.55, y: qy, w: 5.2, h: 0.48,
    rectRadius: 0.04,
    fill: { color: C.pink, transparency: 92 },
    line: { color: C.pink, width: 0, transparency: 100 },
  });
  s2.addText(label.toUpperCase(), {
    x: 0.72, y: qy + 0.03, w: 4.9, h: 0.18,
    fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 0.8,
  });
  s2.addText(q, {
    x: 0.72, y: qy + 0.22, w: 4.9, h: 0.2,
    fontSize: 9, color: C.bodyText, fontFace: FONT,
  });
});

// Vertical divider
s2.addShape(pptx.ShapeType.line, {
  x: 6.08, y: s2bY, w: 0, h: 4.75,
  line: { color: 'FFFFFF', width: 0.5, transparency: 80 },
});

// ── OBJECTION PLAYBOOK ──
s2.addText('OBJECTION PLAYBOOK — TRIGGER · REFRAME · CLOSE', {
  x: 6.25, y: s2bY + 0.05, w: 6.7, h: 0.2,
  fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 0.8,
});

const objections = [
  {
    trigger: '"Come back next quarter / too much going on right now."',
    reframe: '30-min, process-specific. Not another eval — one immediately useful data point for what you\'re already working on.',
    close: '→ "Is there a 60-day milestone where this changes the outcome?"',
  },
  {
    trigger: '"We use Benchtop Systems / internal models / Excel."',
    reframe: 'Not a replacement — sits on top of your data layer. Closes the bench→pilot gap without 3–6 months of re-characterisation.',
    close: '→ "What predicts how a bench change behaves at 200L today?"',
  },
  {
    trigger: '"No budget / procurement takes 6 months."',
    reframe: 'Pilot on one process — defined scope, measurable output in 60 days, low procurement friction. De-risks both sides.',
    close: '→ "If cycle time drops 50%, what\'s the internal path to expand?"',
  },
];
objections.forEach((obj, i) => {
  const oy = s2bY + 0.32 + i * 1.28;
  card(s2, { x: 6.25, y: oy, w: 6.85, h: 1.18, color: C.cardBg });
  s2.addText(obj.trigger, {
    x: 6.4, y: oy + 0.07, w: 6.5, h: 0.22,
    fontSize: 8.5, color: C.dimText, fontFace: FONT, italic: true,
  });
  s2.addShape(pptx.ShapeType.line, {
    x: 6.4, y: oy + 0.31, w: 6.55, h: 0,
    line: { color: 'FFFFFF', width: 0.3, transparency: 80 },
  });
  s2.addText(obj.reframe, {
    x: 6.4, y: oy + 0.35, w: 6.5, h: 0.38,
    fontSize: 9, color: C.bodyText, fontFace: FONT, wrap: true,
  });
  s2.addText(obj.close, {
    x: 6.4, y: oy + 0.78, w: 6.5, h: 0.24,
    fontSize: 9, color: C.teal, fontFace: FONT, italic: true,
  });
});

// ── SYSTEM LEVERAGE ──
card(s2, { x: 6.25, y: s2bY + 4.18, w: 6.85, h: 0.57, color: C.cardBg });
s2.addText('SYSTEM LEVERAGE', {
  x: 6.4, y: s2bY + 4.25, w: 2.0, h: 0.18,
  fontSize: 7, bold: true, color: C.pink, fontFace: FONT, charSpacing: 1,
});

const chainNodes = ['Signal', 'Outreach', 'Slot', 'Auto-Meet', 'Intel Brief', 'Demo'];
const chainColors = ['FFFFFF', 'FFFFFF', 'FFFFFF', 'FFFFFF', C.pink, C.teal];
const chainAlpha =  [88, 88, 88, 88, 75, 75];
chainNodes.forEach((node, i) => {
  const nx = 6.4 + i * 1.08;
  s2.addShape(pptx.ShapeType.roundRect, {
    x: nx, y: s2bY + 4.48, w: 0.9, h: 0.2,
    rectRadius: 0.04,
    fill: { color: chainColors[i], transparency: chainAlpha[i] },
    line: { color: chainColors[i], width: 0.5, transparency: i < 4 ? 70 : 30 },
  });
  s2.addText(node, {
    x: nx, y: s2bY + 4.48, w: 0.9, h: 0.2,
    align: 'center', valign: 'middle',
    fontSize: 7, bold: true, color: i < 4 ? C.white : chainColors[i],
    fontFace: FONT,
  });
  if (i < chainNodes.length - 1) {
    s2.addText('→', {
      x: nx + 0.91, y: s2bY + 4.48, w: 0.16, h: 0.2,
      align: 'center', valign: 'middle',
      fontSize: 9, color: C.dimText, fontFace: FONT,
    });
  }
});

// Leverage attributes
const attrs = [
  { dot: C.pink,    text: 'Every meeting is pain-anchored (Phase 2 enrichment)' },
  { dot: '8B5CF6',  text: 'ICP-aligned — questions, demo flow, case study all branch by segment' },
  { dot: C.amber,   text: 'Objection-preloaded — 3 counter-scripts generated before dial tone' },
  { dot: C.teal,    text: 'ROI-positioned — Cultivate Foods result mapped to prospect burn rate' },
];
card(s2, { x: 0.4, y: s2bY + 4.82, w: 12.73, h: 0.82, color: C.cardBg });
attrs.forEach((a, i) => {
  const ax = 0.55 + i * 3.18;
  s2.addShape(pptx.ShapeType.ellipse, {
    x: ax, y: s2bY + 4.92, w: 0.09, h: 0.09,
    fill: { color: a.dot }, line: { color: a.dot, width: 0 },
  });
  s2.addText(a.text, {
    x: ax + 0.13, y: s2bY + 4.88, w: 2.9, h: 0.32,
    fontSize: 8.5, color: C.bodyText, fontFace: FONT, wrap: true,
  });
});

// ── Speaker Note ──
s2.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 6.85, w: 12.53, h: 0.45,
  fill: { color: 'FFFFFF', transparency: 92 },
  line: { color: 'FFFFFF', width: 0, transparency: 100 },
});
s2.addShape(pptx.ShapeType.rect, {
  x: 0.4, y: 6.85, w: 0.04, h: 0.45,
  fill: { color: 'FFFFFF', transparency: 50 },
  line: { color: 'FFFFFF', width: 0, transparency: 100 },
});
s2.addText('"This removes founder dependence from sales. Every demo is structured, contextual, and economically anchored before the call even starts. That\'s how Northwind Bio scales from manual outreach to a repeatable GTM machine."', {
  x: 0.55, y: 6.85, w: 12.3, h: 0.45,
  valign: 'middle', fontSize: 8, color: C.dimText, fontFace: FONT, italic: true,
});

// ── Write file ──
const OUT = './slides-ph4-ph5.pptx';
pptx.writeFile({ fileName: OUT }).then(() => {
  console.log(`✅  Written: ${OUT}`);
}).catch(err => {
  console.error('❌ Error:', err.message);
});
