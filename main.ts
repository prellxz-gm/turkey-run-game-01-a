// Farmyard Dash — the hand-in program (Node 22, standard library only).
// It gathers the game and its screenshots from beside this file into the
// output directory and writes the dossier the judge reads, using the
// vendored make.fun library. Run it locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// The grader runs it twice into /output and expects identical bytes.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: keep the hand-in inside every one of them.
const DOSSIER_TEXT_BYTES = 163840;
const SHOT_LIMIT = { max: 4, max_bytes: 262144 };
const GAME_LIMITS = { game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000 };

function copyTree(source, target) {
  cpSync(source, target, { recursive: true });
}

function countShots(dir) {
  if (!existsSync(dir)) return 0;
  return readdirSync(dir).filter((name) => !name.startsWith('.')).length;
}

if (!existsSync(join(repoRoot, 'game', 'index.html'))) {
  throw new Error('game/index.html missing from repository');
}

// NOTE: never delete the output directory itself — in the grader it is a
// mounted volume and removing it throws EBUSY (Device or resource busy),
// which killed the first submit (exit 1 in 352 ms). mkdir only, like the
// kit starter: the grader starts from an empty /output and runs the
// program twice over the same files, so overwriting is enough.
mkdirSync(outputDir, { recursive: true });
copyTree(join(repoRoot, 'game'), join(outputDir, 'game'));
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  copyTree(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'));
}
const shotCount = countShots(join(outputDir, 'screenshots'));
if (shotCount < 3 || shotCount > SHOT_LIMIT.max) {
  throw new Error(`expected 3 to ${SHOT_LIMIT.max} screenshots, found ${shotCount}`);
}

const dossier = buildDossier(outputDir, {
  text_max_bytes: DOSSIER_TEXT_BYTES,
  screenshots: SHOT_LIMIT,
  ...GAME_LIMITS,
});
writeFileSync(join(outputDir, 'dossier.json'), dossier);

// Sanity: the dossier we just wrote must be the one the library produced,
// and the game entry point must be present in the output.
const written = readFileSync(join(outputDir, 'dossier.json'));
if (!written.equals(Buffer.from(dossier))) throw new Error('dossier write mismatch');
const entry = statSync(join(outputDir, 'game', 'index.html'));
if (!entry.isFile() || entry.size === 0) throw new Error('game/index.html missing from output');
