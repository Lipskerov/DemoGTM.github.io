// make-pipeline.js — Phase 5 brief generation pipeline diagram
// Run: node make-pipeline.js

const PptxGenJS = require('pptxgenjs');
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_WIDE'; // 13.33 × 7.5 inches

// ── Design tokens ──────────────────────────────────────────────
const C = {
  blue:   '1C1CB8',
  deep:   '0D0D55',
  card:   '1E1E90',
  card2:  '141470',
  white:  'FFFFFF',
  teal:   '00C9A7',
  amber:  'F59E0B',
  pink:   'EC4899',
  purple: 'C4B5FD',
  body:   'D8D8FF',
  dim:    '9090C8',
};
const FONT = 'Calibri';
const W = 13.33;
const PAD = 0.2;

// ── Helpers ────────────────────────────────────────────────────
function card(s, x, y, w, h, col = C.card) {
  s.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.07,
    fill: { color: col },
    line: { color: C.white, width: 0.4, transparency: 80 },
  });
}

function chip(s, x, y, w, h, text, textColor, bgColor, fs = 7) {
  s.addShape(pptx.ShapeType.roundRect, {
    x, y, w, h, rectRadius: 0.04,
    fill: { color: bgColor, transparency: 72 },
    line: { color: textColor, width: 0.5, transparency: 40 },
  });
  s.addText(text, {
    x, y, w, h,
    align: 'center', valign: 'middle',
    fontSize: fs, bold: true, color: textColor, fontFace: FONT,
  });
}

function label(s, x, y, w, text, color = C.teal) {
  s.addText(text, {
    x, y, w, h: 0.18, valign: 'middle',
    fontSize: 6.5, bold: true, color, fontFace: FONT, charSpacing: 1,
  });
}

function txt(s, x, y, w, h, text, size = 8, color = C.body, opts = {}) {
  s.addText(text, {
    x, y, w, h, valign: 'top',
    fontSize: size, color, fontFace: FONT, wrap: true,
    ...opts,
  });
}

function arrow(s, x, y, color = C.dim) {
  // Horizontal arrow line
  s.addShape(pptx.ShapeType.line, {
    x, y, w: 0.28, h: 0,
    line: { color, width: 1.2, transparency: 20,
            endArrowType: 'arrow', endArrowSize: 2 },
  });
}

function stageHeader(s, x, y, w, stageNum, title, color) {
  chip(s, x, y, 0.22, 0.22, stageNum, color, color, 8);
  s.addText(title, {
    x: x + 0.28, y, w: w - 0.28, h: 0.22,
    valign: 'middle', fontSize: 9, bold: true, color, fontFace: FONT,
  });
}

// ── Slide ──────────────────────────────────────────────────────
const s = pptx.addSlide();
s.background = { color: C.blue };

// Atmosphere ellipses
s.addShape(pptx.ShapeType.ellipse, {
  x: 9.5, y: -1.5, w: 7, h: 5,
  fill: { color: '3030D8', transparency: 75 },
  line: { color: C.blue, width: 0 },
});
s.addShape(pptx.ShapeType.ellipse, {
  x: -2, y: 5.5, w: 5, h: 4,
  fill: { color: '080850', transparency: 70 },
  line: { color: C.blue, width: 0 },
});

// ══════════════════════════════════════════════════════════════
// HEADER
// ══════════════════════════════════════════════════════════════
s.addShape(pptx.ShapeType.rect, {
  x: 0, y: 0, w: 0.07, h: 1.0,
  fill: { color: C.pink }, line: { color: C.pink, width: 0 },
});
s.addShape(pptx.ShapeType.rect, {
  x: 0.07, y: 0, w: W - 0.07, h: 1.0,
  fill: { color: C.deep, transparency: 30 },
  line: { color: C.white, width: 0, transparency: 100 },
});
chip(s, PAD, 0.1, 3.2, 0.24, '⚙️  PHASE 5 — BRIEF GENERATION PIPELINE', C.pink, C.pink, 7);
s.addText('How the Pre-Call Brief Is Built — Data Roots to Output Artefacts', {
  x: PAD, y: 0.48, w: 9, h: 0.24,
  fontSize: 12, bold: false, color: C.body, fontFace: FONT,
});
s.addText('phase5-call-brief.js', {
  x: 10.5, y: 0.3, w: 2.65, h: 0.25,
  align: 'right', fontSize: 9, color: C.dim, fontFace: FONT,
  fontFace: 'Courier New',
});

