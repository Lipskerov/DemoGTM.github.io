// seed-demo-leads.js — write 5 fictional leads into the "Lead Master" tab.
//
// Normally Phase 1 (Apollo) or import-clay.js fills this tab. This seeds it
// directly so the rest of the pipeline can be demonstrated end to end with no
// API keys and no real prospect data. The five personas are the same invented
// ones used by `phase1b-apollo-to-csv.js --mock`, chosen to span all three
// ICPs, all three persona types, and four timezones.
//
//   SHEETS_BACKEND=local node seed-demo-leads.js

require('dotenv').config();
const sheets = require('./sheets.js');

const now = new Date().toISOString().slice(0, 10);

const HEADER = [
  'lead_id', 'full_name', 'first_name', 'last_name', 'title', 'company',
  'company_domain', 'email', 'email_confidence', 'linkedin_url', 'icp_tag',
  'icp_score', 'vertical', 'company_size', 'location', 'signal_yn',
  'signal_detail', 'status', 'source', 'imported_at',
];

const LEADS = [
  ['L001', 'Sarah Chen', 'Sarah', 'Chen', 'Head of R&D', 'CellarBio',
   'cellarbio.example', 's.chen@cellarbio.example', 'verified',
   'linkedin.example/in/schen', 'icp1', 90, 'cultivated meat', '45',
   'Boston, USA', 'yes', 'Series A $8M (2024-10-15)', 'new', 'demo', now],

  ['L002', 'Markus Hoffmann', 'Markus', 'Hoffmann', 'VP Manufacturing', 'BioScale GmbH',
   'bioscale.example', 'm.hoffmann@bioscale.example', 'high',
   'linkedin.example/in/mhoffmann', 'icp2', 90, 'biopharma', '180',
   'Munich, Germany', 'yes', 'actively_hiring: 7 open roles', 'new', 'demo', now],

  ['L003', 'Priya Nair', 'Priya', 'Nair', 'Founder', 'MycoPure',
   'mycopure.example', 'priya@mycopure.example', 'high',
   'linkedin.example/in/pnair', 'icp3', 90, 'mycoprotein', '12',
   'Bangalore, India', 'yes', 'Seed $3.2M (2025-01-20)', 'new', 'demo', now],

  ['L004', 'Yuki Tanaka', 'Yuki', 'Tanaka', 'Director Process Dev', 'FermentaTech',
   'fermentatech.example', 'y.tanaka@fermentatech.example', 'medium',
   'linkedin.example/in/ytanaka', 'icp2', 85, 'precision fermentation', '95',
   'Osaka, Japan', '', '', 'new', 'demo', now],

  ['L005', 'David Okafor', 'David', 'Okafor', 'CEO', 'AltProtein Labs',
   'altproteinlabs.example', 'd.okafor@altproteinlabs.example', 'verified',
   'linkedin.example/in/dokafor', 'icp3', 80, 'alt protein', '60',
   'Lagos, Nigeria', 'yes', 'actively_hiring: 12 open roles', 'new', 'demo', now],
];

(async () => {
  await sheets.appendRows('leads', [HEADER, ...LEADS]);
  console.log(`\n✅ Seeded ${LEADS.length} demo leads into "Lead Master"`);
  console.log('   Next: node phase2-enrich-profiles.js\n');
})();
