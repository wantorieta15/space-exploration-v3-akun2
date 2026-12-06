// gardens.js — SEEDSHIP's planting: vaults, stages, tending, selling.
//
// Plant a seed vault on a barren world and it starts terraforming: after
// 15 seconds it Sprouts, after 40 it is a Garden, after 90 it Blooms.
// Tending a grown world (fly close and press T) harvests its biomass
// into the hold; a Bloom world pays double. Biomass sells at an ark
// station, and a docked ark also sells fresh seed vaults — the further
// ark pays more per biomass, so a full hold is a route decision.

import { SHIP, BIO_VALUE, HOP_PAY_BONUS, STAGES, STAGE_BIO, STAGE_TICKS } from './config.js';
import { distanceTo } from './ship.js';

export function stageAt(world, tick) {
  if (world.plantedTick < 0) return 0;
  const age = tick - world.plantedTick;
  if (age >= STAGE_TICKS[3]) return 3;
  if (age >= STAGE_TICKS[2]) return 2;
  if (age >= STAGE_TICKS[1]) return 1;
  return 0;
}

export function stepWorlds(field, tick) {
  for (const w of field.worlds) {
    if (w.tendCooldown > 0) w.tendCooldown -= 1;
    const next = stageAt(w, tick);
    if (next > w.stage) {
      w.stage = next;
      w.stageNote = STAGES[next];
    }
  }
}

export function plantVault(state) {
  const ship = state.ship;
  if (ship.seeds <= 0) return 'Seed hold empty — buy vaults at an ark (U to dock).';
  let best = null;
  let bestD = Infinity;
  for (const w of state.field.worlds) {
    if (w.plantedTick >= 0) continue;
    const d = distanceTo(ship, w) - w.radius;
    if (d < bestD) { bestD = d; best = w; }
  }
  if (!best || bestD > SHIP.plantRange) return 'No barren world in plant range — fly closer to one.';
  ship.seeds -= 1;
  best.plantedTick = state.tick;
  best.stage = 0;
  state.field.plantedCount += 1;
  state.score += 5;
  return `Vault planted on ${best.name} (${best.kindName}) — it Sprouts in 15s. ${ship.seeds} vaults left.`;
}

export function tendWorld(state) {
  const ship = state.ship;
  let best = null;
  let bestD = Infinity;
  for (const w of state.field.worlds) {
    if (w.stage < 1 || w.tendCooldown > 0) continue;
    const d = distanceTo(ship, w) - w.radius;
    if (d < bestD) { bestD = d; best = w; }
  }
  if (!best || bestD > SHIP.plantRange) return 'No growing world in tend range — fly to a planted one.';
  const gain = STAGE_BIO[best.stage] * (best.stage === 3 ? 2 : 1);
  ship.bio += gain;
  best.tended += 1;
  best.tendCooldown = 600;
  state.field.tendedCount += 1;
  state.score += gain;
  return `Tended ${best.name} (${STAGES[best.stage]}): +${gain} BIO aboard.`;
}

export function dockAtArk(state) {
  const ship = state.ship;
  let best = null;
  let bestD = Infinity;
  for (const a of state.field.arks) {
    const d = distanceTo(ship, a) - a.radius;
    if (d < bestD) { bestD = d; best = a; }
  }
  if (!best || bestD > SHIP.dockRange) return 'No ark in dock range — fly to an ark ring.';
  // Docking refuels the ship: a full tank costs 15 CR at the pump.
  let fuelNote = '';
  if (ship.fuel < 100 && state.resources.credits >= 15) {
    state.resources.credits -= 15;
    ship.fuel = 100;
    fuelNote = ' Tanks refuelled (15 CR).';
  }
  const units = Math.floor(ship.bio);
  let saleNote = '';
  if (units > 0) {
    const perUnit = BIO_VALUE + HOP_PAY_BONUS[best.index];
    const payout = units * perUnit;
    ship.bio = 0;
    state.resources.credits += payout;
    state.resources.bio += units;
    state.creditsEarned += payout;
    state.score += payout;
    state.deliveries += 1;
    saleNote = ` Sold ${units} BIO: +${payout} CR (${perUnit} per unit).`;
  }
  // Arks sell seed vaults: 4 CR each, up to 12 aboard.
  let seedNote = '';
  if (ship.seeds < 12 && state.resources.credits >= 4) {
    const buy = Math.min(12 - ship.seeds, Math.floor(state.resources.credits / 4));
    if (buy > 0) {
      ship.seeds += buy;
      state.resources.credits -= buy * 4;
      seedNote = ` Bought ${buy} vaults (4 CR each).`;
    }
  }
  if (!saleNote && !seedNote) return `${best.name}: nothing to sell, hold full of vaults.${fuelNote}`;
  return `${best.name}:${saleNote}${seedNote}${fuelNote}`;
}
