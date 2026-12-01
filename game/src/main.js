// Cinderhollow — game state and loop: time, survival meters, combat, spawning.
// One clear job: own the state object and advance it every frame.
window.CH = window.CH || {};

CH.newGame = function (seed) {
  const C = CH.CONFIG;
  const world = CH.genWorld(seed);
  const G = {
    seed, world, rng: CH.RNG(seed * 7 + 13),
    state: 'title', // title | playing | paused | dead | won
    time: 0, timeOfDay: 0.06, day: 1, score: 0,
    isNight: false, darkness: 0, raining: false, rainT: 0, rain: [],
    player: CH.makePlayer(world.spawn.x, world.spawn.y),
    creatures: [], structures: [],
    particles: [], floatTexts: [], toasts: [],
    cam: { x: world.spawn.x, y: world.spawn.y },
    torchOn: false, craftOpen: false, placing: null, craftRows: [],
    bannerT: 0, bannerText: '', bannerSub: '',
    beaconLit: false, spawnT: 0, dayScoreBanked: 0,
    input: null, canvas: null, ctx: null,
  };
  // A few rabbits and deer graze from the start; wolves come with the dark.
  for (let i = 0; i < 6; i++) {
    const s = world.spawn;
    G.creatures.push(CH.makeRabbit(s.x + G.rng.range(-500, 500), s.y + G.rng.range(-500, 500)));
  }
  for (let i = 0; i < 4; i++) {
    const s = world.spawn;
    G.creatures.push(CH.makeDeer(s.x + G.rng.range(-600, 600), s.y + G.rng.range(-600, 600)));
  }
  G.toast = function (text, color) {
    G.toasts.push({ text, color: color || '#fff', life: 3.2 });
    if (G.toasts.length > 4) G.toasts.shift();
  };
  G.floatText = function (x, y, text, color) {
    G.floatTexts.push({ x, y, text, color: color || '#fff', life: 1.2 });
  };
  G.burst = function (x, y, color, n) {
    for (let i = 0; i < (n || 8); i++) {
      G.particles.push({ x: x + G.rng.range(-8, 8), y: y + G.rng.range(-8, 8), vx: G.rng.range(-30, 30), vy: G.rng.range(-50, -5), life: G.rng.range(0.4, 0.9), max: 0.9, color, size: G.rng.range(2, 5) });
    }
  };
  G.banner = function (text, sub) { G.bannerText = text; G.bannerSub = sub || ''; G.bannerT = 3; };
  return G;
};

CH.hurtPlayer = function (G, dmg, msg) {
  const p = G.player;
  if (G.state !== 'playing') return;
  p.hp -= dmg; p.hurtFlash = 0.4;
  if (msg) G.toast(msg + ' (-' + dmg + ' HP)', '#ff9a8a');
  CH.sfx('hurt');
  if (p.hp <= 0) {
    p.hp = 0; G.state = 'dead';
    G.toast('You died on Day ' + G.day, '#ff5a4e');
  }
};

CH.startDay = function (G, day) {
  G.day = day;
  G.banner(CH.DAY_NAMES[day - 1] || ('Day ' + day), day >= 3 ? 'The nights grow hungrier…' : 'Gather. Craft. Survive the night.');
  if (day >= 2) CH.sfx('dawn');
  // Rain roll: 30% of days are wet.
  G.raining = G.rng.chance(0.3);
  if (G.raining) G.toast('Rain moves in — fires and warmth suffer', '#9fc4e0');
};

CH.spawnNightPack = function (G) {
  const p = G.player;
  const count = G.day >= 3 ? 4 : G.day === 2 ? 3 : 2;
  for (let i = 0; i < count; i++) {
    const a = G.rng.range(0, 6.28), d = G.rng.range(380, 560);
    G.creatures.push(CH.makeWolf(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, false));
  }
  if (G.day >= 3) {
    const a = G.rng.range(0, 6.28);
    G.creatures.push(CH.makeWolf(p.x + Math.cos(a) * 520, p.y + Math.sin(a) * 520, true));
    G.toast('Something big moves in the dark… the ASH WOLF hunts tonight', '#ff9a8a');
  }
  for (let i = 0; i < 2; i++) {
    const a = G.rng.range(0, 6.28), d = G.rng.range(200, 420);
    G.creatures.push(CH.makeWisp(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d));
  }
  CH.sfx('howl');
};

