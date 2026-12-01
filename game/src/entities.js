// Cinderhollow — creatures: player, wolves, wisps, rabbits, deer, the Ash Wolf.
// One clear job: factories plus the little brains that move them.
window.CH = window.CH || {};

CH.makePlayer = function (x, y) {
  return {
    kind: 'player', x, y, vx: 0, vy: 0, dir: 1, moving: false,
    hp: 100, hunger: 100, stamina: 100, warmth: 100,
    attackCd: 0, swing: 0, swingTarget: null, hurtFlash: 0,
    inv: { wood: 0, stone: 0, fiber: 3, berry: 2, meat: 0, iron: 0, ember: 0, torch: 0, axe: 0, spear: 0, bandage: 0, cooked: 0 },
    hotbar: ['axe', 'torch', 'berry', 'bandage', 'cooked'],
    selected: 0,
    kills: 0, gathered: 0, crafted: 0,
  };
};

CH.makeWolf = function (x, y, alpha) {
  return {
    kind: alpha ? 'alpha' : 'wolf', x, y, vx: 0, vy: 0, dir: 1,
    hp: alpha ? CH.CONFIG.ALPHA_HP : CH.CONFIG.WOLF_HP,
    maxHp: alpha ? CH.CONFIG.ALPHA_HP : CH.CONFIG.WOLF_HP,
    speed: alpha ? 148 : CH.CONFIG.WOLF_SPEED,
    damage: alpha ? CH.CONFIG.ALPHA_DAMAGE : CH.CONFIG.WOLF_DAMAGE,
    attackCd: 0, state: 'stalk', wanderA: Math.random() * 6.28, wanderT: 0,
    howlT: Math.random() * 4, hurtFlash: 0,
  };
};

CH.makeWisp = function (x, y) {
  return { kind: 'wisp', x, y, vx: 0, vy: 0, hp: CH.CONFIG.WISP_HP, maxHp: CH.CONFIG.WISP_HP, attackCd: 0, phase: Math.random() * 6.28, hurtFlash: 0, state: 'drift' };
};

CH.makeRabbit = function (x, y) {
  return { kind: 'rabbit', x, y, vx: 0, vy: 0, hp: CH.CONFIG.RABBIT_HP, maxHp: CH.CONFIG.RABBIT_HP, fleeT: 0, wanderA: Math.random() * 6.28, wanderT: 0, hurtFlash: 0 };
};

CH.makeDeer = function (x, y) {
  return { kind: 'deer', x, y, vx: 0, vy: 0, hp: CH.CONFIG.DEER_HP, maxHp: CH.CONFIG.DEER_HP, fleeT: 0, wanderA: Math.random() * 6.28, wanderT: 0, hurtFlash: 0 };
};

function dist2(a, b) { const dx = a.x - b.x, dy = a.y - b.y; return dx * dx + dy * dy; }
function stepToward(e, tx, ty, speed, dt) {
  const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
  e.x += (dx / d) * speed * dt; e.y += (dy / d) * speed * dt;
  e.dir = dx >= 0 ? 1 : -1;
}
function stepWander(e, speed, dt, rng) {
  e.wanderT -= dt;
  if (e.wanderT <= 0) { e.wanderA = rng.range(0, 6.28); e.wanderT = rng.range(1.5, 4); }
  e.x += Math.cos(e.wanderA) * speed * dt;
  e.y += Math.sin(e.wanderA) * speed * dt;
  e.dir = Math.cos(e.wanderA) >= 0 ? 1 : -1;
}

// One brain for every creature. G is the game state; dt is seconds.
CH.updateCreature = function (e, G, dt) {
  const p = G.player, C = CH.CONFIG;
  e.hurtFlash = Math.max(0, e.hurtFlash - dt);
  e.attackCd = Math.max(0, e.attackCd - dt);
  const d2p = dist2(e, p);
  if (e.kind === 'wolf' || e.kind === 'alpha') {
    const night = G.isNight;
    const sense = e.kind === 'alpha' ? 900 : 520;
    const fireNear = G.structures.some(s => s.kind === 'campfire' && s.lit && dist2(e, s) < 150 * 150);
    if (d2p < sense * sense && !fireNear) {
      e.state = 'hunt';
      stepToward(e, p.x, p.y, e.speed * (night ? 1.15 : 0.9), dt);
      if (d2p < 34 * 34 && e.attackCd <= 0) {
        e.attackCd = 1.1;
        CH.hurtPlayer(G, e.damage, 'A wolf bites you!');
        CH.sfx('bite');
      }
    } else {
      e.state = 'stalk';
      stepWander(e, 42, dt, G.rng);
      e.howlT -= dt;
      if (e.howlT <= 0) { e.howlT = G.rng.range(9, 20); if (night) CH.sfx('howl'); }
    }
  } else if (e.kind === 'wisp') {
    e.phase += dt * 2;
    if (d2p < 380 * 380 && G.isNight) {
      stepToward(e, p.x, p.y, 96, dt);
      if (d2p < 30 * 30 && e.attackCd <= 0) {
        e.attackCd = 1.4;
        CH.hurtPlayer(G, 6, 'The wisp burns cold!');
        CH.sfx('wisp');
      }
    } else {
      e.x += Math.cos(e.phase * 0.7) * 22 * dt;
      e.y += Math.sin(e.phase) * 18 * dt;
    }
  } else { // rabbit / deer: graze, flee when the player or a wolf comes close
    const threat = d2p < 130 * 130 || G.creatures.some(c => (c.kind === 'wolf' || c.kind === 'alpha') && dist2(e, c) < 110 * 110);
    if (threat) {
      e.fleeT = 1.2;
      const away = Math.atan2(e.y - p.y, e.x - p.x);
      e.x += Math.cos(away) * (e.kind === 'deer' ? 190 : 220) * dt;
      e.y += Math.sin(away) * (e.kind === 'deer' ? 190 : 220) * dt;
      e.dir = Math.cos(away) >= 0 ? 1 : -1;
    } else {
      e.fleeT = Math.max(0, e.fleeT - dt);
      stepWander(e, 26, dt, G.rng);
    }
  }
  // Keep creatures on land.
  const tx = Math.floor(e.x / C.TILE), ty = Math.floor(e.y / C.TILE);
  if (!G.world.walkable(tx, ty)) { e.x -= Math.cos(e.wanderA || 0) * 40 * dt; e.y -= Math.sin(e.wanderA || 0) * 40 * dt; }
};
