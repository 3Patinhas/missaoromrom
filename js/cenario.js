/* cenario.js - cenário "falso 3D" do menu (160x144). Depende de sprites.js */
(function () {
'use strict';
const G = window.G, W = 160, H = 144;
G.W = W; G.H = H;
G.YARN0  = { x: 42, y: 106 };
G.TREE   = { x: 136, y: 68 };
G.BUTTONS = [{ id: 'new', label: 'NOVO JOGO', x: 90, y: 90, w: 62, h: 18 }, { id: 'cont', label: 'CONTINUAR', x: 90, y: 114, w: 62, h: 18 }];
G.BUTTON = { x: 90, y: 90, w: 62, h: 42 };      // área ocupada pelas duas placas
G.BOUNDS = { x0: 8, x1: 152, y0: 64, y1: 140 };

G.blocked = function (x, y) {
  const t = G.TREE;
  return x > t.x - 6 && x < t.x + 6 && y > t.y - 3 && y < t.y + 4;
};

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
function mix(a, b, t) { const A = hex(a), B = hex(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; }
const { mk, disc, ell } = G;
const pathCx = y => 80 - 18 * Math.sin(Math.min(1, (y - 44) / 100) * Math.PI * 0.5);
const pathHw = y => 6 + Math.max(0, (y - 44) / 100) * 20;
function onPath(x, y, m) { return Math.abs(x - pathCx(y)) < pathHw(y) + m; }

/* ---------- fundo: céu ---------- */
const back = mk(W, H), b = back.getContext('2d');
(function sky() {
  const C = ['#4fb8f5', '#69c6f8', '#86d3fa', '#a3dfff', '#c0eaff', '#d8f3ff', '#d8f3ff'];
  for (let y = 0; y < 48; y++) {
    const band = Math.min(5, (y / 6) | 0), r = y % 6;
    b.fillStyle = C[band]; b.fillRect(0, y, W, 1);
    if (r >= 4 && band < 5) { b.fillStyle = C[band + 1]; for (let x = (y % 2); x < W; x += 2) b.fillRect(x, y, 1, 1); }
  }
  disc(b, 12, 10, 7, '#fff7b8'); disc(b, 12, 10, 5, '#ffe066');
  b.fillStyle = '#fff7b8';
  [[12,0],[12,20],[1,10],[23,10],[4,2],[20,2],[4,18],[20,18]].forEach(([x, y]) => b.fillRect(x, y, 1, 2));
})();

/* ---------- frente: colinas, árvores, grama, caminho, lagoa, cerca ---------- */
const front = mk(W, H), f = front.getContext('2d');
(function build() {
  const r = rng(11);
  // colinas
  for (let x = 0; x < W; x++) {
    const t1 = 24 + Math.round(3 * Math.sin(x / 14) + 2 * Math.sin(x / 5.3 + 1));
    f.fillStyle = '#9bd6a0'; f.fillRect(x, t1, 1, 30);
    const t2 = 29 + Math.round(2.5 * Math.sin(x / 9 + 2) + 1.5 * Math.sin(x / 3.1));
    f.fillStyle = '#7ac488'; f.fillRect(x, t2, 1, 20);
  }
  // fileira de árvores ao fundo
  f.fillStyle = '#2d7a3b'; f.fillRect(0, 36, W, 10);
  for (let cx = -4; cx < W + 8; cx += 10) {
    const jy = Math.round(r() * 3);
    ell(f, cx, 34 + jy, 8, 7, '#2d7a3b'); ell(f, cx - 2, 32 + jy, 4, 3, '#3f9a4c'); ell(f, cx - 3, 31 + jy, 2, 1, '#5bb55f');
  }
  // grama em perspectiva (listras mais altas perto da câmera)
  let y = 44, idx = 0;
  while (y < H) {
    const t = (y - 44) / 100, h = 3 + Math.floor(t * 5);
    f.fillStyle = mix(idx % 2 ? '#4f9e45' : '#58a84c', idx % 2 ? '#7fd05d' : '#8ad965', t);
    f.fillRect(0, y, W, h); y += h; idx++;
  }
  for (let i = 0; i < 320; i++) {
    const x = (r() * W) | 0, yy = 46 + ((r() * 98) | 0), t = (yy - 44) / 100, s = 1 + (t * 2 | 0);
    f.fillStyle = mix('#3f8a3a', '#5db84a', t); f.fillRect(x, yy, 1, s + 1); f.fillRect(x + 2, yy + 1, 1, s);
    f.fillStyle = mix('#6fbf5a', '#a6ec7e', t); f.fillRect(x + 1, yy, 1, s);
  }
  // caminho de terra
  for (let yy = 44; yy < H; yy++) {
    const cx = Math.round(pathCx(yy)), hw = Math.round(pathHw(yy));
    f.fillStyle = '#d8bb82'; f.fillRect(cx - hw, yy, hw * 2, 1);
    f.fillStyle = '#b99a62'; f.fillRect(cx - hw, yy, 1, 1); f.fillRect(cx + hw - 1, yy, 1, 1);
    f.fillStyle = '#ecd6a4'; f.fillRect(cx - hw + 1, yy, 1, 1);
    if (r() < 0.25) { f.fillStyle = '#c2a56f'; f.fillRect(cx - hw + 2 + ((r() * (hw * 2 - 4)) | 0), yy, 1, 1); }
    if (r() < 0.35) { f.fillStyle = r() < 0.5 ? '#4f9e45' : '#6fbf5a'; f.fillRect(cx - hw - 1, yy, 1, 1); f.fillRect(cx + hw, yy, 1, 1); }
  }
  for (let i = 0; i < 26; i++) {
    const yy = 50 + ((r() * 88) | 0), cx = pathCx(yy), hw = pathHw(yy), w = 3 + ((r() * 3) | 0);
    const xx = Math.round(cx - hw + 3 + r() * (hw * 2 - 8));
    f.fillStyle = '#b8a57d'; f.fillRect(xx, yy + 1, w, 1);
    f.fillStyle = '#ebe0bf'; f.fillRect(xx, yy, w, 1);
  }
  // sombra da árvore
  f.fillStyle = 'rgba(20,50,20,0.22)'; ell(f, G.TREE.x + 6, G.TREE.y + 3, 20, 5, 'rgba(20,50,20,0.22)');
  // cerca de madeira com portão
  const gx0 = 68, gx1 = 92, inGate = x => x >= gx0 - 3 && x <= gx1 + 4;
  for (let x = 0; x < W; x++) {
    if (inGate(x)) continue;
    f.fillStyle = '#d9b27a'; f.fillRect(x, 41, 1, 2); f.fillRect(x, 46, 1, 2);
    f.fillStyle = '#a9824c'; f.fillRect(x, 43, 1, 1); f.fillRect(x, 48, 1, 1);
    f.fillStyle = 'rgba(30,70,30,0.35)'; f.fillRect(x, 51, 1, 2);
  }
  for (let x = 2; x < W; x += 11) {
    if (inGate(x) || inGate(x + 3)) continue;
    f.fillStyle = '#c99a5e'; f.fillRect(x, 38, 3, 13);
    f.fillStyle = '#e3c08a'; f.fillRect(x, 38, 1, 13); f.fillRect(x + 1, 37, 1, 1);
    f.fillStyle = '#9a6f3a'; f.fillRect(x + 2, 38, 1, 13);
  }
  [gx0 - 3, gx1 + 1].forEach(x => {
    f.fillStyle = '#a8743f'; f.fillRect(x, 34, 4, 17);
    f.fillStyle = '#c99a5e'; f.fillRect(x - 1, 33, 6, 2); f.fillStyle = '#e3c08a'; f.fillRect(x, 34, 1, 17);
    f.fillStyle = '#7a4f26'; f.fillRect(x + 3, 35, 1, 16);
  });
  // arbustos floridos junto à cerca
  G.drawBush = (c, bx, by, br) => {
    ell(c, bx, by + 2, br + 2, 3, 'rgba(20,50,20,0.25)');
    ell(c, bx, by - 2, br, br - 2, '#2f8a3c'); ell(c, bx - br / 2, by - 4, br / 2, br / 2 - 1, '#46ab50'); ell(c, bx + br / 2, by - 1, br / 2, br / 2, '#278034');
    ['#ff7aa8', '#fff', '#ffd84a'].forEach((col, i) => { c.fillStyle = col; c.fillRect(bx - br + 2 + i * (br - 1), by - 4 + (i % 2) * 3, 2, 2); });
  };
  G.BUSH = { x: 118, y: 58, br: 7 };                    // arbusto do canto superior direito (interativo: sai um rato)
  [[14, 60, 9], [118, 58, 7], [58, 57, 6]].forEach(([bx, by, br]) => G.drawBush(f, bx, by, br));
  // flores, cogumelos, pedras
  const colors = ['#ff6b8b', '#ffd84a', '#ffffff', '#b78cff', '#ff9a3c'];
  for (let i = 0, n = 0; i < 400 && n < 40; i++) {
    const x = 4 + ((r() * (W - 8)) | 0), yy = 62 + ((r() * 78) | 0);
    if (onPath(x, yy, 4) || Math.abs(x - G.TREE.x) < 12 && yy < G.TREE.y + 6) continue;
    if (x > G.BUTTON.x - 4 && yy > G.BUTTON.y - 3) continue;
    n++;
    const c = colors[n % 5];
    if (yy < 92) { f.fillStyle = c; f.fillRect(x, yy, 2, 1); f.fillRect(x, yy - 1, 1, 1); f.fillStyle = '#ffd84a'; f.fillRect(x + 1, yy - 1, 1, 1); }
    else {
      f.fillStyle = '#3f9a3a'; f.fillRect(x + 1, yy + 1, 1, 3);
      f.fillStyle = c; f.fillRect(x + 1, yy - 1, 1, 3); f.fillRect(x, yy, 3, 1);
      f.fillStyle = '#ffd84a'; f.fillRect(x + 1, yy, 1, 1);
    }
  }
  [[78, 78], [12, 82], [128, 96], [70, 134]].forEach(([mx, my]) => {
    if (onPath(mx, my, 0)) return;
    f.fillStyle = '#f2e6c8'; f.fillRect(mx, my, 2, 3); f.fillStyle = '#e04848'; f.fillRect(mx - 1, my - 1, 4, 2); f.fillStyle = '#fff'; f.fillRect(mx, my - 1, 1, 1);
  });
  [[116, 86, 4], [6, 124, 3]].forEach(([sx, sy, sw]) => {
    f.fillStyle = 'rgba(20,50,20,0.25)'; f.fillRect(sx, sy + 2, sw + 2, 1);
    f.fillStyle = '#9aa0a8'; f.fillRect(sx, sy, sw + 1, 2); f.fillStyle = '#c9ced4'; f.fillRect(sx, sy - 1, sw, 1);
  });
})();

/* ---------- árvore grande (sprite com profundidade) ---------- */
const treeC = mk(44, 64), tg = treeC.getContext('2d');
(function () {
  const r = rng(5);
  tg.fillStyle = '#8a5a2b'; tg.fillRect(18, 38, 8, 26);
  tg.fillStyle = '#6b4220'; tg.fillRect(23, 38, 3, 26); tg.fillStyle = '#a97239'; tg.fillRect(18, 38, 1, 26);
  tg.fillStyle = '#8a5a2b'; tg.fillRect(15, 60, 14, 4); tg.fillStyle = '#6b4220'; tg.fillRect(26, 60, 3, 4);
  [[22, 27, 17], [11, 33, 11], [33, 33, 11], [22, 20, 12]].forEach(([x, y, rr]) => disc(tg, x, y + 2, rr, '#25702f'));
  [[22, 27, 17], [11, 33, 11], [33, 33, 11], [22, 20, 12]].forEach(([x, y, rr]) => disc(tg, x, y, rr, '#2f8f3c'));
  disc(tg, 17, 17, 10, '#46b04e'); disc(tg, 14, 12, 6, '#63c85e');
  const d = tg.getImageData(0, 0, 44, 64).data;
  for (let i = 0; i < 90; i++) {
    const x = (r() * 44) | 0, y = (r() * 56) | 0;
    if (d[(y * 44 + x) * 4 + 3] === 0) continue;
    tg.fillStyle = r() < 0.5 ? '#63c85e' : '#25702f'; tg.fillRect(x, y, 2, 1);
  }
  tg.fillStyle = '#e04848'; [[12, 26], [28, 22], [32, 36], [18, 38], [24, 30]].forEach(([x, y]) => tg.fillRect(x, y, 2, 2));
  tg.fillStyle = '#ffb3b3'; [[12, 26], [28, 22], [32, 36], [18, 38], [24, 30]].forEach(([x, y]) => tg.fillRect(x, y, 1, 1));
})();

/* ---------- novelo de lã (8 frames de rolagem) ---------- */
const yarnFrames = [];
(function () {
  for (let k = 0; k < 8; k++) {
    const c = mk(16, 16), y = c.getContext('2d'), an = k * Math.PI / 8, ca = Math.cos(an), sa = Math.sin(an);
    for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) {
      const d2 = dx * dx + dy * dy;
      if (d2 > 42) continue;
      if (d2 >= 34) { y.fillStyle = '#8a2a52'; y.fillRect(8 + dx, 8 + dy, 1, 1); continue; }
      const u = dx * ca + dy * sa, v = (((u + 20) % 4) + 4) % 4, light = (dx + dy) < -3;
      y.fillStyle = v < 1.6 ? (light ? '#ffb3cf' : '#ff7aa8') : (light ? '#ff8db6' : '#e0568a');
      y.fillRect(8 + dx, 8 + dy, 1, 1);
    }
    y.fillStyle = '#ffe3ee'; y.fillRect(5, 4, 2, 1);
    yarnFrames.push(c);
  }
})();
G.drawYarn = (ctx, yn) => {                            // yn = {x, y, rot}
  const x = Math.round(yn.x), y = Math.round(yn.y);
  ctx.fillStyle = 'rgba(15,40,15,0.30)'; ctx.fillRect(x - 5, y - 1, 11, 1); ctx.fillRect(x - 4, y, 9, 1);
  ctx.drawImage(yarnFrames[((Math.floor(yn.rot) % 8) + 8) % 8], x - 8, y - 14);
};

/* ---------- marcas de garra no tronco ---------- */
G.marks = [];
G.addMark = () => {
  if (G.marks.length >= 5) G.marks.shift();
  G.marks.push({ dx: (Math.random() * 2) | 0, dy: ((Math.random() * 5) | 0) - 2 });
};
G.drawTree = (ctx, ox) => {
  ox = ox || 0;
  ctx.drawImage(treeC, G.TREE.x - 22 + ox, G.TREE.y - 63);
  G.marks.forEach(m => {
    for (let i = 0; i < 3; i++) {
      const x = G.TREE.x - 3 + m.dx + i * 2 + ox, y = G.TREE.y - 14 + m.dy + i;
      ctx.fillStyle = '#3d2410'; ctx.fillRect(x, y, 1, 4);
      ctx.fillStyle = '#d9a76a'; ctx.fillRect(x + 1, y + 1, 1, 3);
    }
  });
};

/* ---------- camadas e efeitos animados ---------- */
G.drawBack = ctx => ctx.drawImage(back, 0, 0);
G.drawFront = ctx => ctx.drawImage(front, 0, 0);

const clouds = [{ x: 8, y: 6, s: 1 }, { x: 70, y: 14, s: 0.8 }, { x: 112, y: 3, s: 1.1 }];
G.drawClouds = (ctx, t) => clouds.forEach(c => {
  const x = ((c.x + t * 0.06 * c.s) % (W + 40)) - 20, y = c.y, s = c.s;
  ell(ctx, Math.round(x), Math.round(y + 3 * s), Math.round(11 * s), Math.round(3 * s), '#dbeeff');
  ell(ctx, Math.round(x), Math.round(y + 2 * s), Math.round(11 * s), Math.round(3 * s), '#ffffff');
  ell(ctx, Math.round(x - 4 * s), Math.round(y), Math.round(5 * s), Math.round(3 * s), '#ffffff');
  ell(ctx, Math.round(x + 4 * s), Math.round(y - 1), Math.round(6 * s), Math.round(4 * s), '#ffffff');
});

G.drawButterflies = (ctx, t) => [
  { cx: 50, cy: 74, a: 26, b: 8, sp: 0.016, c: '#ffd84a' },
  { cx: 108, cy: 92, a: 30, b: 10, sp: 0.012, c: '#ff8fb3' }
].forEach((b, i) => {
  const x = Math.round(b.cx + Math.sin(t * b.sp + i * 2) * b.a), y = Math.round(b.cy + Math.sin(t * b.sp * 2.3 + i) * b.b);
  const up = ((t >> 3) + i) % 2;
  ctx.fillStyle = b.c; ctx.fillRect(x - 1, y - (up ? 1 : 0), 1, up ? 2 : 1); ctx.fillRect(x + 1, y - (up ? 1 : 0), 1, up ? 2 : 1);
  ctx.fillStyle = '#3b2314'; ctx.fillRect(x, y, 1, 1);
});

G.drawLeaves = (ctx, t) => [0, 1, 2, 3].forEach(i => {
  const p = ((t * 0.18 + i * 17) % 60) / 60;
  const x = Math.round(G.TREE.x - 14 + i * 7 + Math.sin(p * 9 + i) * 4), y = Math.round(G.TREE.y - 36 + p * 40);
  ctx.fillStyle = i % 2 ? '#63c85e' : '#46b04e'; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x + 1, y + 1, 1, 1);
});
})();