// ══════════════════════════════════════════════════════════════
// PIPELINE LAYOUT
// Stage widths: DS=2.5 | gap=0.26 | PL=3.5 | gap=0.26 | BA=2.4 | gap=0.26 | OUT=2.0
// ══════════════════════════════════════════════════════════════
const bY   = 1.08;   // body top
const bH   = 6.08;   // body height

const x1   = PAD;         // DATA SOURCES
const w1   = 2.5;
const x2   = x1 + w1 + 0.28;  // PLUGIN LAYER
const w2   = 3.62;
const x3   = x2 + w2 + 0.28;  // ASSEMBLY
const w3   = 2.5;
const x4   = x3 + w3 + 0.28;  // OUTPUT
const w4   = W - x4 - PAD;

// Vertical pipeline line (backbone)
// Arrows between stages
const arrowY = bY + bH / 2 - 0.01;
arrow(s, x1 + w1 + 0.01, arrowY);
arrow(s, x2 + w2 + 0.01, arrowY);
arrow(s, x3 + w3 + 0.01, arrowY);

// ══════════════════════════════════════════════════════════════
// STAGE 1 — DATA SOURCES
// ══════════════════════════════════════════════════════════════
stageHeader(s, x1, bY, w1, '1', 'DATA ROOTS', C.teal);

// Google Sheets header
const gsY = bY + 0.3;
s.addShape(pptx.ShapeType.rect, {
  x: x1, y: gsY, w: w1, h: 0.22,
  fill: { color: '0F9D58', transparency: 30 },
  line: { color: '0F9D58', width: 0.5, transparency: 50 },
});
s.addText('📊  Google Sheets (4 tabs)', {
  x: x1 + 0.08, y: gsY, w: w1 - 0.08, h: 0.22,
  valign: 'middle', fontSize: 8, bold: true, color: C.white, fontFace: FONT,
});

const sheets = [
  { name: 'leads',    cols: 'L[0–19]: id · name · company · icp_tag · score · signal', color: C.teal  },
  { name: 'profiles', cols: 'P[0–21]: persona · pain 1-3 · tech_stack · comp_tools · hooks', color: C.amber },
  { name: 'emails',   cols: 'E[0–13]: touch # · sent_at · opened · clicked · replied · sentiment', color: C.pink  },
  { name: 'meetings', cols: 'M[0–11]: type · scheduled_at · zoom_link · deal_stage', color: C.purple},
];

sheets.forEach(({ name, cols, color }, i) => {
  const ty = gsY + 0.27 + i * 1.08;
  card(s, x1, ty, w1, 1.0);
  s.addShape(pptx.ShapeType.rect, {
    x: x1, y: ty, w: 0.06, h: 1.0,
    fill: { color }, line: { color, width: 0 },
  });
  s.addText(name, {
    x: x1 + 0.12, y: ty + 0.06, w: w1 - 0.22, h: 0.22,
    fontSize: 9.5, bold: true, color, fontFace: 'Courier New',
  });
  txt(s, x1 + 0.12, ty + 0.3, w1 - 0.22, 0.62, cols, 7, C.dim);
});

// icp-config.json
const cfY = gsY + 0.27 + 4 * 1.08 + 0.06;
card(s, x1, cfY, w1, 0.56, C.card2);
s.addText('icp-config.json', {
  x: x1 + 0.1, y: cfY + 0.06, w: w1 - 0.2, h: 0.19,
  fontSize: 8.5, bold: true, color: C.amber, fontFace: 'Courier New',
});
txt(s, x1 + 0.1, cfY + 0.27, w1 - 0.2, 0.24,
  '3 ICP definitions · pain defaults · segment names', 7, C.dim);

// ══════════════════════════════════════════════════════════════
// STAGE 2 — PLUGIN LAYER
// ══════════════════════════════════════════════════════════════
stageHeader(s, x2, bY, w2, '2', 'PLUGIN LAYER — 3 BUILT-IN MODULES', C.amber);

