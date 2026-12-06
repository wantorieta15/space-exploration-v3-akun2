// engine.js — SEEDSHIP simulation: one fixed step, one state.
//
// The whole game lives here and nowhere else: the ship flies, vaults get
// planted, worlds terraform, leviathans hunt, the cannon answers, arks
// buy biomass, contracts tick down. Rendering only reads this state.
// Determinism: the step uses the seeded field and fixed 1/60 ticks only.

import { STEP, WORLD_W, WORLD_H, START_RESOURCES, CONTRACT_DEAL_COUNT, MODE_NAMES, STAGES } from './config.js';
import { buildField, fieldGardenPercent } from './ark.js';
import { newShip, stepShip, isAdrift } from './ship.js';
import { stepWorlds, plantVault, tendWorld, dockAtArk } from './gardens.js';
import { stepLeviathans, fireCannon } from './leviathans.js';
import { buildContracts, dealNext, tickContracts, creditContracts, medalCountFor } from './contracts.js';

export const LOG_MAX = 7;

export function createGame(seedText) {
  const field = buildField(seedText);
  const home = field.arks[0];
  const ship = newShip(home.x, home.y + 160);
  const state = {
    seed: seedText,
    field,
    ship,
    mode: 'Plant',
    tick: 0,
    score: 0,
    creditsEarned: 0,
    resources: { ...START_RESOURCES },
    log: [],
    contracts: buildContracts(seedText),
    contractsDone: 0,
    deliveries: 0,
    blooms: 0,
    shotsFired: 0,
    lastBite: -9999,
    medals: 0,
    toast: '',
    toastUntil: 0,
    over: false,
    overReason: '',
    showMap: false,
  };
  for (let i = 0; i < CONTRACT_DEAL_COUNT; i++) dealNext(state.contracts);
  logLine(state, `Seed run opened at ${home.name} (${field.region}). Plant the vaults.`);
  logLine(state, 'W thrust, A/D turn, S brake. E plants a vault. T tends a world. Space fires.');
  logLine(state, 'Leviathans hunt the ship — the cannon answers. Arks buy biomass and sell vaults.');
  return state;
}

export function logLine(state, text) {
  if (state.log.length > 0) {
    const last = state.log[state.log.length - 1];
    // Lines that repeat back-to-back (planting run, missed tends) are
    // logged once, so the log reads like a diary instead of a stuck key.
    for (const p of ['Vault planted', 'No growing world in tend range']) {
      if (text.startsWith(p) && last.startsWith(p)) return;
    }
  }
  if (state.log.length > 0 && state.log[state.log.length - 1] === text) return;
  state.log.push(text);
  if (state.log.length > LOG_MAX) state.log.shift();
}

export function toast(state, text, ticks) {
  state.toast = text;
  state.toastUntil = state.tick + (ticks || 150);
}

export function settleContracts(state) {
  for (const c of state.contracts.active) {
    if (c.status === 'done') {
      logLine(state, `Contract #${c.id} complete: +${c.reward} CR.`);
      toast(state, `CONTRACT DONE  +${c.reward} CR`, 150);
      c.status = 'paid';
      dealNext(state.contracts);
    }
  }
}

// Worlds that just changed growth stage pay out here: a Bloom counts
// for the bloom contract, and Gardens and Blooms get a log line.
// (Sprouting stays silent — three hundred of those would flood the log.)
function settleWorldStages(state) {
  for (const w of state.field.worlds) {
    if (w.stageNote) {
      if (w.stage === 3) {
        state.blooms += 1;
        creditContracts(state, 'bloom', 1);
      }
      if (w.stage >= 2) logLine(state, `${w.name} is now ${w.stageNote} — tend it for biomass.`);
      w.stageNote = null;
    }
  }
}

// A run ends two ways: the hull gives out, or the fuel does.
function checkRunEnd(state) {
  if (state.ship.hull <= 0) {
    state.over = true;
    state.overReason = 'Hull torn apart by a void leviathan.';
    logLine(state, 'HULL FAILURE — a leviathan took the seedship.');
    return;
  }
  if (isAdrift(state.ship)) {
    state.over = true;
    state.overReason = 'Out of fuel, adrift among the garden worlds.';
    logLine(state, 'OUT OF FUEL — the run ends adrift.');
  }
}

export function stepGame(state, input) {
  if (state.over) return;
  state.tick += 1;
  stepShip(state.ship, input);
  stepWorlds(state.field, state.tick);
  settleWorldStages(state);
  stepLeviathans(state);
  if (state.lastBite === state.tick) {
    logLine(state, 'A leviathan bit the hull! Fire the cannon (Space).');
  }
  if (input.plant) {
    const msg = plantVault(state);
    logLine(state, msg);
    if (msg.startsWith('Vault planted')) creditContracts(state, 'plant', 1);
  }
  if (input.tend) {
    const msg = tendWorld(state);
    logLine(state, msg);
    if (msg.startsWith('Tended')) creditContracts(state, 'tend', 1);
  }
  if (input.fire) {
    const msg = fireCannon(state);
    if (msg) {
      logLine(state, msg);
      if (msg.indexOf('slain') !== -1) {
        toast(state, 'LEVIATHAN SLAIN', 180);
        creditContracts(state, 'slay', 1);
      }
    }
  }
  if (input.dock) {
    const msg = dockAtArk(state);
    logLine(state, msg);
    if (msg.indexOf('Sold') !== -1) {
      toast(state, 'BIO SOLD', 120);
      creditContracts(state, 'sell', 1);
    }
  }
  if (input.jump) {
    const names = MODE_NAMES;
    const idx = names.indexOf(state.mode);
    state.mode = names[(idx + input.jump + names.length) % names.length];
    logLine(state, `Mode: ${state.mode}.`);
  }
  const retired = tickContracts(state.contracts);
  for (const c of retired) {
    logLine(state, `Contract #${c.id} expired — the run moves on.`);
    dealNext(state.contracts);
  }
  settleContracts(state);
  checkRunEnd(state);
  state.medals = medalCountFor(state);
}

export function snapshot(state) {
  return JSON.stringify({
    tick: state.tick,
    ship: [Math.round(state.ship.x * 100), Math.round(state.ship.y * 100), Math.round(state.ship.fuel * 100), Math.round(state.ship.bio * 100)],
    score: state.score,
    resources: state.resources,
    planted: state.field.plantedCount,
    tended: state.field.tendedCount,
    slain: state.field.slainCount,
    blooms: state.blooms,
    deliveries: state.deliveries,
    contracts: state.contractsDone,
    log: state.log,
    gardenPercent: fieldGardenPercent(state.field),
  });
}
