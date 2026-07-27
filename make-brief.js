// make-brief.js — generates brief-ashraf.pptx
// Run: node make-brief.js

const PptxGenJS = require('pptxgenjs');
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 × 7.5 inches

// ── Color tokens ──────────────────────────────────────────────
const C = {
  blue:  '1C1CB8',
  deep:  '0D0D55',
  card:  '181878',   // card bg
  card2: '111158',   // darker card
  white: 'FFFFFF',
  teal:  '00C9A7',
  amber: 'F59E0B',
  purple:'C4B5FD',
  body:  'D8D8FF',   // body copy on blue
  dim:   '9090C8',   // muted/secondary text
  red:   'EF4444',
  yellow:'EAB308',
  green: '22C55E',
};
const FONT = 'Calibri';

// ── Layout constants ──────────────────────────────────────────
const W    = 13.33;   // slide width (inches)
const PAD  = 0.22;    // left / right margin
const COL  = 3.05;    // column width (4 equal cols)
const GAP  = 0.105;   // inter-column gap
const bY   = 1.63;    // body top y

// Column x positions
const CX = [
  PAD,
  PAD + COL + GAP,
  PAD + 2 * (COL + GAP),
  PAD + 3 * (COL + GAP),
];

// ── Helpers ───────────────────────────────────────────────────

function card(slide, x, y, w, h, col = C.card) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.06,
    fill: { color: col },
    line: { color: C.white, width: 0.4, transparency: 84 },
  });
}

function sLabel(slide, x, y, w, text, color = C.teal) {
  slide.addText(text, {
    x, y, w, h: 0.19, valign: 'middle',
    fontSize: 7, bold: true, color, fontFace: FONT, charSpacing: 1.1,
  });
}

function subLabel(slide, x, y, w, text) {
  slide.addText(text, {
    x, y, w, h: 0.16, valign: 'middle',
    fontSize: 6, bold: true, color: C.dim, fontFace: FONT, charSpacing: 0.8,
  });
}

function body(slide, x, y, w, text, size = 8.5, color = C.body, opts = {}) {
  slide.addText(text, {
    x, y, w, h: 0.22, valign: 'top',
    fontSize: size, color, fontFace: FONT, wrap: true,
    ...opts,
  });
}

function bullet(slide, x, y, w, text, size = 8, color = C.body) {
  slide.addText('· ' + text, {
    x: x + 0.04, y, w: w - 0.04, h: 0.18, valign: 'middle',
    fontSize: size, color, fontFace: FONT,
  });
}

function dot(slide, x, y, color) {
  slide.addShape(pptx.ShapeType.ellipse, {
    x, y, w: 0.08, h: 0.08,
    fill: { color }, line: { color, width: 0 },
  });
}

function chip(slide, x, y, w, h, text, textColor, bgColor, borderColor, fontSize = 7) {
  slide.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.04,
    fill: { color: bgColor, transparency: 78 },
    line: { color: borderColor, width: 0.5, transparency: 40 },
  });
  slide.addText(text, {
    x, y, w, h,
    align: 'center', valign: 'middle',
    fontSize, bold: true, color: textColor, fontFace: FONT,
  });
}

function hLine(slide, x, y, w) {
  slide.addShape(pptx.ShapeType.line, {
    x, y, w, h: 0,
    line: { color: C.white, width: 0.3, transparency: 80 },
  });
}

// ══════════════════════════════════════════════════════════════
// BUILD SLIDE
// ══════════════════════════════════════════════════════════════
const s = pptx.addSlide();
s.background = { color: C.blue };

// Background atmosphere
s.addShape(pptx.ShapeType.ellipse, {
  x: 9.8, y: -1.2, w: 6, h: 4.2,
  fill: { color: '3030D8', transparency: 72 },
  line: { color: C.blue, width: 0 },
});
s.addShape(pptx.ShapeType.ellipse, {
  x: -1.5, y: 5, w: 4.5, h: 4,
  fill: { color: '080850', transparency: 65 },
  line: { color: C.blue, width: 0 },
});

