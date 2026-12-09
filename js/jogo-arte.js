/* jogo-arte.js - arte da cozinha (camadas estáticas) e sprites dinâmicos. Depende de sprites.js e fase1.js */
(function () {
'use strict';
const G = window.G, F = G.FASE1, { mk, ell } = G, FY = F.FY, CT = F.CT;
const rr = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const A = (G.Arte = {});

/* ---------- parede (rola na metade da velocidade = profundidade) ---------- */
const WW = 160 + Math.ceil((F.W - 160) * 0.5);
A.WW = WW;
A.wall = mk(WW, 144);
(function () {
  const w = A.wall.getContext('2d');
  rr(w, 0, 0, WW, 144, '#f2e3b0');
  for (let x = 0; x < WW; x += 12) rr(w, x, 0, 1, 128, '#ead99f');
  for (let y = 8; y < 70; y += 16) for (let x = ((y / 16) % 2) * 6; x < WW; x += 12) rr(w, x, y, 2, 2, '#e3cf8c');
  for (let y = 72; y < 120; y += 8) for (let x = 0; x < WW; x += 8) {            // azulejos
    rr(w, x, y, 8, 8, '#e8f4f8'); rr(w, x, y, 8, 1, '#c5dde6'); rr(w, x, y, 1, 8, '#c5dde6'); rr(w, x + 1, y + 1, 2, 1, '#fff');
  }
  rr(w, 0, 70, WW, 2, '#9ab6c2');
  [60, 205, 350, 500, 640].forEach((x, i) => {                                   // janelas
    rr(w, x - 2, 10, 40, 52, '#f4f1ea'); rr(w, x, 12, 36, 48, '#8fd3ff'); rr(w, x, 12, 36, 20, '#6cc2fa');
    ell(w, x + 10, 24 + (i % 2) * 6, 7, 3, '#fff'); ell(w, x + 24, 30, 6, 2, '#fff');
    rr(w, x + 17, 12, 2, 48, '#f4f1ea'); rr(w, x, 35, 36, 2, '#f4f1ea'); rr(w, x - 4, 60, 44, 3, '#d8d2c4');
    rr(w, x - 2, 10, 40, 1, '#fff'); rr(w, x + 2, 14, 3, 14, 'rgba(255,255,255,0.35)');
  });
  w.fillStyle = '#3b2314'; ell(w, 300, 30, 10, 10, '#3b2314'); ell(w, 300, 30, 8, 8, '#fff8e6');   // relógio
  rr(w, 300, 24, 1, 7, '#3b2314'); rr(w, 300, 30, 5, 1, '#3b2314');
  rr(w, 0, 120, WW, 8, '#a56b3a'); rr(w, 0, 120, WW, 1, '#c98a4a'); rr(w, 0, 127, WW, 1, '#6b4220');   // rodapé
})();

/* ---------- mundo (rola junto com a câmera) ---------- */
A.world = mk(F.W, 144);
(function () {
  const c = A.world.getContext('2d');
  // chão de ladrilhos
  rr(c, 0, FY, F.W, 16, '#d9dde2'); rr(c, 0, FY, F.W, 1, '#fff'); rr(c, 0, 136, F.W, 1, '#b8bec6');
  for (let x = 0; x < F.W; x += 16) { rr(c, x, FY, 1, 16, '#b8bec6'); if ((x / 16) % 2) rr(c, x + 1, FY + 1, 15, 7, '#e6eaee'); else rr(c, x + 1, 137, 15, 7, '#e6eaee'); }

  // armários de cima
  [[44, 48], [100, 44], [170, 50], [236, 40], [300, 56], [368, 40], [430, 60], [500, 52], [872, 44], [930, 56], [1000, 44], [1060, 50], [1130, 40]].forEach(([x, w]) => {
    rr(c, x, 6, w, 34, '#8a5a2b'); rr(c, x + 1, 7, w - 2, 32, '#c98a4a'); rr(c, x + 1, 7, w - 2, 2, '#e0a864'); rr(c, x + 1, 37, w - 2, 2, '#a56b3a');
    const n = w >= 44 ? 2 : 1, dw = (w - 2) / n;
    for (let i = 0; i < n; i++) { rr(c, x + 1 + i * dw, 7, 1, 32, '#8a5a2b'); rr(c, x + 1 + i * dw + (dw - 5), 22, 2, 6, '#ffd98a'); }
    rr(c, x + 2, 40, w - 4, 2, 'rgba(60,40,20,0.25)');
  });
  // geladeira
  rr(c, 4, 40, 30, 88, '#b9c4cc'); rr(c, 4, 40, 27, 88, '#dde5ea'); rr(c, 4, 40, 27, 2, '#fff'); rr(c, 4, 74, 30, 2, '#9aa5ae');
  rr(c, 26, 50, 2, 14, '#6b7480'); rr(c, 26, 82, 2, 20, '#6b7480');
  rr(c, 9, 48, 6, 6, '#ff6b8b'); rr(c, 17, 54, 5, 5, '#ffd84a'); rr(c, 10, 84, 7, 5, '#6cc2fa');

  // bancada da pia + fogão
  rr(c, 448, CT, 380, FY - CT, '#8a5a2b');
  for (let x = 450; x < 622; x += 42) { rr(c, x, CT + 6, 40, 26, '#c98a4a'); rr(c, x, CT + 6, 40, 2, '#e0a864'); rr(c, x + 17, CT + 12, 6, 2, '#ffd98a'); }
  rr(c, 624, CT + 4, 204, FY - CT - 4, '#aab4bd'); rr(c, 624, CT + 4, 204, 1, '#fff');
  rr(c, 636, CT + 14, 176, 18, '#222a33'); rr(c, 640, CT + 16, 168, 2, '#3a4552'); rr(c, 660, CT + 10, 128, 2, '#6b7480');
  [660, 700, 740, 780].forEach(x => { rr(c, x, CT + 6, 5, 3, '#222a33'); });
  rr(c, 448, FY - 4, 380, 4, '#6b4220');
  rr(c, 448, CT, 380, 5, '#ecebe6'); rr(c, 448, CT, 380, 1, '#fff'); rr(c, 448, CT + 5, 380, 1, '#b8b6ad');
  // pia: água, borda de metal e pratos
  rr(c, 468, CT, 124, 5, '#5db3e8'); rr(c, 468, CT, 124, 1, '#9fd8f7'); rr(c, 466, CT - 3, 3, 8, '#9aa5ae'); rr(c, 590, CT - 3, 3, 8, '#9aa5ae');
  [[484, 9], [512, 18], [540, 27], [568, 12]].forEach(([x, h]) => {
    for (let y = CT - 3; y >= CT - h; y -= 3) { const o = ((CT - y) / 3 | 0) % 2; rr(c, x, y, 14, 3, o ? '#9ec9ee' : '#f4f7fa'); rr(c, x, y, 14, 1, '#fff'); rr(c, x, y + 2, 14, 1, 'rgba(60,90,120,0.35)'); }
  });
  // torneira
  rr(c, 592, CT - 34, 4, 34, '#b8c2cc'); rr(c, 592, CT - 34, 1, 34, '#fff'); rr(c, 580, CT - 36, 16, 4, '#b8c2cc'); rr(c, 580, CT - 36, 4, 12, '#b8c2cc');
  rr(c, 582, CT - 24, 2, 3, '#6b7480'); rr(c, 590, CT - 40, 8, 3, '#d4665a');
  // esponja (trampolim)
  rr(c, 606, CT - 6, 12, 6, '#ffd84a'); rr(c, 606, CT - 6, 12, 2, '#6fc45a'); rr(c, 608, CT - 3, 2, 1, '#d9a81f'); rr(c, 613, CT - 2, 2, 1, '#d9a81f');
  // fogão: bocas e coifa
  F.flames.forEach(f => { rr(c, f.x - 9, CT - 2, 18, 2, '#22262c'); rr(c, f.x - 6, CT - 3, 12, 1, '#555b66'); rr(c, f.x - 9, CT - 5, 2, 3, '#555b66'); rr(c, f.x + 7, CT - 5, 2, 3, '#555b66'); });
  rr(c, 710, 0, 36, 12, '#9aa5ae'); rr(c, 636, 12, 176, 7, '#b8c2cc'); rr(c, 646, 19, 156, 9, '#9aa5ae'); rr(c, 660, 28, 128, 6, '#8a95a0'); rr(c, 636, 12, 176, 1, '#fff');

  // banquinho
  rr(c, 424, FY - 16, 18, 3, '#b5763a'); rr(c, 424, FY - 16, 18, 1, '#d9984f'); rr(c, 426, FY - 13, 2, 13, '#8a5a2b'); rr(c, 438, FY - 13, 2, 13, '#8a5a2b');
  // cadeiras
  [[150, 106], [236, 106], [1068, 106], [1136, 106]].forEach(([x, y]) => {
    rr(c, x, y - 22, 3, 22, '#8a5a2b'); rr(c, x + 3, y - 18, 3, 3, '#8a5a2b'); rr(c, x + 3, y - 10, 3, 3, '#8a5a2b');
    rr(c, x, y, 20, 3, '#b5763a'); rr(c, x, y, 20, 1, '#d9984f'); rr(c, x + 1, y + 3, 2, FY - y - 3, '#8a5a2b'); rr(c, x + 17, y + 3, 2, FY - y - 3, '#8a5a2b');
  });
  // prateleiras
  F.oneway.filter(o => o.k === 'shelf').forEach(o => {
    rr(c, o.x, o.y, o.w, 3, '#c98a4a'); rr(c, o.x, o.y, o.w, 1, '#e0a864'); rr(c, o.x + 3, o.y + 3, 2, 6, '#8a5a2b'); rr(c, o.x + o.w - 5, o.y + 3, 2, 6, '#8a5a2b');
    rr(c, o.x, o.y + 3, o.w, 1, 'rgba(60,40,20,0.3)');
  });
  // caixas de papelão
  F.solids.filter(s => s.k === 'box').forEach(s => {
    rr(c, s.x, s.y, s.w, s.h, '#8a5a2b'); rr(c, s.x + 1, s.y + 1, s.w - 2, s.h - 2, '#c9954c'); rr(c, s.x + s.w / 2 - 1, s.y + 1, 2, s.h - 2, '#e8c58a');
    rr(c, s.x + 1, s.y + 1, s.w - 2, 1, '#e0b070'); if (s.h > 20) rr(c, s.x + 1, s.y + s.h / 2, s.w - 2, 1, '#8a5a2b');
    rr(c, s.x + 3, s.y + s.h - 5, 4, 1, '#6b4220');
  });
  // mesa de toalha xadrez + prato
  const T = F.oneway.find(o => o.k === 'table');
  rr(c, T.x + 8, CT + 17, 4, FY - CT - 17, '#8a5a2b'); rr(c, T.x + T.w - 14, CT + 17, 4, FY - CT - 17, '#8a5a2b');
  rr(c, T.x, CT, T.w, 3, '#d94f4f'); rr(c, T.x, CT, T.w, 1, '#f08080');
  for (let y = CT + 3; y < CT + 15; y += 4) for (let x = T.x; x < T.x + T.w; x += 4) rr(c, x, y, 4, 4, (((x - T.x) / 4 + (y - CT - 3) / 4) | 0) % 2 ? '#d94f4f' : '#fff3f0');
  rr(c, T.x, CT + 15, T.w, 2, '#a83a3a');
})();

/* ---------- sprites dinâmicos ---------- */
const robotF = [0, 1].map(k => {
  const c = mk(24, 10), g = c.getContext('2d');
  ell(g, 12, 7, 11, 2, '#23262e'); ell(g, 12, 4, 10, 3, '#4b5262'); rr(g, 5, 2, 7, 1, '#7d869a');
  ell(g, 12, 3, 2, 1, k ? '#9be37a' : '#4c8a3a'); rr(g, 20, 4, 3, 2, '#ff5a4a'); rr(g, 21, 4, 1, 1, '#ffd0c8');
  rr(g, 4, 9, 4, 1, '#111'); rr(g, 16, 9, 4, 1, '#111'); rr(g, 20 + k, 8, 3, 1, '#ffb02e'); rr(g, 22 - k, 9, 2, 1, '#ffb02e');
  return c;
});
A.drawRobot = (ctx, x, y, dir, t) => {
  const img = robotF[(t >> 3) & 1];
  if (dir < 0) { ctx.save(); ctx.translate(Math.round(x), 0); ctx.scale(-1, 1); ctx.drawImage(img, -12, Math.round(y) - 10); ctx.restore(); }
  else ctx.drawImage(img, Math.round(x) - 12, Math.round(y) - 10);
};
A.drawTreat = (ctx, x, y, t) => {                       // peixinho dourado
  const bx = Math.round(x), by = Math.round(y + Math.sin(t / 14 + x) * 1.5);
  ctx.fillStyle = '#7a4a10'; ctx.fillRect(bx - 8, by - 3, 1, 7); ctx.fillRect(bx - 7, by - 2, 1, 5); ctx.fillRect(bx - 6, by - 1, 1, 3);   // cauda
  ctx.fillStyle = '#ffa51e'; ctx.fillRect(bx - 7, by - 1, 1, 3); ctx.fillRect(bx - 6, by, 1, 1);
  ell(ctx, bx + 1, by, 5, 3, '#7a4a10'); ell(ctx, bx + 1, by, 4, 2, '#ffc83a');
  ctx.fillStyle = '#fff0a8'; ctx.fillRect(bx - 1, by + 1, 4, 1); ctx.fillStyle = '#ffa51e'; ctx.fillRect(bx, by - 3, 3, 1);
  ctx.fillStyle = '#fff'; ctx.fillRect(bx + 3, by - 1, 2, 2); ctx.fillStyle = '#3b2314'; ctx.fillRect(bx + 4, by - 1, 1, 1);
};
const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
A.drawHeart = (ctx, x, y, full) => HEART.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '1') {
  ctx.fillStyle = full ? (j < 2 && i < 3 ? '#ff8a80' : '#e8453c') : '#2a1a2a'; ctx.fillRect(x + i, y + j, 1, 1); } });
