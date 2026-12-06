// ark.js — SEEDSHIP's ark field: garden worlds, leviathans, arks.
//
// The field is built once from the seed. 300 garden worlds wait for seed
// vaults; 15 void leviathans drift between them, hunting the ship. Four
// ark stations buy biomass and sell seed vaults. Rocks are shelter and
// scenery. Worlds are the map's places: each has a kind, a colour and a
// value, and planting a vault on one starts its terraforming.

import {
  WORLD_W, WORLD_H, VAULT_COUNT, LEVIATHAN_COUNT, LEVIATHAN_NAMES,
  WORLD_KINDS, WORLD_PALETTE, REGION_NAMES, ARK_NAMES,
  WORLD_NAMES_A, WORLD_NAMES_B,
} from './config.js';
import { makeRng, pick, range, intRange } from './random.js';

export function buildField(seedText) {
  const rng = makeRng(seedText, 'ark');
  const nameRng = makeRng(seedText, 'names');
  const worlds = [];
  for (let i = 0; i < VAULT_COUNT; i++) {
    const kind = intRange(rng, 0, WORLD_KINDS.length - 1);
    worlds.push({
      id: i,
      name: pick(nameRng, WORLD_NAMES_A) + pick(nameRng, WORLD_NAMES_B),
      kind,
      kindName: WORLD_KINDS[kind],
      color: WORLD_PALETTE[kind],
      x: range(rng, 200, WORLD_W - 200),
      y: range(rng, 200, WORLD_H - 200),
      radius: range(rng, 30, 56),
      ring: rng() < 0.35,
      stage: 0,
      plantedTick: -1,
      tended: 0,
      tendCooldown: 0,
      value: intRange(rng, 10, 26),
    });
  }
  const leviathans = [];
  for (let i = 0; i < LEVIATHAN_COUNT; i++) {
    leviathans.push({
      id: i,
      name: LEVIATHAN_NAMES[i],
      x: range(rng, 300, WORLD_W - 300),
      y: range(rng, 300, WORLD_H - 300),
      vx: 0,
      vy: 0,
      radius: range(rng, 26, 38),
      hp: 100,
      dead: false,
      biteCooldown: 0,
    });
  }
  const rocks = [];
  for (let i = 0; i < 40; i++) {
    rocks.push({
      x: range(rng, 120, WORLD_W - 120),
      y: range(rng, 120, WORLD_H - 120),
      radius: range(rng, 24, 54),
      spin: range(rng, -0.01, 0.01),
      angle: range(rng, 0, Math.PI * 2),
    });
  }
  // Ark stations sit in a central diamond so the run starts mid-field.
  const arks = ARK_NAMES.map((name, i) => ({
    name,
    x: 900 + i * 600,
    y: 900 + (i % 2) * 600,
    radius: 58,
    index: i,
  }));
  const stars = [];
  for (let i = 0; i < 420; i++) {
    stars.push({
      x: range(rng, 0, WORLD_W),
      y: range(rng, 0, WORLD_H),
      size: range(rng, 0.6, 2.2),
      twinkle: range(rng, 0, Math.PI * 2),
    });
  }
  const nebulas = [];
  for (let i = 0; i < 7; i++) {
    nebulas.push({
      x: range(rng, 0, WORLD_W),
      y: range(rng, 0, WORLD_H),
      radius: range(rng, 260, 520),
      hue: pick(rng, [120, 90, 160, 200, 60]),
    });
  }
  return {
    worlds,
    leviathans,
    rocks,
    arks,
    stars,
    nebulas,
    region: pick(nameRng, REGION_NAMES),
    plantedCount: 0,
    tendedCount: 0,
    slainCount: 0,
  };
}

export function fieldGardenPercent(field) {
  const grown = field.worlds.filter((w) => w.stage >= 2).length;
  return Math.round((grown / field.worlds.length) * 100);
}

export function nearestWorld(field, x, y, unplantedOnly) {
  let best = null;
  let bestD = Infinity;
  for (const w of field.worlds) {
    if (unplantedOnly && w.plantedTick >= 0) continue;
    const d = Math.hypot(w.x - x, w.y - y);
    if (d < bestD) { bestD = d; best = w; }
  }
  return { world: best, dist: bestD };
}
