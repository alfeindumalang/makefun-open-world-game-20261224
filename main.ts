// Lentera Archipelago — hand-in program for make.fun's open world bounty.
// The playable game is the static site under game/ (open game/index.html in a
// desktop browser; it needs no network and no build step). This program does
// the handing in: it copies game/ and screenshots/ into the output folder the
// grader provides (MAKEFUN_OUTPUT_DIR locally, /output on the grader) and
// writes dossier.json with the vendored make.fun library, byte for byte the
// way the scorer recomputes it. The repository is only ever read, never
// written, so a read-only mount is fine; two runs produce identical bytes.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps: text_max_bytes shapes the dossier text; the rest make
// this program refuse exactly what the scorer would refuse.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, caps);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`Lentera Archipelago handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) in ${outputDir}`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
