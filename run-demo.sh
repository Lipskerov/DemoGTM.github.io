#!/usr/bin/env bash
# Run the whole pipeline end to end against 5 fictional leads, with no API keys
# and no Google account. Output lands in sequences/, meetings/ and
# meeting-briefs/; examples/ holds a committed snapshot of the same run.
set -euo pipefail

export SHEETS_BACKEND=local

LEADS=(L001 L002 L003 L004 L005)

# Start clean — the local store appends, so a second run would double up.
rm -rf .local-sheets.json sequences meetings meeting-briefs

echo "── Seed ────────────────────────────────────────────"
node seed-demo-leads.js

echo "── Phase 2 · enrich profiles ───────────────────────"
node phase2-enrich-profiles.js

echo "── Phase 3 · email sequences ───────────────────────"
node phase3-email-sequences.js

for id in "${LEADS[@]}"; do
  echo "── Phase 4 · schedule $id ──────────────────────────"
  node phase4-schedule-meeting.js "$id"
  echo "── Phase 5 · brief $id ─────────────────────────────"
  node phase5-call-brief.js "$id"
done

echo
echo "✅ Demo complete"
echo "   sequences/      $(find sequences      -name '*.md' | wc -l | tr -d ' ') files"
echo "   meetings/       $(find meetings       -name '*.md' | wc -l | tr -d ' ') files"
echo "   meeting-briefs/ $(find meeting-briefs -name '*.md' | wc -l | tr -d ' ') files"
echo
echo "   Start with meeting-briefs/L002_brief.md"
