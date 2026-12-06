// main.ts — SEEDSHIP entry program (Node 22, standard library only).
//
// This program hands the game in. It runs in a fresh container with no
// network, a read-only repository and a writable /output (or the directory
// named by MAKEFUN_OUTPUT_DIR outside the grader). Three steps, in order:
// check, copy, dossier.
//
// Check: the game on disk must be the game the title promises. Every
// count in the title (300 vault runs, 130 world kinds, 90 ark contracts,
// 15 void leviathans, 300 medals, 7 modes) is a constant in
// game/src/config.js, every mode name appears there too, index.html names
// the game, and screenshots/ holds exactly the four named shots, each
// under the 256 KiB cap. Anything off fails fast with a plain message.
//
// Copy: game/ and screenshots/ are mirrored into the output directory.
//
// Dossier: /output/dossier.json is written by the kit's buildDossier from
// vendor/makefun-game.ts (verbatim from the kit, never edited) and chmod
// 0644. Files are written directly, never via a temp file plus rename.
//
// The program runs twice on the grader and both runs must write the same
// bytes, so there is no clock, no random call and no absolute path in
// here: the summary goes to stdout only, never into /output.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import {
  chmodSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const REPO = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const TITLE =
  'SEEDSHIP: 300 vault runs, 130 world kinds, 90 ark contracts, 15 void leviathans, 300 seed medals, 7 modes';
const SEED = 'seed-13';
const SHOT_LIMIT = 262144;

// What the title promises, as (label, needle, file) triples. The needle
// must appear verbatim in the file; the label is what the failure names.
const PROMISES: Array<[string, string, string]> = [
  ['vault runs', 'VAULT_COUNT = 300', 'game/src/config.js'],
  ['world kinds', 'WORLD_KIND_COUNT = 130', 'game/src/config.js'],
  ['ark contracts', 'CONTRACT_COUNT = 90', 'game/src/config.js'],
  ['leviathans', 'LEVIATHAN_COUNT = 15', 'game/src/config.js'],
  ['medals', 'MEDAL_COUNT = 300', 'game/src/config.js'],
  ['modes', 'MODE_COUNT = 7', 'game/src/config.js'],
  ['game title', 'SEEDSHIP', 'game/index.html'],
];
const MODE_NAMES = [
  'Plant', 'Tend', 'Escort', 'Hunt', 'Race', 'Trade', 'Survey',
];
// Cover first: title, live planting, seed atlas, run report.
const SHOT_NAMES = ['1-start.jpg', '2-play.jpg', '3-map.jpg', '4-end.jpg'];

// The scorer's own caps, as the kit documents them.
const CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function die(message: string): never {
  console.error(`entry check failed: ${message}`);
  process.exit(1);
}

function textOf(rel: string): string {
  const path = join(REPO, rel);
  if (!existsSync(path)) die(`${rel} is missing`);
  return readFileSync(path, 'utf8');
}

function verifyPromises(): void {
  for (const [label, needle, rel] of PROMISES) {
    if (!textOf(rel).includes(needle)) {
      die(`${label} promise not found in ${rel} (looked for ${needle})`);
    }
  }
  verifyModes();
  verifySeed();
}

function verifyModes(): void {
  const config = textOf('game/src/config.js');
  for (const mode of MODE_NAMES) {
    if (!config.includes(`'${mode}'`)) die(`mode ${mode} is missing from game/src/config.js`);
  }
}

function verifySeed(): void {
  const boot = textOf('game/src/main.js');
  if (!boot.includes(`'${SEED}'`)) die(`seed ${SEED} is not the boot seed in game/src/main.js`);
}

function verifyShots(): void {
  const dir = join(REPO, 'screenshots');
  if (!existsSync(dir)) die('screenshots/ is missing');
  const found = readdirSync(dir).filter((name) => !name.startsWith('.')).sort();
  if (found.length !== SHOT_NAMES.length) {
    die(`expected ${SHOT_NAMES.length} screenshots, found ${found.length}: ${found.join(', ')}`);
  }
  for (const name of SHOT_NAMES) {
    if (!found.includes(name)) die(`screenshot ${name} is missing`);
    const size = statSync(join(dir, name)).size;
    if (size > SHOT_LIMIT) die(`screenshot ${name} is ${size} bytes, over the 256 KiB cap`);
  }
}

function main(): void {
  verifyPromises();
  verifyShots();
  mkdirSync(OUT, { recursive: true });
  cpSync(join(REPO, 'game'), join(OUT, 'game'), { recursive: true });
  mkdirSync(join(OUT, 'screenshots'), { recursive: true });
  cpSync(join(REPO, 'screenshots'), join(OUT, 'screenshots'), { recursive: true });
  let dossier: string;
  try {
    dossier = buildDossier(OUT, CAPS);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      process.exitCode = 1;
      return;
    }
    throw err;
  }
  const dossierPath = join(OUT, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  chmodSync(dossierPath, 0o644);
  const sha = createHash('sha256').update(dossier).digest('hex');
  console.log(`entry: ${TITLE}`);
  console.log(`seed: ${SEED} modes: ${MODE_NAMES.join(', ')}`);
  console.log(`shots: ${SHOT_NAMES.join(', ')}`);
  console.log(`dossier: ${dossier.length} bytes sha256 ${sha}`);
}

main();