CH.playerAttack = function (G) {
  const p = G.player, C = CH.CONFIG;
  if (p.attackCd > 0 || G.state !== 'playing') return;
  p.attackCd = C.ATTACK_COOLDOWN;
  p.swing = 0.45;
  const held = p.hotbar[p.selected];
  const reach = held === 'spear' ? 78 : C.ATTACK_RANGE;
  const dmg = held === 'spear' ? 26 : held === 'axe' ? 16 : 9;
  const gatherMul = held === 'axe' ? 2 : 1;
  // World point under the mouse.
  const wx = G.cam.x - C.VIEW_W / 2 + G.input.mouseX;
  const wy = G.cam.y - C.VIEW_H / 2 + G.input.mouseY;
  // 1) Hit a creature first.
  let best = null, bestD = reach * reach;
  for (const e of G.creatures) {
    const dx = e.x - p.x, dy = e.y - p.y, d = dx * dx + dy * dy;
    if (d < bestD) { bestD = d; best = e; }
  }
  if (best) {
    best.hp -= dmg; best.hurtFlash = 0.3;
    G.burst(best.x, best.y, '#ff5a4e', 6);
    G.floatText(best.x, best.y - 18, '-' + dmg, '#ff8a7a');
    CH.sfx('chop');
    if (best.hp <= 0) {
      G.creatures.splice(G.creatures.indexOf(best), 1);
      p.kills++; G.score += best.kind === 'alpha' ? 300 : best.kind === 'wolf' ? 50 : 20;
      G.floatText(best.x, best.y, best.kind === 'alpha' ? 'ASH WOLF SLAIN +300' : '+meat', '#ffd27a');
      if (best.kind === 'rabbit' || best.kind === 'deer' || best.kind === 'wolf') {
        p.inv.meat = (p.inv.meat || 0) + (best.kind === 'deer' ? 3 : best.kind === 'wolf' ? 2 : 1);
        G.toast('Got ' + (best.kind === 'deer' ? 3 : best.kind === 'wolf' ? 2 : 1) + ' raw meat', '#ffb347');
      }
      if (best.kind === 'alpha') { p.inv.ember = (p.inv.ember || 0) + 2; G.toast('The Ash Wolf drops 2 Ember Shards!', '#ff7a1a'); }
      if (best.kind === 'wisp') { p.inv.ember = (p.inv.ember || 0) + 1; }
      CH.sfx('wolfdie');
    }
    return;
  }
  // 2) Gather a node near the player (click within gather range of a node).
  const node = CH.nearestNode(G.world, wx, wy, C.GATHER_RANGE + 30);
  if (node && Math.hypot(node.x - p.x, node.y - p.y) < C.GATHER_RANGE + 40) {
    const hits = gatherMul;
    for (let i = 0; i < hits; i++) {
      const y = CH.nodeYield(node);
      p.inv[y.item] = (p.inv[y.item] || 0) + y.n;
      p.gathered++;
      G.score += 2;
      if (node.kind === 'berry') { node.berries = Math.max(0, node.berries - 1); p.inv.fiber = (p.inv.fiber || 0) + 1; }
    }
    node.hp -= 1;
    G.burst(node.x, node.y - 10, '#c9e39a', 5);
    const y = CH.nodeYield(node);
    G.floatText(node.x, node.y - 24, '+' + y.n + ' ' + CH.ITEMS[y.item].name, '#c9e39a');
    CH.sfx(node.kind === 'berry' ? 'pickup' : 'chop');
    if (node.hp <= 0) {
      G.toast((node.kind === 'berry' ? 'Bush picked clean' : node.kind === 'iron' ? 'Iron vein spent' : node.kind === 'ember' ? 'Ember shard claimed' : 'Tree felled') + ' — +' + CH.ITEMS[y.item].name, '#c9e39a');
      if (node.kind === 'ember') { p.inv.ember = (p.inv.ember || 0) + 1; }
    }
    return;
  }
  // 3) Chop fibre from grass when clicking empty ground nearby.
  if (Math.hypot(wx - p.x, wy - p.y) < C.GATHER_RANGE) {
    p.inv.fiber = (p.inv.fiber || 0) + 1; p.gathered++;
    G.burst(wx, wy, '#7fae4c', 4);
    G.floatText(wx, wy, '+1 Fibre', '#7fae4c');
    CH.sfx('pickup');
  }
};

