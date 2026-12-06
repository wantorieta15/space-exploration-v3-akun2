// contracts.js — SEEDSHIP's ark contracts: deals, ticks, medals.
//
// Three contracts are always on the board. Each names one job (plant
// vaults, tend gardens, slay leviathans, sell biomass, grow a Bloom),
// a target and a reward, and a deadline in ticks. Finishing one pays
// credits and deals the next. Medals are the run's long score: one per
// 2 trail points of plantings, tendings, sales, blooms and slayings,
// up to 300.

import { CONTRACT_DEAL_COUNT, MEDAL_COUNT } from './config.js';
import { makeRng, pick, intRange } from './random.js';

const KINDS = [
  { kind: 'plant', text: 'Plant %d seed vaults', need: [2, 4, 6], reward: [45, 70, 110] },
  { kind: 'tend', text: 'Tend %d growing worlds', need: [3, 5, 8], reward: [50, 85, 130] },
  { kind: 'slay', text: 'Slay void leviathans: %d', need: [1, 1, 2], reward: [80, 80, 150] },
  { kind: 'sell', text: 'Sell %d biomass at any ark', need: [20, 40, 70], reward: [50, 90, 140] },
  { kind: 'bloom', text: 'Grow Bloom worlds: %d', need: [1, 1, 2], reward: [120, 120, 200] },
];

export function buildContracts(seedText) {
  const rng = makeRng(seedText, 'contracts');
  const deck = [];
  let id = 1;
  // The opening board always shows three different jobs.
  const opener = ['plant', 'tend', 'slay'];
  for (const kind of opener) {
    const spec = KINDS.find((k) => k.kind === kind);
    const tier = intRange(rng, 0, 2);
    deck.push({
      id: id++,
      kind: spec.kind,
      text: spec.text.replace('%d', String(spec.need[tier])),
      need: spec.need[tier],
      done: 0,
      reward: spec.reward[tier],
      deadline: 60 * intRange(rng, 90, 240),
      status: 'deck',
    });
  }
  for (let i = 3; i < 90; i++) {
    const spec = pick(rng, KINDS);
    const tier = intRange(rng, 0, 2);
    deck.push({
      id: id++,
      kind: spec.kind,
      text: spec.text.replace('%d', String(spec.need[tier])),
      need: spec.need[tier],
      done: 0,
      reward: spec.reward[tier],
      deadline: 60 * intRange(rng, 90, 240),
      status: 'deck',
    });
  }
  return { deck, active: [], next: 0 };
}

export function dealNext(contracts) {
  if (contracts.active.filter((c) => c.status === 'active').length >= CONTRACT_DEAL_COUNT) return;
  // Prefer a job kind the board does not already show, so the three
  // contracts always read differently.
  const busy = new Set(contracts.active.filter((c) => c.status === 'active').map((c) => c.kind));
  let fallback = -1;
  for (let n = contracts.next; n < contracts.deck.length; n++) {
    const c = contracts.deck[n];
    if (c.status !== 'deck') continue;
    if (fallback === -1) fallback = n;
    if (!busy.has(c.kind)) {
      c.status = 'active';
      contracts.active.push(c);
      contracts.next = n + 1;
      return;
    }
  }
  if (fallback !== -1) {
    const c = contracts.deck[fallback];
    c.status = 'active';
    contracts.active.push(c);
    contracts.next = fallback + 1;
  }
}

export function tickContracts(contracts) {
  const retired = [];
  for (const c of contracts.active) {
    if (c.status !== 'active') continue;
    c.deadline -= 1;
    if (c.deadline <= 0) {
      c.status = 'expired';
      retired.push(c);
    }
  }
  return retired;
}

export function creditContracts(state, kind, amount) {
  for (const c of state.contracts.active) {
    if (c.status !== 'active' || c.kind !== kind) continue;
    c.done += amount;
    if (c.done >= c.need) {
      c.status = 'done';
      state.resources.credits += c.reward;
      state.creditsEarned += c.reward;
      state.score += c.reward;
      state.contractsDone += 1;
    }
  }
}

export function medalCountFor(state) {
  const points = state.field.plantedCount * 2
    + state.field.tendedCount * 2
    + state.deliveries * 3
    + state.field.slainCount * 10
    + state.blooms * 8;
  return Math.min(MEDAL_COUNT, Math.floor(points / 2));
}