const halfW = (w2 - 0.08) / 2;
const plugins = [
  {
    title: 'competitive-intelligence',
    badge: 'COMPETITOR_SCRIPTS{}',
    fn: 'buildCompetitiveSection(compTools, icpTag)',
    items: [
      'Benchtop Systems MicroBR — hardware / simulation gap',
      'SpectraLine Bio — spectroscopy, not modelling',
      'Meridian CDMO — CDMO, not a software tool',
      'ICP fallback: default script if no tools detected',
    ],
    out: '§7 Competitive Context section',
    color: C.pink,
    x: x2, w: w2,
  },
  {
    title: 'sales-calls (discovery)',
    badge: 'DISCOVERY_BANKS{icp1/2/3}',
    fn: 'buildDiscoveryQuestions(pain1, pain2, pain3, icpTag)',
    items: [
      '5 ICP-branched templated questions',
      'Injected pain points: pain_1 → pain_3',
      'Company name interpolated into Q4',
    ],
    out: '§5 Discovery Questions section',
    color: C.teal,
    x: x2, w: halfW,
  },
  {
    title: 'sales-calls (demo flow)',
    badge: 'DEMO_FLOWS{icp1/2/3}',
    fn: 'buildDemoFlow(icpTag)',
    items: [
      '5-step ICP-matched demo playbook',
      '30-min time-boxed structure',
      'icp1: scale-up / icp2: batch / icp3: biotech',
    ],
    out: '§8 Demo Flow table',
    color: C.teal,
    x: x2 + halfW + 0.08, w: halfW,
  },
  {
    title: 'sales-enablement (objections)',
    badge: 'OBJECTION_PLAYBOOKS{}',
    fn: 'buildObjectionPlaybook(pain1, icpTag)',
    items: [
      '"Not the right time" — 60-day pilot frame',
      '"We have tools" — Northwind Bio as intelligence layer',
      '"Budget/procurement" — defined-scope pilot',
      'pain_1 injected into reframe + close',
    ],
    out: '§6 Objection Playbook section',
    color: C.amber,
    x: x2, w: w2,
  },
  {
    title: 'news-fetch (stub / live)',
    badge: 'fetchCompanyNews(company, domain)',
    fn: 'NewsAPI / Perplexity (add key to .env)',
    items: [
      'Queries company name in last 48h',
      'Placeholder shown if no API key set',
    ],
    out: '§1 Company Snapshot — Latest News',
    color: C.purple,
    x: x2, w: w2,
  },
];

// Layout plugin cards
const pluginLayout = [
  plugins[0],  // competitive-intel full width
  plugins[1],  // discovery left half
  plugins[2],  // demo flow right half
  plugins[3],  // objections full width
  plugins[4],  // news full width
];

let pyOffset = bY + 0.28;
const pyStep = [1.2, 0.78, 0.78, 1.0, 0.72]; // heights per card
// We'll render competitive, then [discovery | demo] side by side, then objections, then news

// Card 0: competitive-intel (full width)
{
  const p = plugins[0];
  const ph = 1.1;
  card(s, x2, pyOffset, w2, ph, C.card2);
  s.addShape(pptx.ShapeType.rect, {
    x: x2, y: pyOffset, w: 0.05, h: ph,
    fill: { color: p.color }, line: { color: p.color, width: 0 },
  });
  s.addText(p.title, {
    x: x2 + 0.1, y: pyOffset + 0.06, w: 2.0, h: 0.18,
    fontSize: 7.5, bold: true, color: p.color, fontFace: FONT,
  });
  chip(s, x2 + 2.15, pyOffset + 0.07, 1.35, 0.16, p.badge, p.color, p.color, 6);
  txt(s, x2 + 0.1, pyOffset + 0.28, w2 - 0.2, 0.22, '↳ ' + p.fn, 7, C.dim, { fontFace: 'Courier New' });
  p.items.forEach((item, ii) => {
    s.addText('· ' + item, {
      x: x2 + 0.1, y: pyOffset + 0.52 + ii * 0.148, w: w2 - 0.5, h: 0.15,
      fontSize: 7, color: C.body, fontFace: FONT,
    });
  });
  s.addText('→ ' + p.out, {
    x: x2 + 0.1, y: pyOffset + ph - 0.18, w: w2 - 0.2, h: 0.15,
    fontSize: 7, color: p.color, fontFace: FONT, italic: true,
  });
  pyOffset += ph + 0.07;
}

