// Cinderhollow — crafting, eating, building: turning gathered stuff into survival.
// One clear job: the rules for recipes, consumables and placed structures.
window.CH = window.CH || {};

CH.canCraft = function (G, recipe) {
  for (const k in recipe.cost) if ((G.player.inv[k] || 0) < recipe.cost[k]) return false;
  return true;
};

CH.craft = function (G, recipe) {
  if (!CH.canCraft(G, recipe)) return false;
  for (const k in recipe.cost) G.player.inv[k] -= recipe.cost[k];
  if (recipe.id === 'campfire' || recipe.id === 'shelter' || recipe.id === 'wall' || recipe.id === 'beacon') {
    // Structures go into placement mode: ghost follows the mouse, click to set down.
    G.placing = recipe.id;
    G.toast('Place the ' + recipe.name + ' — click a clear spot near you', '#ffd27a');
  } else {
    G.player.inv[recipe.out] = (G.player.inv[recipe.out] || 0) + recipe.n;
    G.player.crafted++;
    G.toast('Crafted ' + recipe.name + (recipe.n > 1 ? ' x' + recipe.n : ''), '#9fe08a');
    CH.sfx('craft');
  }
  return true;
};

CH.placeStructure = function (G, kind, x, y) {
  const C = CH.CONFIG;
  const tx = Math.floor(x / C.TILE), ty = Math.floor(y / C.TILE);
  if (!G.world.walkable(tx, ty)) { G.toast('Too rough to build here', '#ff9a8a'); return false; }
  if (G.structures.some(s => Math.hypot(s.x - x, s.y - y) < 56)) { G.toast('Too close to another structure', '#ff9a8a'); return false; }
  if (Math.hypot(G.player.x - x, G.player.y - y) > 190) { G.toast('Too far away — come closer', '#ff9a8a'); return false; }
  const s = { kind, x, y, lit: kind === 'campfire' || kind === 'beacon', fuel: kind === 'campfire' ? 100 : Infinity, built: G.day };
  G.structures.push(s);
  G.player.crafted++;
  G.toast(CH.STRUCTURES[kind].name + ' built!', '#9fe08a');
  CH.sfx('build');
  if (kind === 'beacon') {
    G.beaconLit = true;
    G.toast('The Ember Beacon burns! Survive to dawn of Day ' + C.WIN_DAY + '!', '#ffb347');
    CH.sfx('beacon');
  }
  return true;
};

CH.useSelected = function (G) {
  const p = G.player;
  const item = p.hotbar[p.selected];
  if (!item || (p.inv[item] || 0) <= 0) return;
  if (item === 'berry') { p.inv.berry--; p.hunger = Math.min(100, p.hunger + CH.CONFIG.HUNGER_EAT_BERRY); G.floatText(p.x, p.y - 20, '+hunger', '#b78cff'); CH.sfx('eat'); }
  else if (item === 'meat') { G.toast('Raw meat makes you sick — cook it at a campfire', '#ff9a8a'); }
  else if (item === 'cooked') { p.inv.cooked--; p.hunger = Math.min(100, p.hunger + CH.CONFIG.HUNGER_EAT_COOKED); p.hp = Math.min(100, p.hp + 6); G.floatText(p.x, p.y - 20, '+55 hunger', '#ffb347'); CH.sfx('eat'); }
  else if (item === 'bandage') { p.inv.bandage--; p.hp = Math.min(100, p.hp + 30); G.floatText(p.x, p.y - 20, '+30 HP', '#9fe08a'); CH.sfx('heal'); }
  else if (item === 'torch') { G.torchOn = !G.torchOn; G.toast(G.torchOn ? 'Torch lit' : 'Torch out', '#ffd27a'); }
  else if (item === 'axe' || item === 'spear') { G.toast(CH.ITEMS[item].name + ' ready — click to strike', '#cfd8dc'); }
};

// Cook raw meat when standing near a lit campfire.
CH.tryCook = function (G) {
  const p = G.player;
  if ((p.inv.meat || 0) <= 0) { G.toast('No raw meat to cook', '#ff9a8a'); return; }
  const near = G.structures.some(s => s.kind === 'campfire' && s.lit && Math.hypot(s.x - p.x, s.y - p.y) < 130);
  if (!near) { G.toast('Stand by a lit campfire to cook', '#ff9a8a'); return; }
  p.inv.meat--; p.inv.cooked = (p.inv.cooked || 0) + 1;
  G.toast('Cooked meat — smells like safety', '#ffb347');
  CH.sfx('cook');
};
