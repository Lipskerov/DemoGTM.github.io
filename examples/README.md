# Examples — five leads, all the way through

Every file here was produced by the scripts in this repo, run end to end against five
**fictional** leads. Nothing is hand-written, and no real person or company appears.

```
5 leads  →  5 enriched profiles  →  25 email touches  →  5 scheduling packs  →  5 pre-call briefs
```

## The five leads

Chosen to span all three ICPs, all three persona types, and four timezones — so the branching
in each phase is actually visible rather than five near-identical outputs.

| ID | Persona | Title | Company | ICP | Signal | Warm |
|---|---|---|---|---|---|---|
| L001 | researcher | Head of R&D | CellarBio | icp1 · Cell Cultivators | Series A $8M | 100 |
| L002 | operator | VP Manufacturing | BioScale GmbH | icp2 · Biopharma Ops | hiring, 7 roles | 100 |
| L003 | founder | Founder | MycoPure | icp3 · Alt Protein Builders | Seed $3.2M | 100 |
| L004 | operator | Director Process Dev | FermentaTech | icp2 · Biopharma Ops | *none* | 75 |
| L005 | founder | CEO | AltProtein Labs | icp3 · Alt Protein Builders | hiring, 12 roles | 100 |

L004 is deliberately the cold one — no funding or hiring signal, so you can see the warm score
drop to 75 and the copy soften accordingly.

## What's in here

| Folder | Files | Phase | What it shows |
|---|---|---|---|
| `sequences/` | 25 | 3 | 5-touch email sequences, Day 1 → 4 → 8 → 14 → 21 |
| `meetings/` | 5 | 4 | Scheduling email, timezone-matched slots, calendar invite, reminders |
| `meeting-briefs/` | 5 | 5 | 8-section pre-call briefs, ~175 lines each |
| `sheet-tabs.json` | 1 | 1–5 | The shared data store after the full run — all five tabs |

Good places to start: `meeting-briefs/L002_brief.md` for the deepest artifact, and
`sequences/L004_touch1.md` vs `sequences/L001_touch1.md` to see persona-driven copy diverge.

## Reproducing this

No API keys, no Google account, no network:

```bash
npm install
npm run demo
```

That runs the pipeline against a local JSON file instead of Google Sheets
(`SHEETS_BACKEND=local`) and rewrites `sequences/`, `meetings/`, and `meeting-briefs/` at the
repo root. This folder is a committed snapshot of that output.

To run it a phase at a time:

```bash
export SHEETS_BACKEND=local
node seed-demo-leads.js            # 5 fictional leads → "Lead Master"
node phase2-enrich-profiles.js     # persona, pains, warm score
node phase3-email-sequences.js     # 5 touches per lead
node phase4-schedule-meeting.js L001
node phase5-call-brief.js L001
```

## What's stubbed

The briefs mark two things as pending rather than inventing them:

- **Live news** — needs `NEWS_API_KEY` or `PERPLEXITY_API_KEY` in `.env`. Each brief prints the
  exact query it would run.
- **Zoom links** — real scheduling would come from a calendar integration.

Everything else — ICP scoring, persona typing, pain mapping, warm scoring, copy generation,
timezone slot selection, competitor battlecards, objection handling — is computed by the code.