// Cards 1 & 2: discovery + demo side by side
{
  const ph = 1.05;
  [plugins[1], plugins[2]].forEach((p) => {
    card(s, p.x, pyOffset, p.w, ph, C.card2);
    s.addShape(pptx.ShapeType.rect, {
      x: p.x, y: pyOffset, w: 0.05, h: ph,
      fill: { color: p.color }, line: { color: p.color, width: 0 },
    });
    s.addText(p.title, {
      x: p.x + 0.1, y: pyOffset + 0.06, w: p.w - 0.15, h: 0.18,
      fontSize: 7, bold: true, color: p.color, fontFace: FONT,
    });
    txt(s, p.x + 0.1, pyOffset + 0.27, p.w - 0.15, 0.18, '↳ ' + p.fn, 6, C.dim, { fontFace: 'Courier New' });
    p.items.forEach((item, ii) => {
      s.addText('· ' + item, {
        x: p.x + 0.1, y: pyOffset + 0.48 + ii * 0.148, w: p.w - 0.15, h: 0.15,
        fontSize: 6.5, color: C.body, fontFace: FONT,
      });
    });
    s.addText('→ ' + p.out, {
      x: p.x + 0.1, y: pyOffset + ph - 0.16, w: p.w - 0.15, h: 0.14,
      fontSize: 6.5, color: p.color, fontFace: FONT, italic: true,
    });
  });
  pyOffset += ph + 0.07;
}

// Card 3: objections (full width)
{
  const p = plugins[3];
  const ph = 1.0;
  card(s, x2, pyOffset, w2, ph, C.card2);
  s.addShape(pptx.ShapeType.rect, {
    x: x2, y: pyOffset, w: 0.05, h: ph,
    fill: { color: p.color }, line: { color: p.color, width: 0 },
  });
  s.addText(p.title, {
    x: x2 + 0.1, y: pyOffset + 0.06, w: 2.2, h: 0.18,
    fontSize: 7.5, bold: true, color: p.color, fontFace: FONT,
  });
  chip(s, x2 + 2.35, pyOffset + 0.07, 1.2, 0.16, p.badge, p.color, p.color, 6);
  txt(s, x2 + 0.1, pyOffset + 0.27, w2 - 0.2, 0.18, '↳ ' + p.fn, 7, C.dim, { fontFace: 'Courier New' });
  p.items.forEach((item, ii) => {
    s.addText('· ' + item, {
      x: x2 + 0.1, y: pyOffset + 0.5 + ii * 0.14, w: w2 - 0.5, h: 0.14,
      fontSize: 7, color: C.body, fontFace: FONT,
    });
  });
  s.addText('→ ' + p.out, {
    x: x2 + 0.1, y: pyOffset + ph - 0.16, w: w2 - 0.2, h: 0.14,
    fontSize: 7, color: p.color, fontFace: FONT, italic: true,
  });
  pyOffset += ph + 0.07;
}

// Card 4: news fetch (full width)
{
  const p = plugins[4];
  const ph = 0.62;
  card(s, x2, pyOffset, w2, ph, C.card2);
  s.addShape(pptx.ShapeType.rect, {
    x: x2, y: pyOffset, w: 0.05, h: ph,
    fill: { color: p.color }, line: { color: p.color, width: 0 },
  });
  s.addText(p.title, {
    x: x2 + 0.1, y: pyOffset + 0.06, w: 2.2, h: 0.18,
    fontSize: 7.5, bold: true, color: p.color, fontFace: FONT,
  });
  chip(s, x2 + 2.35, pyOffset + 0.07, 1.2, 0.16, p.badge, p.color, p.color, 6.5);
  p.items.forEach((item, ii) => {
    s.addText('· ' + item, {
      x: x2 + 0.1, y: pyOffset + 0.28 + ii * 0.145, w: w2 - 0.5, h: 0.14,
      fontSize: 7, color: C.dim, fontFace: FONT,
    });
  });
  s.addText('→ ' + p.out, {
    x: x2 + 0.1, y: pyOffset + ph - 0.15, w: w2 - 0.2, h: 0.14,
    fontSize: 7, color: p.color, fontFace: FONT, italic: true,
  });
}