// ══════════════════════════════════════════════════════════════
// HEADER
// ══════════════════════════════════════════════════════════════

// Left teal accent strip
s.addShape(pptx.ShapeType.rect, {
  x: 0, y: 0, w: 0.07, h: 1.0,
  fill: { color: C.teal }, line: { color: C.teal, width: 0 },
});

// Header background
s.addShape(pptx.ShapeType.rect, {
  x: 0.07, y: 0, w: W - 0.07, h: 1.0,
  fill: { color: C.deep, transparency: 30 },
  line: { color: C.white, width: 0, transparency: 100 },
});

// Badge
chip(s, PAD, 0.1, 2.75, 0.24, '📋  PRE-CALL INTELLIGENCE BRIEF', C.teal, C.teal, C.teal, 7);

// Name
s.addText('Muhammad Ashraf', {
  x: 3.22, y: 0.07, w: 5.5, h: 0.45,
  fontSize: 21, bold: true, color: C.white, fontFace: FONT, charSpacing: -0.4,
});

// Title · Company
s.addText('Director of Manufacturing  ·  BIOVECTRA', {
  x: 3.22, y: 0.52, w: 6, h: 0.22,
  fontSize: 10.5, color: C.dim, fontFace: FONT,
});

// Meeting (right)
s.addText('MEETING', {
  x: 10.2, y: 0.1, w: 2.9, h: 0.18,
  align: 'right', fontSize: 6.5, bold: true, color: C.dim, fontFace: FONT, charSpacing: 1,
});
s.addText('Tuesday · 9:00 AM ET', {
  x: 10.2, y: 0.28, w: 2.9, h: 0.3,
  align: 'right', fontSize: 13.5, bold: true, color: C.white, fontFace: FONT,
});
s.addText('30-min Demo  ·  Discovery Stage', {
  x: 10.2, y: 0.6, w: 2.9, h: 0.2,
  align: 'right', fontSize: 8.5, color: C.teal, fontFace: FONT,
});

// ══════════════════════════════════════════════════════════════
// METRICS ROW
// ══════════════════════════════════════════════════════════════
const mY = 1.06, mH = 0.52;
const mW = (W - PAD * 2) / 4;
const mCols = [
  { num: 'ICP 1',  lbl: 'Cell Cultivators · Operator', col: C.teal  },
  { num: '60',     lbl: 'Warm Score / 100',             col: C.amber },
  { num: '5',      lbl: 'Email Touches · No Reply',     col: C.dim   },
  { num: '30 min', lbl: 'Demo · Discovery Stage',        col: C.teal  },
];
mCols.forEach(({ num, lbl, col }, i) => {
  const mx = PAD + i * mW;
  s.addShape(pptx.ShapeType.rect, {
    x: mx, y: mY, w: mW, h: mH,
    fill: { color: C.white },
    line: { color: 'E0E2F0', width: 0.75 },
  });
  s.addText(num, {
    x: mx, y: mY + 0.03, w: mW, h: mH * 0.56,
    align: 'center', valign: 'bottom',
    fontSize: 17, bold: true, color: col, fontFace: FONT, charSpacing: -0.3,
  });
  s.addText(lbl, {
    x: mx, y: mY + mH * 0.62, w: mW, h: mH * 0.34,
    align: 'center', valign: 'top',
    fontSize: 6.5, bold: true, color: '999999', fontFace: FONT, charSpacing: 0.4,
  });
});

// ══════════════════════════════════════════════════════════════
// COL 1 — Company Context + Stakeholder Profile
// ══════════════════════════════════════════════════════════════
const c1 = CX[0];

// Company Context
sLabel(s, c1, bY, COL, 'COMPANY CONTEXT — BIOVECTRA');
card(s, c1, bY + 0.22, COL, 2.62);

