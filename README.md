# gtm-engine

A 5-phase outbound GTM pipeline for B2B biotech sales — from lead generation to pre-call intelligence briefs. Built with Node.js, Apollo.io, Google Sheets, and Clay.

![Node](https://img.shields.io/badge/node-18%2B-339933)
![License](https://img.shields.io/badge/license-MIT-green)

> **All sample data in this repo is fictional.** This is a sanitized, generic release of a
> go-to-market engine originally built as a trial project. The demo company (*Northwind Bio*),
> its prospects, competitors, case studies, and every email address (`*.example`) are invented
> stand-ins. No client, customer, or prospect data is included.

## Pipeline Overview

| Phase | Script | What it does |
|---|---|---|
| 1 | `phase1-lead-gen.js` | Apollo.io search → ICP-scored leads → Google Sheets |
| 1b | `phase1b-apollo-to-csv.js` | Apollo.io search → `leads.csv` (standalone, no Sheets) |
| import | `import-clay.js` | Clay XLSX export → scored leads → Google Sheets |
| 2 | `phase2-enrich-profiles.js` | Persona typing, pain mapping, warm score → Person Profiles tab |
| 3 | `phase3-email-sequences.js` | 5-touch personalised email sequences → `sequences/` folder |
| 4 | `phase4-schedule-meeting.js` | Timezone-aware slot generation + scheduling docs → `meetings/` |
| 5 | `phase5-call-brief.js` | 8-section pre-call intelligence brief → `meeting-briefs/` |

Google Sheets is the shared data store with 4 tabs: **Lead Master**, **Person Profiles**, **Email Conversations**, **Meetings Pipeline**.

ICP logic is fully config-driven via `icp-config.json`.

## See it run — no keys required

```bash
npm install
npm run demo
```

That drives all five phases against five fictional leads using a local JSON file instead of
Google Sheets, and writes 25 email touches, 5 scheduling packs, and 5 pre-call briefs.

A committed snapshot of exactly that run lives in **[`examples/`](examples/)** — start with
[`examples/meeting-briefs/L002_brief.md`](examples/meeting-briefs/L002_brief.md) for the
deepest artifact, or diff `examples/sequences/L001_touch1.md` against `L004_touch1.md` to see
persona and warm-score branching change the copy.

The five leads span all three ICPs, all three persona types, and four timezones; one has no
funding or hiring signal so the cold path is visible too.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Google Sheets credentials

1. Create a Google Cloud project and enable the Sheets API
2. Create a Service Account and download the JSON key
3. Copy it to `credentials.json` (see `credentials.example.json` for structure)
4. Share your Google Sheet with the service account email

### 3. Environment variables

```bash
cp .env.example .env
# Fill in APOLLO_API_KEY and SPREADSHEET_ID
```

### 4. ICP configuration

Edit `icp-config.json` to match your product, ICPs, and value proposition.

## Running the pipeline

Every command below talks to Google Sheets by default. Prefix any of them with
`SHEETS_BACKEND=local` to run against a local JSON file instead — no credentials, no API calls.

```bash
# Phase 1: Pull leads from Apollo → Google Sheets
node phase1-lead-gen.js

# Phase 1b: Pull leads from Apollo → leads.csv (no Sheets needed)
node phase1b-apollo-to-csv.js
node phase1b-apollo-to-csv.js --leads 20 --mock   # test without API

# Import from Clay export
node import-clay.js /path/to/your_clay_export.xlsx

# Phase 2: Enrich profiles
node phase2-enrich-profiles.js [--min-score 60] [--dry-run]

# Phase 3: Generate email sequences
node phase3-email-sequences.js [--min-warm 50] [--dry-run]

# Phase 4: Schedule meeting for a lead
node phase4-schedule-meeting.js L001

# Phase 5: Generate pre-call brief
node phase5-call-brief.js L001
```

## Output artefacts

- `sequences/[lead_id]_touch[1-5].md` — personalised email copy
- `meetings/[lead_id]_scheduling.md` — scheduling email + calendar invite
- `meeting-briefs/[lead_id]_brief.md` — 8-section pre-call intelligence brief

These are gitignored at the repo root (they'd be real prospect data in production). The
`examples/` folder holds a committed run against fictional leads instead.

## Slide generators

```bash
node make-pipeline.js   # pipeline architecture diagram → pipeline-ph5.pptx
node make-slides.js     # phase 4+5 demo slides → slides-ph4-ph5.pptx
node make-brief.js      # single-slide pre-call brief → brief.pptx
```

## Standalone pages

Open either straight in a browser — no build step, no server:

- `index.html` — the demo walkthrough: the full pipeline end to end, with a worked example lead
  moving from Apollo search through to a pre-call brief.
- `roi-calculator.html` — an interactive ROI model you can hand to a prospect on a call.

## Tech stack

- **Runtime**: Node.js (no framework)
- **Lead source**: Apollo.io REST API
- **Data store**: Google Sheets via `googleapis`
- **Enrichment**: Clay (XLSX import) + stub hooks for Clay API
- **Presentations**: pptxgenjs
- **Config**: `icp-config.json` — swap ICPs without touching code

## Making it yours

Everything product-specific lives in two places:

1. `icp-config.json` — company name, value proposition, and the three ICP definitions that drive
   scoring, persona typing, and which email sequence a lead receives.
2. The copy blocks at the top of `phase3-email-sequences.js`, `phase4-schedule-meeting.js`, and
   `phase5-call-brief.js` — sequence templates, competitor battlecards, and brief sections.

Swap those and the pipeline runs against your own market without touching the plumbing.

## License

MIT © Fedor Lipskerov