CH.update = function (G, dt) {
  const C = CH.CONFIG, p = G.player;
  G.time += dt;
  if (G.state !== 'playing') return;
  // --- clock & day/night ---
  const prevT = G.timeOfDay;
  G.timeOfDay = (G.timeOfDay + dt / C.DAY_LENGTH) % 1;
  if (prevT > G.timeOfDay) { // wrapped past midnight: a new day begins at dawn (t crosses 0.06)
  }
  const wasNight = G.isNight;
  G.isNight = G.timeOfDay > 0.52 || G.timeOfDay < 0.04;
  const sunH = Math.sin(G.timeOfDay * Math.PI * 2 - Math.PI * 0.1);
  G.darkness = G.isNight ? 0.85 : Math.max(0, 0.35 - sunH * 0.5);
  if (G.raining) G.darkness = Math.min(0.9, G.darkness + 0.25);
  if (!wasNight && G.isNight) {
    G.toast('Night falls — wolves are coming. Stay by the fire.', '#b78cff');
    CH.spawnNightPack(G);
  }
  if (wasNight && !G.isNight) {
    // dawn: new day
    const nd = G.day + 1;
    if (G.beaconLit && nd >= C.WIN_DAY) { G.state = 'won'; G.score += 1000; return; }
    if (nd > C.WIN_DAY) { G.state = 'won'; G.score += 1000; return; }
    CH.startDay(G, nd);
    G.score += 200; // survived a night
  }
  // --- rain ---
  if (G.raining) {
    for (let i = 0; i < 3; i++) G.rain.push({ x: G.rng.range(0, C.VIEW_W), y: -10, v: G.rng.range(420, 560) });
  }
  for (const r of G.rain) { r.y += r.v * dt; r.x -= 60 * dt; }
  G.rain = G.rain.filter(r => r.y < C.VIEW_H + 20);
  if (G.raining && G.rng.chance(dt * 0.05)) CH.sfx('rain');

  // --- player movement ---
  const inp = G.input;
  let mx = 0, my = 0;
  if (inp.keys['w'] || inp.keys['arrowup']) my -= 1;
  if (inp.keys['s'] || inp.keys['arrowdown']) my += 1;
  if (inp.keys['a'] || inp.keys['arrowleft']) mx -= 1;
  if (inp.keys['d'] || inp.keys['arrowright']) mx += 1;
  const sprint = (inp.keys['shift'] || false) && p.stamina > 5 && (mx || my);
  const speed = sprint ? C.PLAYER_SPRINT : C.PLAYER_SPEED;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    const nx = p.x + (mx / len) * speed * dt, ny = p.y + (my / len) * speed * dt;
    const tx = Math.floor(nx / C.TILE), ty = Math.floor(ny / C.TILE);
    if (G.world.walkable(tx, Math.floor(p.y / C.TILE))) p.x = nx;
    if (G.world.walkable(Math.floor(p.x / C.TILE), ty)) p.y = ny;
    p.dir = mx !== 0 ? Math.sign(mx) : p.dir;
    p.moving = true;
    if (sprint) p.stamina = Math.max(0, p.stamina - 14 * dt);
  } else { p.moving = false; }
  p.stamina = Math.min(C.STAMINA_MAX, p.stamina + (p.moving ? 4 : 10) * dt);
  p.attackCd = Math.max(0, p.attackCd - dt);
  p.swing = Math.max(0, p.swing - dt);
  p.hurtFlash = Math.max(0, p.hurtFlash - dt);

  // --- survival meters ---
  p.hunger = Math.max(0, p.hunger - C.HUNGER_DRAIN * dt);
  if (p.hunger <= 0) { p.hp -= 2.2 * dt; if (Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2)) G.toast('Starving! Eat something!', '#ff9a8a'); }
  const nearFire = G.structures.some(s => s.lit && Math.hypot(s.x - p.x, s.y - p.y) < 170);
  const underShelter = G.structures.some(s => s.kind === 'shelter' && Math.hypot(s.x - p.x, s.y - p.y) < 90);
  if (G.isNight || G.raining) {
    if (nearFire) p.warmth = Math.min(C.WARMTH_MAX, p.warmth + C.WARMTH_FIRE_RESTORE * dt);
    else if (underShelter && G.raining) p.warmth = Math.max(0, p.warmth - 0.4 * dt);
    else p.warmth = Math.max(0, p.warmth - (G.raining ? C.WARMTH_RAIN_DRAIN : C.WARMTH_NIGHT_DRAIN) * dt);
  } else {
    p.warmth = Math.min(C.WARMTH_MAX, p.warmth + 3 * dt);
  }
  if (p.warmth <= 0) { p.hp -= 3 * dt; if (Math.floor(G.time * 2) !== Math.floor((G.time - dt) * 2)) G.toast('Freezing! Get to a fire!', '#9fc4e0'); }
  if (p.hp <= 0) { p.hp = 0; G.state = 'dead'; return; }

  // campfire fuel burns down
  for (const s of G.structures) {
    if (s.kind === 'campfire' && s.lit) {
      s.fuel -= dt * 0.9;
      if (s.fuel <= 0) { s.lit = false; G.toast('Your campfire burned out — feed it wood (stand close, press F to refuel)', '#ff9a8a'); }
      if (G.rng.chance(dt * 0.6)) G.burst(s.x + G.rng.range(-8, 8), s.y - 14, '#ff7a1a', 1);
    }
  }

  // --- creatures ---
  for (const e of G.creatures) CH.updateCreature(e, G, dt);
  // daytime respawn of prey
  G.spawnT -= dt;
  if (G.spawnT <= 0) {
    G.spawnT = 14;
    const prey = G.creatures.filter(e => e.kind === 'rabbit' || e.kind === 'deer').length;
    if (prey < 7 && !G.isNight) {
      const a = G.rng.range(0, 6.28), d = G.rng.range(300, 600);
      G.creatures.push(G.rng.chance(0.6) ? CH.makeRabbit(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d) : CH.makeDeer(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d));
    }
  }

  // --- particles / texts / toasts ---
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 60 * dt; pt.life -= dt; }
  G.particles = G.particles.filter(pt => pt.life > 0);
  for (const f of G.floatTexts) f.life -= dt;
  G.floatTexts = G.floatTexts.filter(f => f.life > 0);
  for (const t of G.toasts) t.life -= dt;
  G.toasts = G.toasts.filter(t => t.life > 0);
  G.bannerT = Math.max(0, G.bannerT - dt);

  // --- camera ---
  G.cam.x += (p.x - G.cam.x) * Math.min(1, dt * 6);
  G.cam.y += (p.y - G.cam.y) * Math.min(1, dt * 6);

  // --- edge-triggered keys ---
  const pr = inp.pressed;
  if (pr['c']) { G.craftOpen = !G.craftOpen; G.placing = null; }
  if (pr['e']) CH.useSelected(G);
  if (pr['f']) {
    const fire = G.structures.find(s => s.kind === 'campfire' && Math.hypot(s.x - p.x, s.y - p.y) < 130);
    if (fire && !fire.lit && (p.inv.wood || 0) >= 2) { p.inv.wood -= 2; fire.lit = true; fire.fuel = 100; G.toast('Campfire relit', '#ffd27a'); }
    else if ((p.inv.meat || 0) > 0) CH.tryCook(G);
    else G.toast('Nothing to cook — need meat and a lit campfire nearby', '#ff9a8a');
  }
  if (pr['b']) {
    if (G.craftOpen) G.craftOpen = false;
    const order = ['campfire', 'shelter', 'wall', 'beacon'];
    const cur = G.placing ? order.indexOf(G.placing) : -1;
    const next = order[(cur + 1) % order.length];
    const recipe = CH.RECIPES.find(r => r.id === next);
    if (CH.canCraft(G, recipe)) { G.placing = next; G.toast('Placing ' + recipe.name + ' — click to build (B to cycle, Esc to cancel)', '#ffd27a'); }
    else G.toast(recipe.name + ' needs ' + Object.entries(recipe.cost).map(([k, v]) => v + ' ' + CH.ITEMS[k].name).join(', '), '#ff9a8a');
  }
  if (pr['escape']) { G.placing = null; G.craftOpen = false; }
  if (pr['p']) G.state = G.state === 'playing' ? 'paused' : 'playing';
  if (pr['m']) { const m = CH.toggleMute(); G.toast(m ? 'Sound off' : 'Sound on', '#cfd8dc'); }
  if (pr['r'] && (G.state === 'dead' || G.state === 'won')) CH.restart(G);
  for (let i = 1; i <= 5; i++) if (pr[String(i)]) p.selected = i - 1;

  // --- mouse ---
  if (inp.clicked) {
    const mxp = inp.clickX, myp = inp.clickY;
    if (G.craftOpen && G.craftRows) {
      let hit = false;
      for (const row of G.craftRows) {
        if (mxp >= row.x && mxp <= row.x + row.w && myp >= row.y && myp <= row.y + row.h) {
          CH.craft(G, row.recipe); hit = true; break;
        }
      }
      if (!hit) G.craftOpen = false;
    } else if (G.placing) {
      const wx = G.cam.x - C.VIEW_W / 2 + mxp, wy = G.cam.y - C.VIEW_H / 2 + myp;
      const recipe = CH.RECIPES.find(r => r.id === G.placing);
      if (CH.canCraft(G, recipe)) {
        for (const k in recipe.cost) p.inv[k] -= recipe.cost[k];
        if (CH.placeStructure(G, G.placing, wx, wy)) G.placing = null;
        else for (const k in recipe.cost) p.inv[k] += recipe.cost[k]; // refund on failed place
      } else { G.toast('Not enough materials', '#ff9a8a'); G.placing = null; }
    } else if (G.state === 'playing') {
      CH.playerAttack(G);
    }
  }
};