body(s, c1 + 0.1, bY + 0.32, COL - 0.2,
  'CDMO-focused biomanufacturing · regulated pharmaceutical environment. Operational robustness and reproducibility over exploratory R&D velocity.',
  8, C.body, { h: 0.34 });

subLabel(s, c1 + 0.1, bY + 0.72, COL - 0.2, 'OPERATIONAL REALITY');
[
  'Bench → pilot → GMP scale transitions',
  'Client-driven tech transfer',
  'FDA / Health Canada / EMA exposure',
  'Yield consistency pressures',
  'Margin sensitivity at batch level',
].forEach((t, i) => bullet(s, c1 + 0.1, bY + 0.92 + i * 0.175, COL - 0.2, t));

subLabel(s, c1 + 0.1, bY + 1.84, COL - 0.2, 'DIGITAL MATURITY HYPOTHESIS');
[
  'Structured DoE (likely)',
  'Spreadsheet + bench bioreactor heavy',
  'Predictive simulation: absent / fragmented',
  'Scale-up: engineering judgment dependent',
].forEach((t, i) => bullet(s, c1 + 0.1, bY + 2.04 + i * 0.175, COL - 0.2, t));

// Note at bottom of company card
s.addText('Positions Northwind Bio as: translation intelligence layer between bench and pilot — not a replacement tool.', {
  x: c1 + 0.1, y: bY + 2.6, w: COL - 0.2, h: 0.2,
  fontSize: 7.5, color: C.teal, fontFace: FONT, italic: true,
});

// Stakeholder Profile
sLabel(s, c1, bY + 2.93, COL, 'STAKEHOLDER PROFILE — M. ASHRAF');
card(s, c1, bY + 3.15, COL, 2.1);

body(s, c1 + 0.1, bY + 3.24, COL - 0.2,
  'Director of Manufacturing → operational execution owner. Risk containment conversation — not innovation curiosity.',
  8, C.body, { h: 0.32 });

subLabel(s, c1 + 0.1, bY + 3.6, COL - 0.2, 'ACCOUNTABLE FOR');
[
  'Batch reliability', 'Scale reproducibility',
  'Process deviation mitigation', 'Regulatory readiness',
  'Cost per batch (COGS)',
].forEach((t, i) => bullet(s, c1 + 0.1, bY + 3.8 + i * 0.165, COL - 0.2, t));

subLabel(s, c1 + 0.1, bY + 4.63, COL - 0.2, 'MOTIVATION ANCHOR');
s.addText('Cut batch-failure risk · Lower scale-up uncertainty · Protect timelines.', {
  x: c1 + 0.1, y: bY + 4.82, w: COL - 0.2, h: 0.32,
  fontSize: 8.5, color: C.teal, fontFace: FONT, italic: true, wrap: true,
});

// ══════════════════════════════════════════════════════════════
// COL 2 — Pain Map + Demo Anchor + Outreach Context
// ══════════════════════════════════════════════════════════════
const c2 = CX[1];

// Pain Map
sLabel(s, c2, bY, COL, 'STRATEGIC PAIN MAP (COMPANY-LINKED)');
card(s, c2, bY + 0.22, COL, 1.9);

subLabel(s, c2 + 0.1, bY + 0.3, COL - 0.2, 'PRIORITY  ·  PAIN  ·  BUSINESS IMPACT');
hLine(s, c2 + 0.1, bY + 0.5, COL - 0.2);

