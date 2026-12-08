/* sprites.js - gatinhas em pixel art + fonte pixel. Compartilhado entre menu e jogo. */
(function () {
'use strict';
const G = (window.G = window.G || {});

/* ---------- desenho base (16x16, gatinha olhando para a direita) ---------- */
// k contorno · o pelo · d listra/mancha escura · w mancha branca · l barriga · e olho · p nariz
const HEAD = [
  'kk....kk',
  'kokkkkok',
  'kooooook',
  'koeooeok',
  'kooppook',
  '.kkkkkk.'
];
const BODY = [
  '..kkkkkkkk..',
  '.kooooooook.',
  'kooooooooook',
  'kooooooooook',
  'kooollllook.',
  '.kkkkkkkkk..'
];
const LEGS  = { stand: [1, 4, 7, 10], w1: [0, 3, 8, 11], w2: [2, 5, 7, 9] };
const TAILS = {
  A: [[0,5,'o'],[0,4,'o'],[0,3,'o'],[1,2,'d']],
  B: [[0,5,'o'],[0,4,'o'],[0,3,'o'],[0,2,'d']]
};

function baseGrid(pose, tail) {
  const g = Array.from({ length: 16 }, () => Array(16).fill('.'));
  const put = (x, y, c) => { if (x >= 0 && x < 16 && y >= 0 && y < 16) g[y][x] = c; };
  BODY.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.') put(i, 4 + j, r[i]); });
  LEGS[pose].forEach(x => {
    put(x, 10, 'o'); put(x + 1, 10, 'o'); put(x, 11, 'o'); put(x + 1, 11, 'o'); put(x, 12, 'k'); put(x + 1, 12, 'k');
  });
  TAILS[tail].forEach(([x, y, c]) => put(x, y, c));
  HEAD.forEach((r, j) => { for (let i = 0; i < 8; i++) if (r[i] !== '.') put(8 + i, j, r[i]); });
  return g;
}

/* ---------- poses extras: em pé arranhando (up0/up1) e deitada (lie) ---------- */
const pad = (x0, s) => '.'.repeat(x0) + s.padEnd(16 - x0, '.');
const blank = () => Array.from({ length: 16 }, () => Array(16).fill('.'));
function stamp(g, rows, x0, y0) {
  rows.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] !== '.' && y0 + j < 16 && x0 + i < 16) g[y0 + j][x0 + i] = r[i]; });
}
function upGrid(f) {                       // gatinha em pé, patas na árvore (olhando p/ a direita)
  const g = blank();
  stamp(g, [
    pad(4, 'kkkkkkk'), pad(3, 'kooooooook'), pad(3, 'kooooooook'),
    pad(3, 'koooooollk'), pad(3, 'koooooollk'), pad(3, 'kooooollk'), pad(3, 'kkkkkkkkk')
  ], 0, 5);
  for (const y of [12, 13, 14]) { g[y][4] = 'o'; g[y][5] = 'o'; g[y][8] = 'o'; g[y][9] = 'o'; }   // patas traseiras
  g[15][4] = g[15][5] = g[15][8] = g[15][9] = 'k';
  [[2,10,'o'],[1,11,'o'],[1,12,'o'],[2,13,'d']].forEach(([x, y, c]) => { g[y][x] = c; });   // rabo
  stamp(g, HEAD, 7, 0);
  const near = f ? 9 : 6, far = f ? 6 : 9;                                         // patas dianteiras alternando
  [[near, 'o'], [far, 'd']].forEach(([y, c]) => {
    for (let i = 0; i < 4; i++) { g[y][11 + i] = c; g[y + 1][11 + i] = c; }
    g[y][15] = g[y + 1][15] = 'k';
  });
  return g;
}
function lieGrid(tail) {                   // deitada, olhinhos fechados
  const g = blank();
  stamp(g, [
    pad(3, 'kkkkkkk'), pad(2, 'kooooooook'), pad(1, 'koooooooooook'),
    pad(1, 'k' + 'o'.repeat(5) + 'l'.repeat(4) + 'o'.repeat(4) + 'k'), pad(1, 'k'.repeat(15))
  ], 0, 7);
  (tail === 'A' ? [[0,10],[0,9],[0,8],[1,7]] : [[0,10],[0,9],[0,8],[0,7]]).forEach(([x, y], i) => { g[y][x] = i === 3 ? 'd' : 'o'; });
  stamp(g, HEAD, 8, 4);
  g[7][10] = g[7][13] = 'k';
  return g;
}

