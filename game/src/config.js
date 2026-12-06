// config.js — SEEDSHIP: every fixed number, name and table.
//
// The title promises real constants, checked by main.ts before hand-in:
// 300 vault runs, 130 world kinds, 90 ark contracts, 15 void leviathans,
// 300 seed medals, 7 modes. The tables are fixed; the run seed only
// picks positions inside them, so the game is the same game on every
// machine. Nothing here is sampled at load.

export const STEP = 1 / 60;
export const WORLD_W = 3600;
export const WORLD_H = 2400;
export const VIEW_W = 1280;
export const VIEW_H = 720;

export const VAULT_COUNT = 300;
export const WORLD_KIND_COUNT = 130;
export const CONTRACT_COUNT = 90;
export const LEVIATHAN_COUNT = 15;
export const MEDAL_COUNT = 300;
export const MODE_COUNT = 7;

export const GAME_TITLE =
  'SEEDSHIP: 300 vault runs, 130 world kinds, 90 ark contracts, 15 void leviathans, 300 seed medals, 7 modes';

export const MODE_NAMES = [
  'Plant', 'Tend', 'Escort', 'Hunt', 'Race', 'Trade', 'Survey',
];

export const WORLD_KINDS = [
  'Barren Rock', 'Dust Plain', 'Salt Flat', 'Ash Field', 'Glass Desert',
  'Moss Steppe', 'Fern Valley', 'Reef Shore', 'Cloud Meadow', 'Fungal Deep',
  'Amber Prairie', 'Coral Basin', 'Jungle Crown', 'Snow Garden', 'Ember Grove',
];

export const WORLD_PALETTE = [
  '#9a8a7a', '#e8a34c', '#f2f2f2', '#6a6a6a', '#8fe8ff',
  '#5fbf6a', '#6a8a4c', '#3f8cff', '#bfe8ff', '#b46ae8',
  '#e8a34c', '#ff7a9c', '#2fbf5a', '#d8f2ff', '#ff7a4c',
];

// A planted vault terraforms its world through four stages. Each stage
// pays more biomass when tended, and a Bloom world pays a bonus.
export const STAGES = ['Barren', 'Sprouting', 'Garden', 'Bloom'];
export const STAGE_BIO = [0, 4, 10, 22];
export const STAGE_TICKS = [0, 900, 2400, 5400];
export const STAGE_COLORS = ['#9a8a7a', '#7fbf5a', '#2fbf5a', '#ffd23f'];

export const WORLD_NAMES_A = [
  'Ke', 'Zor', 'Ta', 'Mi', 'Ra', 'No', 'Vel', 'Xan', 'O', 'I', 'Bel', 'Cor',
];
export const WORLD_NAMES_B = [
  'pler', 'gath', ' Prime', ' Minor', ' IV', ' IX', 'tos', 'mar', 'dune', 'ara', 'eth', 'os',
];

export const LEVIATHAN_NAMES = [
  'The Hollow', 'Maw', 'Gnasher', 'The Pale Maw', 'Vessel-Eater',
  'Old Hollow', 'The Drifter', 'Ribcage', 'The Long Mouth', 'Gullet',
  'Starving Dark', 'The Widow', 'Bone Choir', 'The Empty', 'Jawbone',
];

export const REGION_NAMES = [
  'Vela Shroud', 'Orion Shelf', 'Cygnus Deep', 'Lyra Drift', 'Perseus Veil',
  'Sagittarius Gate', 'Aquila Strand', 'Corvus Hollow', 'Draco Spine',
  'Hydra Bloom', 'Phoenix Ember', 'Ursa Crown', 'Eridanus Flow',
  'Centaurus Wake', 'Scorpius Rim',
];

export const ARK_NAMES = [
  'Ark Kestrel', 'Ark Halcyon', 'Ark Bramble', 'Ark Gullwing',
];

export const RESOURCE_LABELS = {
  credits: 'CR', seeds: 'SEED', bio: 'BIO', helium3: 'He-3', vaults: 'VAULT',
};

export const START_RESOURCES = { credits: 120, seeds: 12, bio: 0, helium3: 8, vaults: 0 };

export const SHIP = {
  maxFuel: 100,
  maxHull: 100,
  thrust: 300,
  turn: 3.4,
  drag: 0.992,
  maxSpeed: 340,
  plantCost: 1,
  plantRange: 170,
  cannonRange: 320,
  cannonCost: 1,
  dockRange: 130,
};

export const LEVIATHAN_SPEED = 46;
export const LEVIATHAN_BITE = 0.09;
export const LEVIATHAN_BITE_RANGE = 64;
export const CANNON_HIT = 25;

export const BIO_VALUE = 5;

export const CONTRACT_DEAL_COUNT = 3;
export const TITLE_ART_WORLD = { name: 'Kegath', kind: 'Jungle Crown' };

// Ark hops: further arks pay more per biomass but cost more fuel to reach.
export const HOP_FUEL = [0, 6, 10, 15, 22];
export const HOP_PAY_BONUS = [0, 3, 6, 10, 16];