const pains = [
  { icon: '🔴', pri: 'Primary',   pain: 'Scale-up failure',     impact: 'Timeline slip + regulatory rework + client contract risk', col: C.red    },
  { icon: '🟡', pri: 'Secondary', pain: 'Trial-and-error cost', impact: 'Compounding expense in process optimisation',               col: C.yellow },
  { icon: '🟢', pri: 'Tertiary',  pain: 'Slow dev cycles',      impact: 'Opportunity cost in tech transfer throughput',             col: C.green  },
];
pains.forEach(({ icon, pri, pain, impact, col }, i) => {
  const py = bY + 0.58 + i * 0.44;
  chip(s, c2 + 0.1, py, 0.66, 0.19, `${icon} ${pri}`, col, col, col, 7);
  s.addText(pain, {
    x: c2 + 0.82, y: py, w: COL - 0.92, h: 0.19,
    fontSize: 9, bold: true, color: C.white, fontFace: FONT, valign: 'middle',
  });
  s.addText(impact, {
    x: c2 + 0.1, y: py + 0.21, w: COL - 0.2, h: 0.18,
    fontSize: 7.5, color: C.dim, fontFace: FONT,
  });
});

s.addText('"For BIOVECTRA, scale-up failure = contract risk."', {
  x: c2 + 0.1, y: bY + 1.93, w: COL - 0.2, h: 0.17,
  fontSize: 7.5, color: C.teal, fontFace: FONT, italic: true,
});

// Demo Anchor
card(s, c2, bY + 2.17, COL, 0.82, C.card2);
subLabel(s, c2 + 0.1, bY + 2.25, COL - 0.2, 'DEMO ANCHOR STRATEGY');
s.addText('Open with scale translation reliability.', {
  x: c2 + 0.1, y: bY + 2.44, w: COL - 0.2, h: 0.2,
  fontSize: 8.5, bold: true, color: C.teal, fontFace: FONT,
});
s.addText('If he pivots toward cost → follow that thread. Cost is downstream of reliability failure.', {
  x: c2 + 0.1, y: bY + 2.64, w: COL - 0.2, h: 0.32,
  fontSize: 8, color: C.body, fontFace: FONT, wrap: true,
});

// Outreach Context
sLabel(s, c2, bY + 3.07, COL, 'OUTREACH CONTEXT');
card(s, c2, bY + 3.29, COL, 1.95);

s.addText('5-touch sequence deployed  ·  No recorded reply', {
  x: c2 + 0.1, y: bY + 3.38, w: COL - 0.2, h: 0.2,
  fontSize: 8.5, bold: true, color: C.amber, fontFace: FONT,
});
[
  'He may not remember the emails',
  'Do not recap the sequence',
  'Anchor immediately in operational context',
].forEach((t, i) => bullet(s, c2 + 0.1, bY + 3.62 + i * 0.175, COL - 0.2, t));

subLabel(s, c2 + 0.1, bY + 4.17, COL - 0.2, 'SUGGESTED OPENER');
s.addText('"You\'ve probably seen a couple of messages — I\'d rather understand how scale-up behaves inside BIOVECTRA. Where does unpredictability show up most for your team right now?"', {
  x: c2 + 0.1, y: bY + 4.36, w: COL - 0.2, h: 0.82,
  fontSize: 8, color: C.teal, fontFace: FONT, italic: true, wrap: true,
});

// ══════════════════════════════════════════════════════════════
// COL 3 — Discovery Framework
// ══════════════════════════════════════════════════════════════
const c3 = CX[2];

sLabel(s, c3, bY, COL, 'DISCOVERY FRAMEWORK — MANUFACTURING-ORIENTED');
card(s, c3, bY + 0.22, COL, 5.03);

s.addText('Listen for scale stage first:', {
  x: c3 + 0.1, y: bY + 0.32, w: COL - 0.2, h: 0.19,
  fontSize: 8.5, bold: true, color: C.white, fontFace: FONT,
});
s.addText('Bench  ·  Pilot  ·  Commercial GMP', {
  x: c3 + 0.1, y: bY + 0.53, w: COL - 0.2, h: 0.19,
  fontSize: 9, color: C.teal, fontFace: FONT, charSpacing: 0.6,
});
hLine(s, c3 + 0.1, bY + 0.77, COL - 0.2);