/* ---------- padrões de pelagem ---------- */
// o: hx/hy = origem da cabeça · b0..b1 e x0..x1 = região do corpo · leg = linha das pernas · chest = peito branco da Tina
const POSE_OPT = {
  stand: { hx: 8, hy: 0, b0: 5, b1: 8, x0: 1, x1: 11, leg: 10, chest: true },
  up:    { hx: 7, hy: 0, b0: 6, b1: 11, x0: 3, x1: 10, leg: 13, chest: false },
  lie:   { hx: 8, hy: 4, b0: 8, b1: 11, x0: 1, x1: 14, leg: 0, chest: false }
};
const HEAD_MARKS = [[11,2],[12,2],[9,4],[14,4]];
const PATTERNS = {
  // Mia: laranja com listras laranja escuro
  mia(g, o) {
    for (let y = o.b0; y <= o.b1; y++) for (let x = o.x0; x <= o.x1; x++) if (g[y][x] === 'o' && x % 3 === 1) g[y][x] = 'd';
    HEAD_MARKS.forEach(([x, y]) => { x += o.hx - 8; y += o.hy; if (g[y] && g[y][x] === 'o') g[y][x] = 'd'; });
    if (o.leg) for (let x = 0; x < 16; x++) if (g[o.leg][x] === 'o' && x % 3 === 1) g[o.leg][x] = 'd';
  },
  // Tina: cinza e branco manchada
  tina(g, o) {
    for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
      if (g[y][x] !== 'o') continue;
      const h = (x * 7 + y * 13 + x * y) % 9;
      if (h < 2) g[y][x] = 'w'; else if (h === 3) g[y][x] = 'd';
    }
    const blaze = [[11,2],[12,2],[11,3],[12,3]].map(([x, y]) => [x + o.hx - 8, y + o.hy]);
    const chest = o.chest ? [[10,6],[11,6],[11,7]] : [];
    blaze.concat(chest).forEach(([x, y]) => { if (g[y] && (g[y][x] === 'o' || g[y][x] === 'd')) g[y][x] = 'w'; });
  },
  // Luna: preta lisa, sem padrão
  luna() {}
};

/* ---------- gatinhas ---------- */
G.CATS = [
  { id: 'mia',  nome: 'MIA',  tom: '#ffb066', pal: { o:'#f2994a', d:'#b9561c', w:'#fde3c1', l:'#fde3c1', k:'#3b2314', e:'#2fd45a', p:'#ff8fa3' } },
  { id: 'tina', nome: 'TINA', tom: '#e9edf2', pal: { o:'#9ca3ad', d:'#6b7480', w:'#f4f6f8', l:'#f4f6f8', k:'#2a2f36', e:'#3b9dff', p:'#ff8fa3' } },
  { id: 'luna', nome: 'LUNA', tom: '#9a9ab8', pal: { o:'#3d3d4d', d:'#26262f', w:'#3d3d4d', l:'#6a6a7d', k:'#0e0e14', e:'#ffd84a', p:'#ff8fa3' } }
];

const cache = new Map();
G.mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

// poses: stand, w1, w2 (andando) · up0, up1 (em pé arranhando) · lie (deitada)
G.catSprite = function (cat, pose, tail) {
  const key = cat.id + pose + tail;
  if (!cache.has(key)) {
    let g, opt, yoff;
    if (pose === 'up0' || pose === 'up1') { g = upGrid(pose === 'up1' ? 1 : 0); opt = POSE_OPT.up; yoff = 0; }
    else if (pose === 'lie') { g = lieGrid(tail); opt = POSE_OPT.lie; yoff = 4; }
    else { g = baseGrid(pose, tail); opt = POSE_OPT.stand; yoff = 3; }
    PATTERNS[cat.id](g, opt);
    const c = G.mk(16, 16), x = c.getContext('2d');
    for (let j = 0; j < 16; j++) for (let i = 0; i < 16; i++) {
      const ch = g[j][i];
      if (ch !== '.' && cat.pal[ch] && j + yoff < 16) { x.fillStyle = cat.pal[ch]; x.fillRect(i, j + yoff, 1, 1); }
    }
    cache.set(key, c);
  }
  return cache.get(key);
};

