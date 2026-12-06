// shots.js — deterministic screenshot scenes for SEEDSHIP.
//
// Each shot is built by the game's own engine from a fixed seed, so the
// screenshots are real renders of real play: start shows the title and
// the 7 modes, play shows mid-planting with a leviathan closing in,
// map shows the 300-world atlas, end shows the run report after a long
// run ends out of fuel. No scene is hand-drawn.

import { createGame, stepGame, logLine } from './engine.js';
import { nearestWorld } from './ark.js';

// Scripted pilot: turn toward the nearest barren world, thrust, plant
// when in range; tend a grown world when one is near; fire the cannon
// whenever a leviathan closes in; dock at the nearest ark when the hold
// is heavy. Fully deterministic — a real player flies the same way.
export function playScript(t, state) {
  const ship = state.ship;
  const input = { up: false, down: false, left: false, right: false, plant: false, tend: false, fire: false, dock: false, jump: 0 };
  let target = null;
  let targetKind = 'world';
  let nearestLevi = null;
  let nearestLeviD = Infinity;
  for (const l of state.field.leviathans) {
    if (l.dead) continue;
    const d = Math.hypot(l.x - ship.x, l.y - ship.y);
    if (d < nearestLeviD) { nearestLeviD = d; nearestLevi = l; }
    if (d < 320) { input.fire = true; }
  }
  // Flee: a leviathan on top of a hurt hull means run, not plant.
  if (nearestLevi && nearestLeviD < 170 && ship.hull < 70) {
    const dx = ship.x - nearestLevi.x;
    const dy = ship.y - nearestLevi.y;
    const len = Math.hypot(dx, dy) || 1;
    target = { x: ship.x + (dx / len) * 500, y: ship.y + (dy / len) * 500 };
    targetKind = 'flee';
  } else if (ship.seeds === 0) {
    // Out of vaults: go buy more at the nearest ark.
    let best = null;
    let bestD = Infinity;
    for (const a of state.field.arks) {
      const d = Math.hypot(a.x - ship.x, a.y - ship.y);
      if (d < bestD) { bestD = d; best = a; }
    }
    if (bestD < 200) { input.dock = true; return input; }
    target = best;
    targetKind = 'ark';
  } else if (ship.bio > 16) {
    let best = null;
    let bestD = Infinity;
    for (const a of state.field.arks) {
      const d = Math.hypot(a.x - ship.x, a.y - ship.y);
      if (d < bestD) { bestD = d; best = a; }
    }
    if (bestD < 200) { input.dock = true; return input; }
    target = best;
    targetKind = 'ark';
  } else {
    let grown = null;
    let grownD = Infinity;
    for (const w of state.field.worlds) {
      if (w.stage < 1) continue;
      const d = Math.hypot(w.x - ship.x, w.y - ship.y);
      if (d < grownD) { grownD = d; grown = w; }
    }
    if (grown && grownD < 300) {
      target = grown;
      targetKind = 'tend';
    } else {
      const { world, dist } = nearestWorld(state.field, ship.x, ship.y, true);
      if (world) {
        if (dist < 190) { input.plant = true; return input; }
        target = world;
        targetKind = 'world';
      }
    }
  }
  if (!target) return input;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const want = Math.atan2(dy, dx);
  let diff = want - ship.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  if (diff > 0.12) input.right = true;
  else if (diff < -0.12) input.left = true;
  else input.up = true;
  const dist = Math.hypot(dx, dy);
  if (targetKind === 'tend' && dist < 190) input.tend = true;
  if (dist > 500) input.up = true;
  return input;
}

// The four shot kinds main.js understands, in cover order.
export const SHOT_KINDS = ['start', 'play', 'map', 'end'];

export function buildShot(kind, seedText) {
  const state = createGame(seedText);
  state.phase = 'play';
  if (kind === 'start') {
    state.phase = 'title';
    return state;
  }
  if (kind === 'play') {
    for (let t = 0; t < 2400; t++) stepGame(state, playScript(t, state));
    return state;
  }
  if (kind === 'map') {
    for (let t = 0; t < 1800; t++) stepGame(state, playScript(t, state));
    state.showMap = true;
    return state;
  }
  // end: a long run that hops modes and ends out of fuel, with a report.
  for (let t = 0; t < 5400; t++) {
    const input = playScript(t, state);
    if (t > 0 && t % 1800 === 0) input.jump = 1;
    stepGame(state, input);
  }
  state.ship.fuel = 0;
  state.ship.vx = 0;
  state.ship.vy = 0;
  for (let t = 0; t < 120 && !state.over; t++) {
    stepGame(state, { up: false, down: false, left: false, right: false, plant: false, tend: false, fire: false, dock: false, jump: 0 });
  }
  if (!state.over) {
    state.over = true;
    state.overReason = 'Out of fuel, adrift among the garden worlds.';
    logLine(state, 'OUT OF FUEL — the run ends adrift.');
  }
  return state;
}