const dqs = [
  ['Q1', 'SCALE-UP FAILURE MODE',
    'When scale-up failure occurs, what breaks first — yield, consistency, or regulatory tolerance?'],
  ['Q2', 'BENCH → 200L PREDICTION',
    'What is your current method for predicting how a bench parameter behaves at 200L?'],
  ['Q3', 'PARAMETER LOCK CYCLES',
    'How many experimental cycles does it take before you\'re comfortable locking parameters?'],
  ['Q4', 'R&D → MANUFACTURING HANDOFF',
    'How structured is the R&D → Manufacturing handoff at BIOVECTRA?'],
  ['Q5', 'VALUE ANCHOR',
    'If experimental cycles reduced 50%, what changes operationally inside your team?'],
];
dqs.forEach(([qnum, label, text], i) => {
  const qy = bY + 0.86 + i * 0.78;
  // Q circle
  s.addShape(pptx.ShapeType.ellipse, {
    x: c3 + 0.1, y: qy, w: 0.22, h: 0.22,
    fill: { color: C.teal, transparency: 72 },
    line: { color: C.teal, width: 0.75, transparency: 30 },
  });
  s.addText(qnum, {
    x: c3 + 0.1, y: qy, w: 0.22, h: 0.22,
    align: 'center', valign: 'middle',
    fontSize: 7, bold: true, color: C.teal, fontFace: FONT,
  });
  s.addText(label, {
    x: c3 + 0.38, y: qy + 0.01, w: COL - 0.48, h: 0.2,
    fontSize: 6.5, bold: true, color: C.dim, fontFace: FONT, charSpacing: 0.5, valign: 'middle',
  });
  s.addText(`"${text}"`, {
    x: c3 + 0.1, y: qy + 0.27, w: COL - 0.2, h: 0.46,
    fontSize: 8.5, color: C.body, fontFace: FONT, wrap: true, italic: true,
  });
});

// Listening signals
subLabel(s, c3 + 0.1, bY + 4.78, COL - 0.2, 'LISTENING SIGNALS');
[
  'Is failure random or pattern-based?',
  'Is root cause data-rich or assumption-driven?',
  'Who signs off on process confidence?',
].forEach((t, i) => bullet(s, c3 + 0.1, bY + 4.98 + i * 0.165, COL - 0.2, t, 8, C.dim));

// ══════════════════════════════════════════════════════════════
// COL 4 — Objections + Competitive + Demo Flow + Final Framing
// ══════════════════════════════════════════════════════════════
const c4 = CX[3];

sLabel(s, c4, bY, COL, 'OBJECTION PLAYBOOK (BIOVECTRA CONTEXT)', C.amber);

const objs = [
  {
    trigger: '"Not the right time."',
    reframe: 'Not a system rollout — modelling overlay on what you\'re already running.',
    close:   '"60-day milestone where reducing uncertainty changes outcome?"',
    y: bY + 0.22,
  },
  {
    trigger: '"We already have tools."  (MicroBR / Benchtop Systems / internal)',
    reframe: 'Northwind Bio ≠ instrumentation. Reduces translation loss between scales.\nMicroBR gives data — Northwind Bio gives foresight. Hardware captures state — Northwind Bio models trajectory.',
    close:   '"What do you use to simulate 2L → 200L before running it physically?"',
    y: bY + 1.12,
  },
  {
    trigger: '"Budget / procurement cycle."',
    reframe: 'Defined-scope pilot. Single process. Measured output. 60-day result.',
    close:   '"If cycle time halved — who internally benefits most?"',
    y: bY + 2.08,
  },
];
objs.forEach(({ trigger, reframe, close, y: oy }) => {
  card(s, c4, oy, COL, 0.78);
  s.addText(trigger, {
    x: c4 + 0.1, y: oy + 0.06, w: COL - 0.2, h: 0.19,
    fontSize: 8.5, bold: true, color: C.white, fontFace: FONT, italic: true,
  });
  s.addText(reframe, {
    x: c4 + 0.1, y: oy + 0.27, w: COL - 0.2, h: 0.29,
    fontSize: 7.5, color: C.body, fontFace: FONT, wrap: true,
  });
  s.addText('→ ' + close, {
    x: c4 + 0.1, y: oy + 0.59, w: COL - 0.2, h: 0.17,
    fontSize: 7.5, color: C.teal, fontFace: FONT, italic: true,
  });
});