// ══════════════════════════════════════════════════════════════
// STAGE 3 — ASSEMBLY
// ══════════════════════════════════════════════════════════════
stageHeader(s, x3, bY, w3, '3', 'BRIEF ASSEMBLY', C.pink);

card(s, x3, bY + 0.28, w3, 1.3, C.card2);
s.addText('buildBrief()', {
  x: x3 + 0.1, y: bY + 0.35, w: w3 - 0.2, h: 0.26,
  fontSize: 12, bold: true, color: C.pink, fontFace: 'Courier New',
});
txt(s, x3 + 0.1, bY + 0.64, w3 - 0.2, 0.18,
  'lead · profile · emailThread · meeting · newsText', 7, C.dim, { fontFace: 'Courier New' });
[
  'Resolves ICP defaults from icp-config.json',
  'Interpolates pain1/2/3 into every plugin',
  'Maps email thread → conversation summary table',
  'Assembles 8 markdown sections in order',
].forEach((t, i) => {
  s.addText('· ' + t, {
    x: x3 + 0.1, y: bY + 0.88 + i * 0.17, w: w3 - 0.2, h: 0.16,
    fontSize: 7.5, color: C.body, fontFace: FONT,
  });
});

// 8-section breakdown
const sections = [
  ['§1', 'Company Snapshot'],
  ['§2', 'Person Profile'],
  ['§3', 'Pain Point Map'],
  ['§4', 'Conversation History'],
  ['§5', 'Discovery Questions'],
  ['§6', 'Objection Playbook'],
  ['§7', 'Competitive Context'],
  ['§8', 'Demo Flow'],
];

card(s, x3, bY + 1.68, w3, 3.3, C.card);
s.addText('8-SECTION OUTPUT STRUCTURE', {
  x: x3 + 0.1, y: bY + 1.75, w: w3 - 0.2, h: 0.18,
  fontSize: 6.5, bold: true, color: C.dim, fontFace: FONT, charSpacing: 0.8,
});
sections.forEach(([num, title], i) => {
  const sy = bY + 1.98 + i * 0.36;
  chip(s, x3 + 0.1, sy, 0.28, 0.18, num, C.pink, C.pink, 7);
  s.addText(title, {
    x: x3 + 0.44, y: sy, w: w3 - 0.54, h: 0.18,
    valign: 'middle', fontSize: 8, color: C.body, fontFace: FONT,
  });
  if (i < 7) {
    s.addShape(pptx.ShapeType.line, {
      x: x3 + 0.1, y: sy + 0.22, w: w3 - 0.2, h: 0,
      line: { color: C.white, width: 0.3, transparency: 88 },
    });
  }
});

// buildConversationSummary
card(s, x3, bY + 5.08, w3, 0.58, C.card2);
s.addText('buildConversationSummary()', {
  x: x3 + 0.1, y: bY + 5.15, w: w3 - 0.2, h: 0.2,
  fontSize: 7.5, bold: true, color: C.teal, fontFace: 'Courier New',
});
txt(s, x3 + 0.1, bY + 5.37, w3 - 0.2, 0.24,
  'Email thread → markdown table with open/click/reply status + no-reply branch', 7, C.dim);

// ══════════════════════════════════════════════════════════════
// STAGE 4 — OUTPUT ARTEFACTS
// ══════════════════════════════════════════════════════════════
stageHeader(s, x4, bY, w4, '4', 'OUTPUT', C.teal);

