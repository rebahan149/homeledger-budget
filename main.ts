// HomeLedger — hand-in program (Node 22, standard library only).
//
// The planner itself is the app/ folder beside this file: plain static
// files (index.html, data.js, state.js, charts.js, views.js, main.js,
// style.css) a browser opens directly — no build step, no network, no
// storage. The book's state lives in app/state.js, seeded from the sample
// household in app/data.js; every page recomputes its numbers from the
// entries, so an edit anywhere is reflected everywhere.
//
// This program hands the entry in: it copies app/ and screenshots/ into
// /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from the vendored library. The
// vendor file is the kit's, unchanged — the scorer rebuilds the dossier
// with its own copy and compares byte for byte, so the options below must
// stay exactly as the kit's starter passes them.
//
// Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The caps mirror the scorer's gate: at most 4 screenshots of 256 KiB,
// at most 993 files and directories and 16 MiB under app/, and a dossier
// text cap of 160 KiB.
writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

console.log('HomeLedger: app/, screenshots/ and dossier.json written to ' + out);
