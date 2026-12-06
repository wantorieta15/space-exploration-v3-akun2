// audio.js — SEEDSHIP's bleeps: tiny WebAudio synth, no files.
//
// Sounds are generated, never fetched, so the game loads nothing over the
// network. The simulation never calls this module; only key presses do.

let audioCtx = null;

export function ensureAudio() {
  if (!audioCtx) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch (e) {
      audioCtx = null;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function beep(freq, dur, type, gain) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type || 'square';
  osc.frequency.value = freq;
  amp.gain.value = gain || 0.04;
  osc.connect(amp);
  amp.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + dur);
}

export function click() { beep(660, 0.06, 'square', 0.03); }

export const sfx = {
  jump() { beep(220, 0.12, 'sawtooth', 0.05); beep(440, 0.12, 'sawtooth', 0.04); },
  plant() { beep(523, 0.1, 'sine', 0.05); beep(784, 0.14, 'sine', 0.05); },
  tend() { beep(659, 0.1, 'sine', 0.05); beep(880, 0.12, 'sine', 0.04); },
  fire() { beep(180, 0.12, 'sawtooth', 0.06); },
  dock() { beep(523, 0.1, 'sine', 0.05); beep(659, 0.1, 'sine', 0.05); beep(784, 0.14, 'sine', 0.05); },
};
