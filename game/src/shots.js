// Cinderhollow — staged screenshots: deterministic scenes for the dossier.
// One clear job: given a shot name, set the game to a fixed, readable moment
// (day camp, night wolves, crafting, dawn beacon) and freeze it for capture.
window.CH = window.CH || {};

CH.stageShot = function (G, name) {
  const C = CH.CONFIG, p = G.player;
  G.state = 'playing';
  // A generous starter inventory so every shot shows a full game.
  p.inv = { wood: 24, stone: 16, fiber: 12, berry: 6, meat: 3, iron: 6, ember: 2, torch: 1, axe: 1, spear: 0, bandage: 2, cooked: 2 };
  p.hp = 82; p.hunger = 68; p.stamina = 74; p.warmth = 88;
  p.kills = 3; p.gathered = 41; p.crafted = 5;
  G.score = 1240;
  // A home camp right next to the player: campfire + shelter + wall.
  const cx = p.x, cy = p.y;
  G.structures = [
    { kind: 'campfire', x: cx + 90, y: cy - 40, lit: true, fuel: 100, built: 1 },
    { kind: 'shelter', x: cx - 110, y: cy - 70, lit: false, fuel: Infinity, built: 1 },
    { kind: 'wall', x: cx + 150, y: cy + 60, lit: false, fuel: Infinity, built: 1 },
    { kind: 'wall', x: cx + 190, y: cy + 60, lit: false, fuel: Infinity, built: 1 },
  ];
  // A deer and a rabbit grazing nearby so the world feels alive.
  G.creatures = G.creatures.filter(e => e.kind === 'rabbit' || e.kind === 'deer');
  G.creatures.push(CH.makeDeer(cx + 260, cy + 120));
  G.creatures.push(CH.makeRabbit(cx - 220, cy + 140));
  G.cam.x = p.x; G.cam.y = p.y;
  G.raining = false;

  if (name === 'day') {
    G.day = 1; G.timeOfDay = 0.22; G.isNight = false; G.darkness = 0;
    G.banner('Day 1 — Landfall', 'Gather. Craft. Survive the night.');
    G.bannerT = 0;
    p.selected = 0; // axe in hand
    G.toast('Chop the emberwood — it burns twice as long', '#ffd27a');
  } else if (name === 'night') {
    G.day = 2; G.timeOfDay = 0.78; G.isNight = true; G.darkness = 0.85;
    G.torchOn = true;
    p.hp = 64; p.warmth = 41; p.hunger = 52;
    p.selected = 1; // torch in hand
    G.score = 1680;
    // A hunting pack closing in, plus the Ash Wolf on the treeline.
    G.creatures.push(CH.makeWolf(cx + 300, cy - 60, false));
    G.creatures.push(CH.makeWolf(cx + 340, cy + 90, false));
    G.creatures.push(CH.makeWolf(cx - 300, cy + 40, false));
    G.creatures.push(CH.makeWolf(cx + 420, cy - 160, true));
    G.creatures.push(CH.makeWisp(cx - 240, cy - 120));
    G.creatures.forEach(e => { if (e.kind === 'wolf' || e.kind === 'alpha') e.state = 'hunt'; });
    G.toast('Night falls — wolves are coming. Stay by the fire.', '#b78cff');
    G.banner('Night 2 — Wolf Moon', 'The pack hunts by emberlight.');
    G.bannerT = 0;
  } else if (name === 'craft') {
    G.day = 2; G.timeOfDay = 0.3; G.isNight = false; G.darkness = 0;
    G.raining = true;
    for (let i = 0; i < 60; i++) G.rain.push({ x: G.rng.range(0, 1280), y: G.rng.range(0, 800), v: 500 });
    G.craftOpen = true;
    p.inv.wood = 30; p.inv.stone = 20; p.inv.iron = 8; p.inv.ember = 3;
    G.toast('Rain moves in — fires and warmth suffer', '#9fc4e0');
    G.banner('Day 2 — The Hollow', 'Rain on the roof, iron in the pack.');
    G.bannerT = 0;
  } else if (name === 'dawn') {
    G.day = 5; G.timeOfDay = 0.07; G.isNight = false; G.darkness = 0.12;
    G.beaconLit = true;
    p.inv.ember = 1; p.inv.wood = 12;
    G.score = 4860;
    G.structures.push({ kind: 'beacon', x: cx + 60, y: cy - 130, lit: true, fuel: Infinity, built: 5 });
    G.creatures.push(CH.makeWolf(cx + 380, cy + 180, true));
    G.creatures.forEach(e => { if (e.kind === 'alpha') e.state = 'hunt'; });
    G.banner('Day 5 — Last Light', 'The Beacon burns. Hold until dawn!');
    G.bannerT = 0;
    G.toast('The Ember Beacon burns! Survive to dawn of Day 5!', '#ffb347');
  } else {
    G.day = 1; G.timeOfDay = 0.22; G.isNight = false; G.darkness = 0;
  }
  // Freeze the staged moment: the loop keeps drawing, but time does not advance
  // the survival meters while a shot is staged.
  G._shotFrozen = true;
  const origUpdate = CH.update;
  CH.update = function (GG, dt) {
    if (GG._shotFrozen) {
      GG.time += dt * 0.2; // gentle water sway only
      for (const t of GG.toasts) t.life -= dt * 0.15;
      GG.bannerT = Math.max(0, GG.bannerT - dt * 0.15);
      return;
    }
    return origUpdate(GG, dt);
  };
};
