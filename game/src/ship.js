// ship.js — SEEDSHIP's ark ship: rotate-and-thrust, seed hold, cannon.
//
// The ship turns with A and D and burns with W; S brakes. It carries
// seed vaults in its hold and a cannon that fires at the nearest
// leviathan in range. Fuel pays for every burn and every cannon shot.

import { SHIP, WORLD_W, WORLD_H } from './config.js';

export function newShip(x, y) {
  return {
    x, y, vx: 0, vy: 0,
    angle: -Math.PI / 2,
    fuel: SHIP.maxFuel,
    hull: SHIP.maxHull,
    seeds: 12,
    bio: 0,
    thrusting: false,
    cannonCooldown: 0,
  };
}

export function distanceTo(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function stepShip(ship, input) {
  ship.thrusting = false;
  if (input.left) ship.angle -= SHIP.turn * (1 / 60);
  if (input.right) ship.angle += SHIP.turn * (1 / 60);
  if (input.up && ship.fuel > 0) {
    ship.vx += Math.cos(ship.angle) * SHIP.thrust * (1 / 60);
    ship.vy += Math.sin(ship.angle) * SHIP.thrust * (1 / 60);
    ship.fuel = Math.max(0, ship.fuel - 0.09);
    ship.thrusting = true;
  }
  if (input.down) {
    ship.vx *= 0.96;
    ship.vy *= 0.96;
  }
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.vx *= SHIP.drag;
  ship.vy *= SHIP.drag;
  ship.x += ship.vx * (1 / 60);
  ship.y += ship.vy * (1 / 60);
  if (ship.x < 40) { ship.x = 40; ship.vx = Math.abs(ship.vx) * 0.4; }
  if (ship.x > WORLD_W - 40) { ship.x = WORLD_W - 40; ship.vx = -Math.abs(ship.vx) * 0.4; }
  if (ship.y < 40) { ship.y = 40; ship.vy = Math.abs(ship.vy) * 0.4; }
  if (ship.y > WORLD_H - 40) { ship.y = WORLD_H - 40; ship.vy = -Math.abs(ship.vy) * 0.4; }
  if (ship.cannonCooldown > 0) ship.cannonCooldown -= 1;
}

export function isAdrift(ship) {
  return ship.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 4;
}