// Demo Flow
sLabel(s, c4, bY + 2.95, COL, 'DEMO FLOW — 30-MIN STRUCTURE', C.amber);
card(s, c4, bY + 3.17, COL, 1.9);

const flow = [
  ['0–5',   'Context Check',         'Clarify scale stage and risk sensitivity'],
  ['5–12',  'Parameter Sensitivity', 'Bench-level parameter sweep visualisation'],
  ['12–20', 'Scale Translation',     'Cross-scale demonstration: 2L → 200L'],
  ['20–25', 'Cultivate Foods Overlay',     'Cycle compression + ROI anchor'],
  ['25–30', 'Fit Discussion',        'Let him place the tool. Do not oversell.'],
];
flow.forEach(([time, step, detail], i) => {
  const fy = bY + 3.26 + i * 0.36;
  chip(s, c4 + 0.1, fy, 0.48, 0.17, time, C.amber, C.amber, C.amber, 7);
  s.addText(step, {
    x: c4 + 0.63, y: fy, w: 2.28, h: 0.17,
    fontSize: 8.5, bold: true, color: C.white, fontFace: FONT, valign: 'middle',
  });
  s.addText(detail, {
    x: c4 + 0.1, y: fy + 0.19, w: COL - 0.2, h: 0.16,
    fontSize: 7.5, color: C.dim, fontFace: FONT,
  });
});

// Final Framing
card(s, c4, bY + 5.16, COL, 0.84, C.card2);
subLabel(s, c4 + 0.1, bY + 5.24, COL - 0.2, 'OBJECTIVE OF THIS CALL');
s.addText('Establish modelling as a manufacturing risk reduction lever.', {
  x: c4 + 0.1, y: bY + 5.44, w: COL - 0.2, h: 0.2,
  fontSize: 8.5, bold: true, color: C.teal, fontFace: FONT,
});
const outcomes = ['Fewer failed batches', 'Shorter validation loops', 'Higher client confidence', 'Better margin predictability'];
outcomes.forEach((pt, i) => {
  const ox = c4 + 0.1 + (i % 2) * 1.5;
  const oy = bY + 5.68 + Math.floor(i / 2) * 0.165;
  dot(s, ox, oy + 0.03, C.teal);
  s.addText(pt, {
    x: ox + 0.14, y: oy, w: 1.34, h: 0.16,
    fontSize: 7.5, color: C.body, fontFace: FONT,
  });
});

// ── Column dividers ──
[CX[1], CX[2], CX[3]].forEach(cx => {
  s.addShape(pptx.ShapeType.line, {
    x: cx - GAP / 2, y: bY, w: 0, h: 5.62,
    line: { color: C.white, width: 0.3, transparency: 84 },
  });
});

// ── Bottom bar: final note ──
s.addShape(pptx.ShapeType.rect, {
  x: 0, y: 7.3, w: W, h: 0.2,
  fill: { color: C.deep, transparency: 20 },
  line: { color: C.white, width: 0, transparency: 100 },
});
s.addText('Northwind Bio GTM Pipeline · Phase 5 Intelligence Brief  ·  Do not read — use as anchor for context only', {
  x: PAD, y: 7.32, w: W - PAD * 2, h: 0.16,
  fontSize: 6.5, color: C.dim, fontFace: FONT,
  align: 'center',
});

// ── Write ──────────────────────────────────────────────────────
pptx.writeFile({ fileName: './brief-ashraf.pptx' })
  .then(() => console.log('✅  Written: brief-ashraf.pptx'))
  .catch(e  => console.error('❌', e.message));
