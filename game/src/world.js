// Cinderhollow — island generation: tiles, trees, rocks, bushes, ore, ruins.
// One clear job: turn a seed into a walkable island with things to gather.
window.CH = window.CH || {};
CH.TILE = { WATER: 0, SAND: 1, GRASS: 2, FOREST: 3, ROCK: 4 };

CH.genWorld = function (seed) {
  const C = CH.CONFIG, rng = CH.RNG(seed);
  const noise = CH.makeNoise(seed), noise2 = CH.makeNoise(seed + 101);
  const W = C.WORLD_W, H = C.WORLD_H;
  const tiles = new Uint8Array(W * H);
  const cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dx = (x - cx) / (W / 2), dy = (y - cy) / (H / 2);
      const dist = Math.sqrt(dx * dx + dy * dy);
      const n = noise(x * 0.09, y * 0.09) * 0.75 + noise2(x * 0.22, y * 0.22) * 0.25;
      const edge = dist - n * 0.28;
      let t;
      if (edge > 0.98) t = CH.TILE.WATER;
      else if (edge > 0.88) t = CH.TILE.SAND;
      else if (noise2(x * 0.05 + 40, y * 0.05 + 40) > 0.72) t = CH.TILE.ROCK;
      else if (noise(x * 0.14 + 9, y * 0.14 + 9) > 0.56) t = CH.TILE.FOREST;
      else t = CH.TILE.GRASS;
      tiles[y * W + x] = t;
    }
  }
  const at = (x, y) => tiles[y * W + x];
  const walkable = (x, y) => {
    if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return false;
    const t = at(x, y);
    return t !== CH.TILE.WATER && t !== CH.TILE.ROCK;
  };
  function randomLandTile() {
    for (let i = 0; i < 400; i++) {
      const x = rng.int(4, W - 5), y = rng.int(4, H - 5);
      if (walkable(x, y)) return { x, y };
    }
    return { x: cx | 0, y: cy | 0 };
  }
  const trees = [], rocks = [], bushes = [], irons = [], embers = [], ruins = [];
  for (let i = 0; i < 260; i++) {
    const p = randomLandTile();
    if (at(p.x, p.y) === CH.TILE.FOREST || rng.chance(0.35)) {
      trees.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, hp: 3, maxHp: 3, kind: rng.pick(['pine', 'pine', 'oak', 'emberwood']), sway: rng.range(0, 6.28) });
    }
  }
  for (let i = 0; i < 120; i++) {
    const p = randomLandTile();
    rocks.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, hp: 4, maxHp: 4, kind: rng.chance(0.25) ? 'boulder' : 'stone' });
  }
  for (let i = 0; i < 70; i++) {
    const p = randomLandTile();
    bushes.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, hp: 2, maxHp: 2, berries: rng.int(2, 4), kind: 'berry' });
  }
  for (let i = 0; i < 26; i++) {
    const p = randomLandTile();
    irons.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, hp: 5, maxHp: 5, kind: 'iron' });
  }
  for (let i = 0; i < 8; i++) {
    const p = randomLandTile();
    embers.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, hp: 1, maxHp: 1, kind: 'ember' });
  }
  // Old warden ruins: broken pillars that mark the island's story.
  for (let i = 0; i < 5; i++) {
    const p = randomLandTile();
    ruins.push({ x: (p.x + 0.5) * C.TILE, y: (p.y + 0.5) * C.TILE, kind: rng.pick(['pillar', 'arch', 'circle']) });
  }
  const spawn = randomLandTile();
  return {
    seed, tiles, trees, rocks, bushes, irons, embers, ruins,
    spawn: { x: (spawn.x + 0.5) * C.TILE, y: (spawn.y + 0.5) * C.TILE },
    at, walkable,
  };
};

// Nearest gatherable node within range of a point, or null.
CH.nearestNode = function (world, x, y, range) {
  let best = null, bestD = range * range;
  const lists = [world.trees, world.rocks, world.bushes, world.irons, world.embers];
  for (const list of lists) {
    for (const n of list) {
      if (n.hp <= 0) continue;
      const dx = n.x - x, dy = n.y - y, d = dx * dx + dy * dy;
      if (d < bestD) { bestD = d; best = n; }
    }
  }
  return best;
};

// Yields for one successful hit on a node. Returns {item, n} pairs.
CH.nodeYield = function (node) {
  if (node.kind === 'pine' || node.kind === 'oak' || node.kind === 'emberwood') return { item: 'wood', n: node.kind === 'emberwood' ? 2 : 1 };
  if (node.kind === 'stone' || node.kind === 'boulder') return { item: 'stone', n: 1 };
  if (node.kind === 'berry') return { item: 'berry', n: 1 };
  if (node.kind === 'iron') return { item: 'iron', n: 1 };
  if (node.kind === 'ember') return { item: 'ember', n: 1 };
  return { item: 'wood', n: 1 };
};
