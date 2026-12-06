// leviathans.js — SEEDSHIP's void leviathans: hunt, bite, cannon.
//
// A leviathan drifts toward the ship and bites when it closes in,
// chewing hull a little per bite. The cannon (Space) fires at the
// nearest leviathan in range: three hits slay one, and a slain
// leviathan pays credits and drops a seed vault. Leviathans are seeded,
// so the same seed hunts the same way every run.

import { SHIP, LEVIATHAN_SPEED, LEVIATHAN_BITE, LEVIATHAN_BITE_RANGE, CANNON_HIT } from './config.js';
import { distanceTo } from './ship.js';

export function stepLeviathans(state) {
  const ship = state.ship;
  for (const l of state.field.leviathans) {
    if (l.dead) continue;
    const dx = ship.x - l.x;
    const dy = ship.y - l.y;
    const d = Math.hypot(dx, dy) || 1;
    l.vx += (dx / d) * LEVIATHAN_SPEED * (1 / 60);
    l.vy += (dy / d) * LEVIATHAN_SPEED * (1 / 60);
    const speed = Math.hypot(l.vx, l.vy);
    const cap = LEVIATHAN_SPEED * 1.6;
    if (speed > cap) {
      l.vx = (l.vx / speed) * cap;
      l.vy = (l.vy / speed) * cap;
    }
    l.x += l.vx * (1 / 60);
    l.y += l.vy * (1 / 60);
    if (l.biteCooldown > 0) l.biteCooldown -= 1;
    if (d < LEVIATHAN_BITE_RANGE + l.radius && l.biteCooldown === 0) {
      ship.hull = Math.max(0, ship.hull - LEVIATHAN_BITE * 40);
      l.biteCooldown = 90;
      state.lastBite = state.tick;
    }
  }
}

export function fireCannon(state) {
  const ship = state.ship;
  if (ship.cannonCooldown > 0) return null;
  if (ship.fuel < SHIP.cannonCost) return 'Cannon dry: no fuel for a shot.';
  let best = null;
  let bestD = Infinity;
  for (const l of state.field.leviathans) {
    if (l.dead) continue;
    const d = distanceTo(ship, l);
    if (d < bestD) { bestD = d; best = l; }
  }
  if (!best || bestD > SHIP.cannonRange) return 'No leviathan in cannon range.';
  ship.fuel -= SHIP.cannonCost;
  ship.cannonCooldown = 45;
  best.hp -= CANNON_HIT;
  state.shotsFired += 1;
  if (best.hp <= 0) {
    best.dead = true;
    state.field.slainCount += 1;
    state.resources.credits += 60;
    state.creditsEarned += 60;
    state.score += 60;
    ship.seeds += 1;
    return `${best.name} slain! +60 CR, and it drops a seed vault.`;
  }
  return `Cannon hit ${best.name} (${Math.max(0, best.hp)} HP left).`;
}