// Markdown file
card(s, x4, bY + 0.28, w4, 2.42, C.card2);
s.addShape(pptx.ShapeType.rect, {
  x: x4, y: bY + 0.28, w: 0.05, h: 2.42,
  fill: { color: C.teal }, line: { color: C.teal, width: 0 },
});
s.addText('📄  meeting-briefs/', {
  x: x4 + 0.1, y: bY + 0.35, w: w4 - 0.15, h: 0.2,
  fontSize: 8, bold: true, color: C.teal, fontFace: 'Courier New',
});
s.addText('[lead_id]_brief.md', {
  x: x4 + 0.1, y: bY + 0.57, w: w4 - 0.15, h: 0.26,
  fontSize: 11, bold: true, color: C.white, fontFace: 'Courier New',
});
[
  '8 structured sections',
  'Company + person context',
  'All discovery questions',
  'Full objection playbook',
  'Competitive scripts',
  'Demo flow table',
  'Pre-demo checklist',
].forEach((t, i) => {
  s.addText('· ' + t, {
    x: x4 + 0.1, y: bY + 0.9 + i * 0.2, w: w4 - 0.15, h: 0.18,
    fontSize: 7.5, color: C.body, fontFace: FONT,
  });
});

// Sheets log
card(s, x4, bY + 2.78, w4, 1.08, C.card2);
s.addShape(pptx.ShapeType.rect, {
  x: x4, y: bY + 2.78, w: 0.05, h: 1.08,
  fill: { color: '0F9D58' }, line: { color: '0F9D58', width: 0 },
});
s.addText('📊  callprep tab', {
  x: x4 + 0.1, y: bY + 2.85, w: w4 - 0.15, h: 0.2,
  fontSize: 8, bold: true, color: '22C55E', fontFace: 'Courier New',
});
[
  'lead_id · brief_generated_at',
  'brief_delivered · meeting_id',
  'notes · win_loss · reason',
  'Appended on each run',
].forEach((t, i) => {
  s.addText('· ' + t, {
    x: x4 + 0.1, y: bY + 3.1 + i * 0.185, w: w4 - 0.15, h: 0.17,
    fontSize: 7.5, color: C.dim, fontFace: FONT,
  });
});

// Trigger card
card(s, x4, bY + 3.95, w4, 1.72, C.card2);
s.addText('CLI TRIGGER', {
  x: x4 + 0.1, y: bY + 4.02, w: w4 - 0.15, h: 0.18,
  fontSize: 6.5, bold: true, color: C.dim, fontFace: FONT, charSpacing: 1,
});
s.addShape(pptx.ShapeType.roundRect, {
  x: x4 + 0.1, y: bY + 4.24, w: w4 - 0.15, h: 0.36, rectRadius: 0.04,
  fill: { color: '0D0D30' }, line: { color: C.teal, width: 0.5, transparency: 60 },
});
s.addText('node phase5-call-brief.js L001', {
  x: x4 + 0.15, y: bY + 4.24, w: w4 - 0.25, h: 0.36,
  valign: 'middle', fontSize: 8, color: C.teal, fontFace: 'Courier New',
});
[
  'Reads all 4 sheets in parallel',
  'Finds lead_id row in each tab',
  'Runs all plugins + news fetch',
  'Writes .md + appends Sheets row',
].forEach((t, i) => {
  s.addText('→ ' + t, {
    x: x4 + 0.1, y: bY + 4.68 + i * 0.18, w: w4 - 0.15, h: 0.17,
    fontSize: 7, color: C.body, fontFace: FONT,
  });
});

// ── Column dividers ──────────────────────────────────────────
[x2, x3, x4].forEach(cx => {
  s.addShape(pptx.ShapeType.line, {
    x: cx - 0.14, y: bY, w: 0, h: 6.1,
    line: { color: C.white, width: 0.3, transparency: 84 },
  });
});

// ── Bottom bar ────────────────────────────────────────────────
s.addShape(pptx.ShapeType.rect, {
  x: 0, y: 7.3, w: W, h: 0.2,
  fill: { color: C.deep, transparency: 20 },
  line: { color: C.white, width: 0, transparency: 100 },
});
s.addText('Northwind Bio GTM Pipeline · Phase 5 Brief Generation Architecture  ·  phase5-call-brief.js — 459 lines · 5 plugins · 8 output sections', {
  x: PAD, y: 7.32, w: W - PAD * 2, h: 0.16,
  fontSize: 6.5, color: C.dim, fontFace: FONT, align: 'center',
});

// ── Write ─────────────────────────────────────────────────────
pptx.writeFile({ fileName: './pipeline-ph5.pptx' })
  .then(() => console.log('✅  Written: pipeline-ph5.pptx'))
  .catch(e  => console.error('❌', e.message));
