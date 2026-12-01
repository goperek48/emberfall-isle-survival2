// Cinderhollow — configuration: tuning, items, recipes, enemies.
// One clear job: every number the game balances on lives here.
window.CH = window.CH || {};
CH.CONFIG = {
  TILE: 32,
  WORLD_W: 96,
  WORLD_H: 96,
  VIEW_W: 1280,
  VIEW_H: 800,
  DAY_LENGTH: 150,          // seconds per full day/night cycle
  PLAYER_SPEED: 148,
  PLAYER_SPRINT: 218,
  PLAYER_RADIUS: 13,
  GATHER_RANGE: 64,
  ATTACK_RANGE: 58,
  ATTACK_COOLDOWN: 0.45,
  WOLF_SPEED: 132,
  WOLF_DAMAGE: 9,
  WOLF_HP: 34,
  ALPHA_HP: 160,
  ALPHA_DAMAGE: 18,
  WISP_HP: 18,
  RABBIT_HP: 8,
  DEER_HP: 22,
  HUNGER_DRAIN: 0.55,      // per second
  HUNGER_EAT_BERRY: 14,
  HUNGER_EAT_MEAT: 34,
  HUNGER_EAT_COOKED: 55,
  HEALTH_MAX: 100,
  STAMINA_MAX: 100,
  WARMTH_MAX: 100,
  WARMTH_NIGHT_DRAIN: 1.6, // per second, away from fire
  WARMTH_RAIN_DRAIN: 2.6,
  WARMTH_FIRE_RESTORE: 9,
  WIN_DAY: 5,               // light the Ember Beacon, survive to dawn of day 5
};

CH.ITEMS = {
  wood:   { name: 'Wood',    icon: '🪵', color: '#8a5a2b', desc: 'Fallen branches and cut timber.' },
  stone:  { name: 'Stone',   icon: '🪨', color: '#8d8d94', desc: 'Hard grey stone, good for tools.' },
  fiber:  { name: 'Fibre',   icon: '🌿', color: '#7fae4c', desc: 'Tough plant fibre for cordage.' },
  berry:  { name: 'Berries', icon: '🫐', color: '#7a4fd0', desc: 'Sweet emberberries. Eat to restore hunger.' },
  meat:   { name: 'Raw Meat', icon: '🥩', color: '#c65a4e', desc: 'Cook it at a campfire before eating.' },
  iron:   { name: 'Iron Ore', icon: '⛏️', color: '#b8c4cc', desc: 'Cold iron from the old mine rocks.' },
  ember:  { name: 'Ember Shard', icon: '🔶', color: '#ff7a1a', desc: 'A shard of the fallen star. Warm to the touch.' },
  torch:  { name: 'Torch',   icon: '🔥', color: '#ffb347', desc: 'Light for the dark. Burns in hand.' },
  axe:    { name: 'Stone Axe', icon: '🪓', color: '#aab4bb', desc: 'Chops trees twice as fast, hits harder.' },
  spear:  { name: 'Iron Spear', icon: '🔱', color: '#d7e2ea', desc: 'Long reach, heavy damage.' },
  bandage: { name: 'Bandage', icon: '🩹', color: '#e8dcc8', desc: 'Stops bleeding. Restores 30 health.' },
  cooked: { name: 'Cooked Meat', icon: '🍖', color: '#a8542e', desc: 'Hot, filling, safe to eat.' },
  campfire: { name: 'Campfire', icon: '🔥', color: '#ff7a1a', desc: 'Warmth, light, cooks meat.' },
  shelter: { name: 'Lean-to Shelter', icon: '⛺', color: '#7a5230', desc: 'Blocks rain, slows warmth loss.' },
  wall: { name: 'Palisade Wall', icon: '🧱', color: '#6b4423', desc: 'Wolves cannot pass.' },
  beacon: { name: 'Ember Beacon', icon: '🗼', color: '#ffb347', desc: 'Light it, survive to dawn of Day 5.' },
};

CH.RECIPES = [
  { id: 'torch',   name: 'Torch',       cost: { wood: 2, fiber: 1 },        out: 'torch',   n: 1, desc: '+light radius, scares wisps' },
  { id: 'axe',     name: 'Stone Axe',   cost: { wood: 2, stone: 3 },        out: 'axe',     n: 1, desc: '2x gather speed, +damage' },
  { id: 'campfire', name: 'Campfire',   cost: { wood: 4, stone: 4 },        out: 'campfire', n: 1, desc: 'Warmth, light, cooks meat' },
  { id: 'spear',   name: 'Iron Spear',  cost: { wood: 3, iron: 4 },         out: 'spear',   n: 1, desc: 'Reach 78, damage 26' },
  { id: 'bandage', name: 'Bandage',     cost: { fiber: 2, berry: 1 },       out: 'bandage', n: 2, desc: 'Heal 30 on use' },
  { id: 'shelter', name: 'Lean-to Shelter', cost: { wood: 8, fiber: 4 },   out: 'shelter', n: 1, desc: 'Blocks rain, slow warmth loss' },
  { id: 'wall',    name: 'Palisade Wall', cost: { wood: 6, stone: 2 },     out: 'wall',    n: 1, desc: 'Wolves cannot pass' },
  { id: 'beacon',  name: 'Ember Beacon', cost: { wood: 20, stone: 10, iron: 5, ember: 3 }, out: 'beacon', n: 1, desc: 'WIN: light it, survive to dawn of Day 5' },
];

CH.STRUCTURES = {
  campfire: { name: 'Campfire', radius: 150, light: 190, solid: true },
  shelter:  { name: 'Shelter', radius: 90, light: 30, solid: true },
  wall:     { name: 'Palisade', radius: 0, light: 0, solid: true },
  beacon:   { name: 'Ember Beacon', radius: 200, light: 320, solid: true },
};

CH.DAY_NAMES = ['Day 1 — Landfall', 'Day 2 — The Hollow', 'Day 3 — Wolf Moon', 'Day 4 — Ashfall', 'Day 5 — Last Light'];
