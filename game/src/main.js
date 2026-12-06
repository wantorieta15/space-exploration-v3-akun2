// main.js — boots SEEDSHIP: input, fixed-step loop, shot mode.
//
// The loop runs the simulation at fixed 1/60 steps no matter the display
// rate; rendering reads the state only. In shot mode (?shot=start|play|
// map|end) the scene is built synchronously from the seed and rendered
// once, so a screenshot is the same pixels on every machine.

import { createGame, stepGame } from './engine.js';
import { render } from './render.js';
import { buildShot, SHOT_KINDS } from './shots.js';
import { MODE_NAMES } from './config.js';
import { sfx, ensureAudio, click } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const seed = params.get('seed') || 'seed-13';
const shot = params.get('shot');

const keys = {};
let pendingPlant = false;
let pendingTend = false;
let pendingFire = false;
let pendingDock = false;
let pendingJump = 0;
let pendingMap = false;

function currentInput() {
  const input = {
    up: !!keys['KeyW'] || !!keys['ArrowUp'],
    down: !!keys['KeyS'] || !!keys['ArrowDown'],
    left: !!keys['KeyA'] || !!keys['ArrowLeft'],
    right: !!keys['KeyD'] || !!keys['ArrowRight'],
    plant: pendingPlant,
    tend: pendingTend,
    fire: pendingFire,
    dock: pendingDock,
    jump: pendingJump,
  };
  pendingPlant = false;
  pendingTend = false;
  pendingFire = false;
  pendingDock = false;
  pendingJump = 0;
  return input;
}

if (shot) {
  if (!SHOT_KINDS.includes(shot)) {
    document.body.textContent = `Unknown shot: ${shot}. Try ${SHOT_KINDS.join(', ')}.`;
    throw new Error(`unknown shot ${shot}`);
  }
  const state = buildShot(shot, seed);
  render(ctx, state);
  window.__shotReady = true;
} else {
  const state = createGame(seed);
  state.phase = 'title';
  let last = 0;
  let acc = 0;

  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    ensureAudio();
    keys[e.code] = true;
    if (state.phase === 'title' && e.code === 'Enter') {
      state.phase = 'play';
      sfx.jump();
      return;
    }
    if (state.over && e.code === 'KeyR') {
      const fresh = createGame(seed);
      Object.keys(state).forEach((k) => delete state[k]);
      Object.assign(state, fresh);
      state.phase = 'play';
      return;
    }
    if (e.code === 'KeyE') { pendingPlant = true; sfx.plant(); }
    if (e.code === 'KeyT') { pendingTend = true; sfx.tend(); }
    if (e.code === 'Space') { pendingFire = true; sfx.fire(); e.preventDefault(); }
    if (e.code === 'KeyU') { pendingDock = true; sfx.dock(); }
    if (e.code === 'KeyM') { pendingMap = true; click(); }
    if (e.code === 'KeyC') {
      pendingJump = 1;
      click();
    }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  function frame(ts) {
    if (!last) last = ts;
    let dt = (ts - last) / 1000;
    last = ts;
    if (dt > 0.25) dt = 0.25;
    acc += dt;
    let steps = 0;
    while (acc >= 1 / 60 && steps < 5) {
      if (state.phase === 'play') {
        if (pendingMap) { state.showMap = !state.showMap; pendingMap = false; }
        stepGame(state, currentInput());
      }
      acc -= 1 / 60;
      steps += 1;
    }
    render(ctx, state);
    window.requestAnimationFrame(frame);
  }
  window.requestAnimationFrame(frame);
}