/* ---------- fonte pixel 3x5 ---------- */
const FONT = {
  A:'010101111101101', B:'110101110101110', C:'011100100100011', D:'110101101101110',
  E:'111100110100111', F:'111100110100100', G:'011100101101011', H:'101101111101101',
  I:'111010010010111', J:'001001001101010', K:'101101110101101', L:'100100100100111',
  M:'101111111101101', N:'111101101101101', O:'010101101101010', P:'110101110100100',
  Q:'010101101110011', R:'110101110101101', S:'011100010001110', T:'111010010010010',
  U:'101101101101111', V:'101101101101010', W:'101101111111101', X:'101101010101101',
  Y:'101101010010010', Z:'111001010100111', '&':'010101010101011', '!':'010010010000010',
  '>':'100110111110100', '.':'000000000000010', ' ':'000000000000000',
  '0':'111101101101111', '1':'010110010010111', '2':'110001010100111', '3':'110001010001110', '4':'101101111001001',
  '5':'111100110001110', '6':'011100111101111', '7':'111001010010010', '8':'111101111101111', '9':'111101111001110',
  ',':'000000000010100', ':':'000010000010000', '?':'110001010000010', '-':'000000111000000', '/':'001001010100100', '+':'000010111010000'
};
G.textWidth = (s, k = 1) => s.length * 4 * k - k;
const ACC = { 'Ê':'c','Â':'c','Ô':'c','Ã':'t','Õ':'t','É':'a','Á':'a','Í':'a','Ó':'a','Ú':'a','À':'g' };
const BASE = { 'Ç':'C','Ê':'E','Â':'A','Ô':'O','Ã':'A','Õ':'O','É':'E','Á':'A','Í':'I','Ó':'O','Ú':'U','À':'A' };
const ACC_PX = { c:[[0,-1],[1,-2],[2,-1]], t:[[0,-1],[1,-2],[2,-2]], a:[[1,-1],[2,-2]], g:[[0,-2],[1,-1]] };
G.drawText = function (ctx, s, x, y, col, k = 1) {
  ctx.fillStyle = col; s = s.toUpperCase();
  for (let n = 0; n < s.length; n++) {
    const ch = s[n], bits = FONT[BASE[ch] || ch] || FONT[' '], ox = x + n * 4 * k;
    for (let i = 0; i < 15; i++) if (bits[i] === '1') ctx.fillRect(ox + (i % 3) * k, y + ((i / 3) | 0) * k, k, k);
    if (ch === 'Ç') ctx.fillRect(ox + k, y + 5 * k, k, k);
    if (ACC[ch]) ACC_PX[ACC[ch]].forEach(([dx, dy]) => ctx.fillRect(ox + dx * k, y + dy * k, k, k));
  }
};
// quebra de linha por número de colunas
G.wrapText = function (s, cols) {
  const out = []; let line = '';
  s.split(' ').forEach(w => { if ((line + ' ' + w).trim().length > cols) { out.push(line); line = w; } else line = (line + ' ' + w).trim(); });
  if (line) out.push(line); return out;
};
// texto com contorno de 1px (para ler bem sobre qualquer fundo)
G.drawTextOutlined = function (ctx, s, x, y, col, out, k = 1) {
  for (const [dx, dy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]]) G.drawText(ctx, s, x + dx * k, y + dy * k, out, k);
  G.drawText(ctx, s, x, y, col, k);
};

/* ---------- primitivas de pixel ---------- */
G.disc = function (ctx, cx, cy, r, col) {
  ctx.fillStyle = col;
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r + r * 0.6) ctx.fillRect(cx + dx, cy + dy, 1, 1);
};
G.ell = function (ctx, cx, cy, rx, ry, col) {
  ctx.fillStyle = col;
  for (let dy = -ry; dy <= ry; dy++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry + 0.5))));
    ctx.fillRect(cx - w, cy + dy, w * 2 + 1, 1);
  }
};
})();