CH.restart = function (G) {
  const fresh = CH.newGame(G.seed + 1);
  fresh.canvas = G.canvas; fresh.ctx = G.ctx; fresh.input = G.input;
  Object.keys(G).forEach(k => delete G[k]);
  Object.assign(G, fresh);
  G.state = 'playing';
  CH.startDay(G, 1);
};

// Boot: wire canvas, input, loop. Exposes window.__cinder for self-tests.
CH.boot = function (canvas) {
  const params = new URLSearchParams(window.location.search);
  const seed = parseInt(params.get('seed') || '7', 10);
  const G = CH.newGame(seed);
  G.canvas = canvas; G.ctx = canvas.getContext('2d');
  G.input = CH.makeInput(canvas);
  window.__cinder = { G, errors: [], ticks: 0 };
  window.addEventListener('error', (e) => window.__cinder.errors.push(String(e.message)));
  canvas.addEventListener('mousedown', () => {
    if (G.state === 'title') { G.state = 'playing'; CH.startDay(G, 1); CH.sfx('dawn'); }
  });
  window.addEventListener('keydown', (e) => {
    if (G.state === 'title' && (e.key === 'Enter' || e.key === ' ')) { G.state = 'playing'; CH.startDay(G, 1); }
    if ((G.state === 'dead' || G.state === 'won') && e.key.toLowerCase() === 'r') CH.restart(G);
  });
  // Staged screenshot mode: ?shot=day|night|craft|dawn — deterministic scene, paused.
  const shot = params.get('shot');
  if (shot) {
    CH.stageShot(G, shot);
  } else {
    G.state = 'title';
  }
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    try {
      CH.update(G, dt);
      CH.draw(G.ctx, G);
      window.__cinder.ticks++;
    } catch (err) {
      window.__cinder.errors.push(String(err && err.message || err));
    }
    G.input.clearPressed();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  return G;
};