A.drawPlatter = (ctx, x, y, hasHam) => {                 // bandeja de frios: presunto, queijo e azeitonas
  x = Math.round(x); y = Math.round(y);
  ell(ctx, x, y - 2, 12, 3, '#6f7886'); ell(ctx, x, y - 3, 11, 2, '#c9d2dc'); ell(ctx, x, y - 3, 9, 1, '#e9eef3');
  if (hasHam) [[-8, -5], [-5, -6], [-2, -5]].forEach(([dx, dy]) => { ell(ctx, x + dx, y + dy, 3, 2, '#c8656c'); ell(ctx, x + dx, y + dy, 2, 1, '#f0a3a8'); });
  ctx.fillStyle = '#b9871c'; ctx.fillRect(x + 3, y - 6, 6, 4); ctx.fillRect(x + 4, y - 7, 4, 1);
  ctx.fillStyle = '#ffd23f'; ctx.fillRect(x + 4, y - 6, 4, 3); ctx.fillRect(x + 5, y - 7, 2, 1);
  ctx.fillStyle = '#d9a520'; ctx.fillRect(x + 5, y - 5, 1, 1); ctx.fillRect(x + 7, y - 4, 1, 1);
  ctx.fillStyle = '#4a6b2a'; ctx.fillRect(x + 9, y - 5, 2, 2); ctx.fillStyle = '#d94f4f'; ctx.fillRect(x + 10, y - 5, 1, 1);
};
A.drawTag = (ctx, x, y, text, sway) => {                  // etiqueta de papel pendurada por um barbante
  const w = G.textWidth(text) + 6, bx = Math.round(x - w / 2 + sway), by = Math.round(y);
  ctx.fillStyle = '#8a6a44'; ctx.fillRect(Math.round(x), by + 11, 1, 10);
  ctx.fillStyle = '#6b3f1c'; ctx.fillRect(bx - 1, by - 1, w + 2, 12); ctx.fillStyle = '#f7efd8'; ctx.fillRect(bx, by, w, 10);
  ctx.fillStyle = '#e4d6b0'; ctx.fillRect(bx, by + 9, w, 1); ctx.fillStyle = '#6b3f1c'; ctx.fillRect(bx + w - 3, by + 1, 2, 2);
  G.drawText(ctx, text, bx + 3, by + 3, '#6b3f1c');
};
A.drawGlass = (ctx, x, y, state, t) => {                  // copo: em pé, balançando ou caindo de lado
  x = Math.round(x); y = Math.round(y);
  if (state === 'fall') {
    ctx.fillStyle = '#7fb4cc'; ctx.fillRect(x - 3, y - 5, 6, 5); ctx.fillStyle = '#d6f1fb'; ctx.fillRect(x - 2, y - 4, 4, 3); ctx.fillStyle = '#fff'; ctx.fillRect(x - 2, y - 4, 1, 1);
    return;
  }
  const ox = state === 'wobble' ? (((t >> 1) & 1) ? 1 : -1) : 0;
  ctx.fillStyle = '#7fb4cc'; ctx.fillRect(x - 2 + ox, y - 6, 5, 6); ctx.fillStyle = '#d6f1fb'; ctx.fillRect(x - 1 + ox, y - 5, 3, 4);
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 1 + ox, y - 5, 1, 3); ctx.fillStyle = '#a9dcf0'; ctx.fillRect(x - 1 + ox, y - 2, 3, 1);
};
A.drawFlame = (ctx, x, y, st, h, t) => {
  if (st === 'idle') { ctx.fillStyle = '#6fb8ff'; ctx.fillRect(x - 1, y - 3, 3, 3); ctx.fillStyle = '#d6ecff'; ctx.fillRect(x, y - 2, 1, 1); return; }
  if (st === 'warn') {
    const hh = 5 + ((t >> 2) & 3) + (((t % 200) - 90) / 6 | 0);
    ctx.fillStyle = '#4a90e2'; ctx.fillRect(x - 2, y - hh, 5, hh); ctx.fillStyle = '#9fd0ff'; ctx.fillRect(x - 1, y - hh + 2, 3, hh - 2); ctx.fillStyle = '#fff'; ctx.fillRect(x, y - 3, 1, 2); return;
  }
  for (let i = 0; i < h; i++) {
    const f = (((t >> 2) + i) % 3 === 0) ? 1 : 0, hw = Math.max(1, Math.round(5 * (1 - i / h)) + f - (i > h - 4 ? 1 : 0)), yy = y - i - 1;
    ctx.fillStyle = '#e8442e'; ctx.fillRect(x - hw, yy, hw * 2 + 1, 1);
    if (hw > 1) { ctx.fillStyle = '#ff9a2e'; ctx.fillRect(x - hw + 1, yy, hw * 2 - 1, 1); }
    if (hw > 2 && i < h - 4) { ctx.fillStyle = '#ffe066'; ctx.fillRect(x - hw + 2, yy, hw * 2 - 3, 1); }
  }
};
A.drawCrate = (ctx, x, y, ox, open) => {                 // caixa onde a Tina está presa (ox: balanço de -1 a 1)
  const bx = Math.round(x) - 8 + ox;
  ctx.fillStyle = '#6b4220'; ctx.fillRect(bx - 1, y - 15, 18, 15); ctx.fillStyle = '#c9954c'; ctx.fillRect(bx, y - 14, 16, 14);
  ctx.fillStyle = '#e8c58a'; ctx.fillRect(bx + 7, y - 14, 2, 14); ctx.fillStyle = '#6b4220'; [3, 6, 9].forEach(i => ctx.fillRect(bx + 2 + (i > 6 ? 8 : 0), y - 9 + (i % 3), 3, 1));
  if (open) {                                           // abas abertas
    ctx.fillStyle = '#6b4220'; ctx.fillRect(bx - 6, y - 21, 7, 2); ctx.fillRect(bx + 15, y - 21, 7, 2); ctx.fillRect(bx - 1, y - 16, 1, 2); ctx.fillRect(bx + 16, y - 16, 1, 2);
    ctx.fillStyle = '#c9954c'; ctx.fillRect(bx - 5, y - 20, 6, 1); ctx.fillRect(bx + 15, y - 20, 6, 1);
  } else { const lid = ox > 0 ? 1 : 0; ctx.fillStyle = '#6b4220'; ctx.fillRect(bx - 1, y - 16 - lid, 18, 2); ctx.fillStyle = '#e0b070'; ctx.fillRect(bx, y - 15 - lid, 16, 1); }
};
})();
