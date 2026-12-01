// Cinderhollow — rendering: the island, its creatures, and the whole HUD.
// One clear job: draw the game state. Nothing here changes the state.
window.CH = window.CH || {};

CH.draw = function (ctx, G) {
  const C = CH.CONFIG, W = C.VIEW_W, H = C.VIEW_H;
  const camX = G.cam.x, camY = G.cam.y;
  const toX = (x) => x - camX + W / 2, toY = (y) => y - camY + H / 2;
  ctx.clearRect(0, 0, W, H);

  // --- ground tiles ---
  const x0 = Math.max(0, Math.floor((camX - W / 2) / C.TILE) - 1);
  const x1 = Math.min(C.WORLD_W - 1, Math.ceil((camX + W / 2) / C.TILE) + 1);
  const y0 = Math.max(0, Math.floor((camY - H / 2) / C.TILE) - 1);
  const y1 = Math.min(C.WORLD_H - 1, Math.ceil((camY + H / 2) / C.TILE) + 1);
  for (let ty = y0; ty <= y1; ty++) {
    for (let tx = x0; tx <= x1; tx++) {
      const t = G.world.at(tx, ty);
      const sx = toX(tx * C.TILE), sy = toY(ty * C.TILE);
      if (t === CH.TILE.WATER) {
        const w = Math.sin(G.time * 1.4 + tx * 0.7 + ty * 0.5) * 4;
        ctx.fillStyle = '#1d4e6b'; ctx.fillRect(sx, sy, C.TILE, C.TILE);
        ctx.fillStyle = '#2a6b8f'; ctx.fillRect(sx + 4 + w, sy + 8, 14, 2); ctx.fillRect(sx + 12 - w, sy + 20, 10, 2);
      } else if (t === CH.TILE.SAND) { ctx.fillStyle = '#d9c184'; ctx.fillRect(sx, sy, C.TILE, C.TILE); }
      else if (t === CH.TILE.FOREST) { ctx.fillStyle = '#3f6b2f'; ctx.fillRect(sx, sy, C.TILE, C.TILE); ctx.fillStyle = '#355e28'; ctx.fillRect(sx + 6, sy + 6, 8, 8); }
      else if (t === CH.TILE.ROCK) { ctx.fillStyle = '#6f6f78'; ctx.fillRect(sx, sy, C.TILE, C.TILE); ctx.fillStyle = '#5b5b64'; ctx.fillRect(sx + 4, sy + 4, 12, 10); }
      else { ctx.fillStyle = '#5d8a3c'; ctx.fillRect(sx, sy, C.TILE, C.TILE); ctx.fillStyle = '#527f35'; ctx.fillRect(sx + ((tx * 7 + ty * 13) % 20), sy + ((tx * 11 + ty * 5) % 20), 3, 5); }
    }
  }

  // --- ruins ---
  for (const r of G.world.ruins) {
    const sx = toX(r.x), sy = toY(r.y);
    ctx.fillStyle = '#9a938a';
    if (r.kind === 'pillar') { ctx.fillRect(sx - 6, sy - 26, 12, 30); ctx.fillRect(sx - 9, sy - 30, 18, 6); }
    else if (r.kind === 'arch') { ctx.fillRect(sx - 18, sy - 24, 8, 28); ctx.fillRect(sx + 10, sy - 24, 8, 28); ctx.fillRect(sx - 18, sy - 28, 36, 7); }
    else { for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.28; ctx.fillRect(sx + Math.cos(a) * 16 - 3, sy + Math.sin(a) * 12 - 8, 6, 12); } }
  }

  // --- gatherables (sorted with creatures by y below is overkill; draw nodes first) ---
  function drawNode(n, color, draw) {
    const sx = toX(n.x), sy = toY(n.y);
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) return;
    draw(sx, sy);
    if (n.hp < n.maxHp) { ctx.fillStyle = '#222'; ctx.fillRect(sx - 12, sy - 30, 24, 4); ctx.fillStyle = color; ctx.fillRect(sx - 12, sy - 30, 24 * (n.hp / n.maxHp), 4); }
  }
  for (const t of G.world.trees) drawNode(t, '#7fae4c', (sx, sy) => {
    const sway = Math.sin(G.time * 1.2 + t.sway) * 2;
    ctx.fillStyle = '#6b4423'; ctx.fillRect(sx - 3, sy - 6, 6, 12);
    ctx.fillStyle = t.kind === 'emberwood' ? '#c65a1e' : (t.kind === 'oak' ? '#4d7a2e' : '#2e5d23');
    ctx.beginPath(); ctx.moveTo(sx + sway, sy - 44); ctx.lineTo(sx - 16, sy - 6); ctx.lineTo(sx + 16, sy - 6); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(sx + sway, sy - 56); ctx.lineTo(sx - 11, sy - 26); ctx.lineTo(sx + 11, sy - 26); ctx.closePath(); ctx.fill();
    if (t.kind === 'emberwood') { ctx.fillStyle = '#ffb347'; ctx.beginPath(); ctx.arc(sx + sway, sy - 34, 3 + Math.sin(G.time * 3) * 1, 0, 6.29); ctx.fill(); }
  });
  for (const r of G.world.rocks) drawNode(r, '#b8b8c0', (sx, sy) => {
    ctx.fillStyle = r.kind === 'boulder' ? '#7d7d88' : '#8d8d96';
    ctx.beginPath(); ctx.moveTo(sx - 14, sy + 4); ctx.lineTo(sx - 8, sy - 12); ctx.lineTo(sx + 8, sy - 12); ctx.lineTo(sx + 14, sy + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a9a9b2'; ctx.fillRect(sx - 4, sy - 8, 5, 3);
  });
  for (const b of G.world.bushes) drawNode(b, '#7a4fd0', (sx, sy) => {
    ctx.fillStyle = '#3d6b2a'; ctx.beginPath(); ctx.arc(sx - 7, sy, 9, 0, 6.29); ctx.arc(sx + 7, sy, 9, 0, 6.29); ctx.arc(sx, sy - 7, 10, 0, 6.29); ctx.fill();
    if (b.berries > 0) { ctx.fillStyle = '#8a5cff'; for (let i = 0; i < b.berries; i++) { ctx.beginPath(); ctx.arc(sx - 8 + i * 6, sy - 4 + (i % 2) * 5, 2.5, 0, 6.29); ctx.fill(); } }
  });
  for (const n of G.world.irons) drawNode(n, '#d7e2ea', (sx, sy) => {
    ctx.fillStyle = '#5d6670'; ctx.beginPath(); ctx.moveTo(sx - 12, sy + 4); ctx.lineTo(sx - 6, sy - 12); ctx.lineTo(sx + 8, sy - 12); ctx.lineTo(sx + 12, sy + 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#cfd8e2'; ctx.fillRect(sx - 4, sy - 8, 4, 4); ctx.fillRect(sx + 3, sy - 4, 3, 3);
  });
  for (const n of G.world.embers) drawNode(n, '#ff7a1a', (sx, sy) => {
    const pulse = 3 + Math.sin(G.time * 4 + n.x) * 1.5;
    ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(sx, sy - 12 - pulse); ctx.lineTo(sx + 7, sy); ctx.lineTo(sx, sy + 8); ctx.lineTo(sx - 7, sy); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.arc(sx, sy - 2, 2.5, 0, 6.29); ctx.fill();
  });

  // --- structures ---
  for (const s of G.structures) {
    const sx = toX(s.x), sy = toY(s.y);
    if (s.kind === 'campfire') {
      ctx.fillStyle = '#6b4423'; ctx.fillRect(sx - 16, sy - 4, 32, 8);
      ctx.fillStyle = '#b9bcc2'; ctx.beginPath(); ctx.arc(sx - 12, sy, 6, 0, 6.29); ctx.arc(sx + 12, sy, 6, 0, 6.29); ctx.arc(sx, sy + 4, 6, 0, 6.29); ctx.fill();
      if (s.lit) {
        const fg = ctx.createRadialGradient(sx, sy - 8, 2, sx, sy - 8, 30);
        fg.addColorStop(0, 'rgba(255,170,60,0.55)'); fg.addColorStop(1, 'rgba(255,170,60,0)');
        ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(sx, sy - 8, 30, 0, 6.29); ctx.fill();
        const f = 14 + Math.sin(G.time * 9) * 4;
        ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(sx, sy - 30 - f); ctx.lineTo(sx + 10, sy - 2); ctx.lineTo(sx - 10, sy - 2); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.moveTo(sx, sy - 18 - f * 0.5); ctx.lineTo(sx + 5, sy - 2); ctx.lineTo(sx - 5, sy - 2); ctx.closePath(); ctx.fill();
      }
    } else if (s.kind === 'shelter') {
      ctx.fillStyle = '#7a5230'; ctx.beginPath(); ctx.moveTo(sx - 26, sy + 8); ctx.lineTo(sx, sy - 26); ctx.lineTo(sx + 26, sy + 8); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5d8a3c'; ctx.beginPath(); ctx.moveTo(sx - 20, sy + 8); ctx.lineTo(sx, sy - 18); ctx.lineTo(sx + 20, sy + 8); ctx.closePath(); ctx.fill();
    } else if (s.kind === 'wall') {
      ctx.fillStyle = '#6b4423'; for (let i = -2; i <= 2; i++) ctx.fillRect(sx + i * 9 - 3, sy - 20, 6, 26);
      ctx.fillStyle = '#54371d'; ctx.fillRect(sx - 26, sy - 14, 52, 4);
    } else if (s.kind === 'beacon') {
      ctx.fillStyle = '#8d8d94'; ctx.fillRect(sx - 20, sy - 10, 40, 16);
      ctx.fillStyle = '#6b4423'; ctx.fillRect(sx - 6, sy - 44, 12, 36);
      ctx.fillStyle = '#54371d'; ctx.fillRect(sx - 22, sy - 46, 44, 8);
      const f = 22 + Math.sin(G.time * 7) * 7;
      ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(sx, sy - 78 - f); ctx.lineTo(sx + 18, sy - 40); ctx.lineTo(sx - 18, sy - 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd27a'; ctx.beginPath(); ctx.moveTo(sx, sy - 58 - f * 0.5); ctx.lineTo(sx + 9, sy - 40); ctx.lineTo(sx - 9, sy - 40); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(sx, sy - 48, 7, 0, 6.29); ctx.fill();
    }
  }

  // --- placement ghost ---
  if (G.placing) {
    const wx = G.cam.x - W / 2 + G.input.mouseX, wy = G.cam.y - H / 2 + G.input.mouseY;
    ctx.globalAlpha = 0.55; ctx.fillStyle = '#ffd27a';
    ctx.fillRect(toX(wx) - 20, toY(wy) - 20, 40, 40);
    ctx.globalAlpha = 1;
  }

  // --- creatures ---
  for (const e of G.creatures) {
    const sx = toX(e.x), sy = toY(e.y);
    if (sx < -80 || sx > W + 80 || sy < -80 || sy > H + 80) continue;
    ctx.save();
    if (e.hurtFlash > 0) ctx.globalAlpha = 0.55;
    if (e.kind === 'wolf' || e.kind === 'alpha') {
      const s = e.kind === 'alpha' ? 1.45 : 1;
      ctx.fillStyle = e.kind === 'alpha' ? '#3a3a44' : '#6d6d78';
      ctx.beginPath(); ctx.ellipse(sx, sy, 20 * s, 11 * s, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(sx + 16 * s * e.dir, sy - 6 * s, 9 * s, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.moveTo(sx + 12 * s * e.dir, sy - 13 * s); ctx.lineTo(sx + 16 * s * e.dir, sy - 22 * s); ctx.lineTo(sx + 20 * s * e.dir, sy - 12 * s); ctx.closePath(); ctx.fill();
      ctx.fillStyle = e.state === 'hunt' ? '#ff4444' : '#ffd27a';
      ctx.beginPath(); ctx.arc(sx + 18 * s * e.dir, sy - 8 * s, 2.2 * s, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#6d6d78'; ctx.lineWidth = 4 * s;
      ctx.beginPath(); ctx.moveTo(sx - 16 * s, sy + 4); ctx.lineTo(sx - 26 * s, sy - 8); ctx.stroke();
      if (e.kind === 'alpha') { ctx.fillStyle = '#ff7a1a'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('ASH WOLF', sx, sy - 34); }
    } else if (e.kind === 'wisp') {
      const bob = Math.sin(e.phase) * 4;
      ctx.globalAlpha = 0.85;
      ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.arc(sx, sy + bob, 10, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#e8f6ff'; ctx.beginPath(); ctx.arc(sx, sy + bob - 2, 5, 0, 6.29); ctx.fill();
      ctx.fillStyle = '#223344'; ctx.beginPath(); ctx.arc(sx - 3, sy + bob - 1, 1.6, 0, 6.29); ctx.arc(sx + 3, sy + bob - 1, 1.6, 0, 6.29); ctx.fill();
      ctx.globalAlpha = 1;
    } else if (e.kind === 'rabbit') {
      ctx.fillStyle = '#cbb59a'; ctx.beginPath(); ctx.ellipse(sx, sy, 11, 7, 0, 0, 6.29); ctx.fill();
      ctx.fillRect(sx + 6 * e.dir - 2, sy - 14, 3, 10); ctx.fillRect(sx + 9 * e.dir - 2, sy - 14, 3, 10);
    } else if (e.kind === 'deer') {
      ctx.fillStyle = '#a8763e'; ctx.beginPath(); ctx.ellipse(sx, sy, 18, 10, 0, 0, 6.29); ctx.fill();
      ctx.beginPath(); ctx.arc(sx + 15 * e.dir, sy - 8, 7, 0, 6.29); ctx.fill();
      ctx.strokeStyle = '#7a5230'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(sx + 13 * e.dir, sy - 13); ctx.lineTo(sx + 10 * e.dir, sy - 24); ctx.moveTo(sx + 16 * e.dir, sy - 13); ctx.lineTo(sx + 18 * e.dir, sy - 24); ctx.stroke();
    }
    ctx.restore();
    if (e.hp < e.maxHp && (e.kind === 'wolf' || e.kind === 'alpha' || e.kind === 'wisp')) {
      ctx.fillStyle = '#222'; ctx.fillRect(sx - 16, sy - 30, 32, 4);
      ctx.fillStyle = '#ff5a4e'; ctx.fillRect(sx - 16, sy - 30, 32 * (e.hp / e.maxHp), 4);
    }
  }

  // --- player ---
  const p = G.player, px = toX(p.x), py = toY(p.y);
  // Torch halo so the character always reads at night.
  if (G.torchOn && (p.inv.torch || 0) > 0) {
    const hg = ctx.createRadialGradient(px, py - 6, 4, px, py - 6, 64);
    hg.addColorStop(0, 'rgba(255,190,90,0.5)'); hg.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = hg; ctx.beginPath(); ctx.arc(px, py - 6, 64, 0, 6.29); ctx.fill();
  }
  ctx.save();
  if (p.hurtFlash > 0) ctx.globalAlpha = 0.6;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(px, py + 12, 12, 4, 0, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3f7a33'; ctx.fillRect(px - 9, py - 6, 18, 18); // tunic
  ctx.fillStyle = '#e8b98a'; ctx.beginPath(); ctx.arc(px, py - 12, 9, 0, 6.29); ctx.fill(); // head
  ctx.fillStyle = '#4a2f16'; ctx.beginPath(); ctx.arc(px, py - 15, 9, Math.PI, 0); ctx.fill(); // hair
  ctx.fillStyle = '#223344'; ctx.beginPath(); ctx.arc(px - 3, py - 12, 1.5, 0, 6.29); ctx.arc(px + 3, py - 12, 1.5, 0, 6.29); ctx.fill();
  const held = p.hotbar[p.selected];
  if (held === 'axe' || held === 'spear' || (held === 'torch' && G.torchOn)) {
    const ang = p.swing > 0 ? -1.2 + (0.45 - p.swing) * 4 : -0.5;
    ctx.save(); ctx.translate(px + 10 * p.dir, py); ctx.rotate(ang * p.dir);
    if (held === 'axe') { ctx.fillStyle = '#6b4423'; ctx.fillRect(-2, -14, 4, 22); ctx.fillStyle = '#aab4bb'; ctx.fillRect(-8, -18, 16, 7); }
    else if (held === 'spear') { ctx.fillStyle = '#6b4423'; ctx.fillRect(-2, -22, 4, 34); ctx.fillStyle = '#d7e2ea'; ctx.beginPath(); ctx.moveTo(0, -32); ctx.lineTo(6, -20); ctx.lineTo(-6, -20); ctx.closePath(); ctx.fill(); }
    else { ctx.fillStyle = '#6b4423'; ctx.fillRect(-2, -12, 4, 20); ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.arc(0, -14, 5, 0, 6.29); ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  // swing arc
  if (p.swing > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(px, py - 6, 34, -1.2 + (0.45 - p.swing) * 4, 0.6); ctx.stroke();
  }

  // --- particles & floating texts ---
  for (const pt of G.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.max);
    ctx.fillStyle = pt.color; ctx.fillRect(toX(pt.x) - pt.size / 2, toY(pt.y) - pt.size / 2, pt.size, pt.size);
  }
  ctx.globalAlpha = 1;
  ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
  for (const f of G.floatTexts) {
    ctx.globalAlpha = Math.max(0, f.life / 1.2);
    ctx.fillStyle = f.color; ctx.fillText(f.text, toX(f.x), toY(f.y) - (1.2 - f.life) * 30);
  }
  ctx.globalAlpha = 1;

  // --- weather: rain streaks ---
  if (G.raining) {
    ctx.strokeStyle = 'rgba(180,200,230,0.4)'; ctx.lineWidth = 1.5;
    for (const r of G.rain) {
      ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - 4, r.y + 16); ctx.stroke();
    }
  }

  // --- day/night darkness + fire light ---
  // The darkness lives on its own offscreen canvas: the light holes are
  // punched out of that layer only, never out of the scene beneath it.
  const dark = G.darkness;
  if (dark > 0.02) {
    if (!CH._lightCanvas) {
      CH._lightCanvas = document.createElement('canvas');
      CH._lightCanvas.width = W; CH._lightCanvas.height = H;
    }
    const lc = CH._lightCanvas.getContext('2d');
    lc.clearRect(0, 0, W, H);
    lc.fillStyle = 'rgba(8,12,34,' + (dark * 0.82).toFixed(3) + ')';
    lc.fillRect(0, 0, W, H);
    lc.globalCompositeOperation = 'destination-out';
    const lights = [];
    for (const s of G.structures) if (s.lit) lights.push({ x: toX(s.x), y: toY(s.y), r: CH.STRUCTURES[s.kind].light });
    if (G.torchOn && (p.inv.torch || 0) > 0) lights.push({ x: px, y: py, r: 130 });
    for (const L of lights) {
      const g = lc.createRadialGradient(L.x, L.y, 10, L.x, L.y, L.r);
      g.addColorStop(0, 'rgba(0,0,0,0.95)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g; lc.beginPath(); lc.arc(L.x, L.y, L.r, 0, 6.29); lc.fill();
    }
    lc.globalCompositeOperation = 'source-over';
    ctx.drawImage(CH._lightCanvas, 0, 0);
    // warm tint around fires
    ctx.globalCompositeOperation = 'lighter';
    for (const s of G.structures) if (s.lit) {
      const g = ctx.createRadialGradient(toX(s.x), toY(s.y), 8, toX(s.x), toY(s.y), CH.STRUCTURES[s.kind].light * 0.7);
      g.addColorStop(0, 'rgba(255,150,40,0.20)'); g.addColorStop(1, 'rgba(255,150,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(toX(s.x), toY(s.y), CH.STRUCTURES[s.kind].light * 0.7, 0, 6.29); ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }

  CH.drawHUD(ctx, G);
};

CH.drawHUD = function (ctx, G) {
  const C = CH.CONFIG, W = C.VIEW_W, H = C.VIEW_H, p = G.player;
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  // top-left: vitals panel
  ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(12, 12, 250, 108);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.strokeRect(12, 12, 250, 108);
  function bar(y, label, val, color, icon) {
    ctx.fillStyle = '#e8e2d4'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText(icon + ' ' + label, 22, y + 11);
    ctx.fillStyle = '#1c222b'; ctx.fillRect(86, y, 160, 12);
    ctx.fillStyle = color; ctx.fillRect(86, y, 160 * Math.max(0, val) / 100, 12);
    ctx.fillStyle = '#fff'; ctx.font = '11px sans-serif';
    ctx.fillText(Math.ceil(Math.max(0, val)) + '', 250, y + 11);
  }
  bar(24, 'Health', p.hp, '#e0483e', '❤️');
  bar(44, 'Hunger', p.hunger, '#e8a33d', '🍖');
  bar(64, 'Stamina', p.stamina, '#4fc94f', '⚡');
  bar(84, 'Warmth', p.warmth, '#4fa8e0', '🔥');
  ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('⛺ ' + (CH.DAY_NAMES[G.day - 1] || ('Day ' + G.day)), 22, 112);

  // top-center: clock + weather
  const t = G.timeOfDay;
  const hh = Math.floor(((t * 24 + 6) % 24)), mm = Math.floor((((t * 24 + 6) % 1) * 60));
  const clock = (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
  const icon = G.isNight ? '🌙' : (G.raining ? '🌧️' : '☀️');
  ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(W / 2 - 90, 12, 180, 34);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(icon + '  ' + clock, W / 2, 35);
  ctx.textAlign = 'left';

  // top-right: minimap
  const mw = 150, mh = 150, mx = W - mw - 12, my = 12;
  ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(mx - 4, my - 4, mw + 8, mh + 8);
  const sc = mw / (C.WORLD_W * C.TILE);
  for (let ty = 0; ty < C.WORLD_H; ty += 2) for (let tx = 0; tx < C.WORLD_W; tx += 2) {
    const tt = G.world.at(tx, ty);
    ctx.fillStyle = tt === 0 ? '#1d4e6b' : tt === 1 ? '#d9c184' : tt === 4 ? '#6f6f78' : tt === 3 ? '#2e5d23' : '#5d8a3c';
    ctx.fillRect(mx + tx * C.TILE * sc, my + ty * C.TILE * sc, 2, 2);
  }
  ctx.fillStyle = '#ff7a1a'; for (const s of G.structures) ctx.fillRect(mx + s.x * sc - 2, my + s.y * sc - 2, 4, 4);
  ctx.fillStyle = '#ff4444'; for (const e of G.creatures) if (e.kind === 'wolf' || e.kind === 'alpha') ctx.fillRect(mx + e.x * sc - 1, my + e.y * sc - 1, 3, 3);
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(mx + p.x * sc, my + p.y * sc, 3.5, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#e8e2d4'; ctx.font = '11px sans-serif'; ctx.fillText('MAP — Cinderhollow', mx, my + mh + 18);

  // score line under minimap
  ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(mx - 4, my + mh + 26, mw + 8, 26);
  ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 13px sans-serif';
  ctx.fillText('⭐ ' + G.score + '  🐺 ' + p.kills, mx + 4, my + mh + 44);

  // bottom: hotbar + inventory counts
  const slots = p.hotbar.length, bw = 54, gap = 6, total = slots * (bw + gap);
  const bx = (W - total) / 2, by = H - 78;
  ctx.fillStyle = 'rgba(10,14,20,0.72)'; ctx.fillRect(bx - 10, by - 34, total + 20, 100);
  for (let i = 0; i < slots; i++) {
    const item = p.hotbar[i], n = p.inv[item] || 0;
    const x = bx + i * (bw + gap);
    ctx.fillStyle = i === p.selected ? 'rgba(255,210,122,0.35)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(x, by, bw, bw);
    ctx.strokeStyle = i === p.selected ? '#ffd27a' : 'rgba(255,255,255,0.3)'; ctx.strokeRect(x, by, bw, bw);
    ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(CH.ITEMS[item].icon, x + bw / 2, by + 32);
    ctx.fillStyle = n > 0 ? '#fff' : '#777'; ctx.font = 'bold 12px sans-serif';
    ctx.fillText('x' + n, x + bw / 2, by + 48);
    ctx.fillStyle = '#bbb'; ctx.font = '10px sans-serif';
    ctx.fillText((i + 1) + '', x + 6, by + 12);
  }
  ctx.textAlign = 'left'; ctx.fillStyle = '#e8e2d4'; ctx.font = '12px sans-serif';
  const inv = p.inv;
  ctx.fillText('🎒  🪵' + inv.wood + '  🪨' + inv.stone + '  🌿' + inv.fiber + '  🫐' + inv.berry + '  🥩' + inv.meat + '  ⛏️' + inv.iron + '  🔶' + inv.ember, bx, by - 12);

  // hint line
  ctx.fillStyle = 'rgba(10,14,20,0.6)'; ctx.fillRect(12, H - 30, 560, 20);
  ctx.fillStyle = '#cfd8dc'; ctx.font = '12px sans-serif';
  ctx.fillText('WASD move · Click gather / attack · E eat-use · C craft · B build · F cook · Shift sprint · M mute', 18, H - 16);

  // toasts
  ctx.textAlign = 'center'; ctx.font = 'bold 14px sans-serif';
  G.toasts.forEach((t, i) => {
    ctx.globalAlpha = Math.min(1, t.life);
    ctx.fillStyle = 'rgba(10,14,20,0.8)'; ctx.fillRect(W / 2 - 220, 64 + i * 26, 440, 22);
    ctx.fillStyle = t.color; ctx.fillText(t.text, W / 2, 80 + i * 26);
  });
  ctx.globalAlpha = 1; ctx.textAlign = 'left';

  // day banner
  if (G.bannerT > 0) {
    ctx.globalAlpha = Math.min(1, G.bannerT);
    ctx.fillStyle = 'rgba(10,14,20,0.55)'; ctx.fillRect(0, H / 2 - 52, W, 84);
    ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 34px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(G.bannerText, W / 2, H / 2 - 6);
    ctx.fillStyle = '#e8e2d4'; ctx.font = '16px sans-serif';
    ctx.fillText(G.bannerSub, W / 2, H / 2 + 22);
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }

  // crafting menu
  if (G.craftOpen) {
    ctx.fillStyle = 'rgba(8,10,16,0.88)'; ctx.fillRect(W / 2 - 300, 90, 600, 430);
    ctx.strokeStyle = '#ffd27a'; ctx.strokeRect(W / 2 - 300, 90, 600, 430);
    ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 20px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🔨 CRAFTING — press C to close', W / 2, 122);
    ctx.textAlign = 'left'; ctx.font = '14px sans-serif';
    G.craftRows = [];
    CH.RECIPES.forEach((r, i) => {
      const y = 140 + i * 44, ok = CH.canCraft(G, r);
      const row = { x: W / 2 - 280, y: y - 18, w: 560, h: 38, recipe: r };
      G.craftRows.push(row);
      ctx.fillStyle = ok ? 'rgba(159,224,138,0.16)' : 'rgba(255,255,255,0.05)';
      ctx.fillRect(row.x, row.y, row.w, row.h);
      ctx.fillStyle = ok ? '#9fe08a' : '#888'; ctx.font = 'bold 15px sans-serif';
      ctx.fillText(CH.ITEMS[r.out].icon + ' ' + r.name, row.x + 10, y + 4);
      ctx.fillStyle = '#cfd8dc'; ctx.font = '13px sans-serif';
      const cost = Object.entries(r.cost).map(([k, v]) => CH.ITEMS[k].icon + v).join(' ');
      ctx.fillText(cost, row.x + 210, y + 4);
      ctx.fillStyle = ok ? '#9fe08a' : '#666'; ctx.font = 'bold 13px sans-serif';
      ctx.fillText(ok ? '[ CRAFT ]' : 'locked', row.x + 480, y + 4);
    });
    ctx.fillStyle = '#bbb'; ctx.font = '12px sans-serif';
    ctx.fillText('Your stores: 🪵' + p.inv.wood + ' 🪨' + p.inv.stone + ' 🌿' + p.inv.fiber + ' 🫐' + p.inv.berry + ' 🥩' + p.inv.meat + ' ⛏️' + p.inv.iron + ' 🔶' + p.inv.ember, W / 2 - 280, 500);
  }

  // title / game over overlays
  if (G.state === 'title') {
    ctx.fillStyle = 'rgba(8,10,18,0.78)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff7a1a'; ctx.font = 'bold 64px sans-serif';
    ctx.fillText('CINDERHOLLOW', W / 2, 220);
    ctx.fillStyle = '#ffd27a'; ctx.font = 'bold 24px sans-serif';
    ctx.fillText('Last Light Survival', W / 2, 258);
    ctx.fillStyle = '#e8e2d4'; ctx.font = '17px sans-serif';
    ctx.fillText('Shipwrecked on an ash-covered isle. Gather by day, craft by firelight,', W / 2, 310);
    ctx.fillText('and survive the wolves that hunt when the ember moon rises.', W / 2, 334);
    ctx.fillText('Light the Ember Beacon and live to dawn of Day 5 to be rescued.', W / 2, 358);
    ctx.fillStyle = '#9fe08a'; ctx.font = 'bold 20px sans-serif';
    ctx.fillText('— CLICK or press ENTER to begin —', W / 2, 420);
    ctx.fillStyle = '#bbb'; ctx.font = '14px sans-serif';
    ctx.fillText('WASD move · Click gather & fight · C craft · B build · F cook · E use item', W / 2, 470);
    ctx.textAlign = 'left';
  }
  if (G.state === 'dead' || G.state === 'won') {
    ctx.fillStyle = 'rgba(8,10,18,0.82)'; ctx.fillRect(0, 0, W, H);
    ctx.textAlign = 'center';
    ctx.fillStyle = G.state === 'won' ? '#ffd27a' : '#ff5a4e';
    ctx.font = 'bold 56px sans-serif';
    ctx.fillText(G.state === 'won' ? 'RESCUED AT DAWN' : 'THE ISLE CLAIMS YOU', W / 2, 300);
    ctx.fillStyle = '#e8e2d4'; ctx.font = '18px sans-serif';
    ctx.fillText('Days survived: ' + G.day + '   ·   Score: ' + G.score + '   ·   Wolves slain: ' + p.kills + '   ·   Gathered: ' + p.gathered + '   ·   Crafted: ' + p.crafted, W / 2, 350);
    ctx.fillStyle = '#9fe08a'; ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Press R to play again', W / 2, 400);
    ctx.textAlign = 'left';
  }
  if (G.state === 'paused') {
    ctx.fillStyle = 'rgba(8,10,18,0.6)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 40px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED — press P to resume', W / 2, H / 2);
    ctx.textAlign = 'left';
  }
};
