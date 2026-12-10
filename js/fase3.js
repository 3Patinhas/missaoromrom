/* fase3.js - Fase 3: Luna passeia pelo quintal do condomínio, desce na toca e enfrenta o bebedouro.
   Mesmos botões das outras fases (A pula, B interage). Depende de sprites.js */
(function () {
'use strict';
const G = window.G, W = 160, H = 144, FY = 124, { mk, ell } = G;
const rr = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const LUNA = G.CATS[2];

/* =====================  DADOS  ===================== */
const YW = 1560, CW = 1740, AW = 320;
const SEG = [[0, 150, 'g'], [150, 330, 'p'], [330, 520, 'g'], [520, 700, 'p'], [700, 880, 'g'], [880, 1060, 'p'], [1060, 1260, 'g'], [1260, 1420, 'p'], [1420, 1560, 'g']];
const MOTO_TRIG = [300, 840, 1300];                         // só 3 motos passam, em pontos específicos
const BENCH = [270, 600, 1370];
const SILL = { x: 956, y: FY - 46, w: 32 }, VASE = { x: 972 };
const BOX = { x: 944, y: FY - 14, w: 22 };                  // caixa de papelão para alcançar a janela
const HOLE = { x: 1512 };
const MOLEX = [400, 760, 840, 1120, 1190, 1450];
const BUTTER = [[120, 96], [250, 80], [360, 70], [470, 100], [610, 84], [740, 74], [860, 96], [1010, 70], [1090, 100], [1210, 82], [1320, 72], [1400, 98], [1470, 80], [660, 66]];
const SACHE = { x: 820 };
const BX = 124, BWID = 24, BH = 13;                         // bebedouro (arena de uma tela só)
const GEY = { x: 330 };                                      // único geiser de lava
const VINES = [];
const CMOLES = [{ x: 200, a: 176, b: 236, sp: 0.45 }, { x: 480, a: 450, b: 512, sp: 0.5 }, { x: 1010, a: 975, b: 1040, sp: 0.5 }, { x: 1620, a: 1590, b: 1650, sp: 0.6 }];
const CPOTES = [{ x: 392, y: FY, used: false }, { x: 930, y: FY, used: false }, { x: 1552, y: FY, used: false }];   // ratinhos de pano (+1 vida), no chão
const ZR = { x0: 560, x1: 700 };                             // estalactites que caem (com sombra de aviso)
const SP = { x0: 760, x1: 900 };                             // fosso de espetos: pular pelas pedras
const STONES = [{ x: 772, y: FY - 14, w: 22 }, { x: 806, y: FY - 26, w: 22 }, { x: 840, y: FY - 14, w: 22 }, { x: 872, y: FY - 26, w: 22 }];
const BZ = { x0: 1090, x1: 1250 };                           // pedras rolando pelo chão
const LK = { x0: 1320, x1: 1520 };                           // lago de lava: só dá para passar agarrada nos cipós da parede do fundo
const MESH = { x0: LK.x0 - 10, x1: LK.x1 + 10, top: FY - 46, bot: FY - 12 };
const BLD = [{ x0: 330, x1: 480 }, { x0: 660, x1: 800 }, { x0: 900, x1: 1030 }, { x0: 1190, x1: 1330 }];   // prédios de tijolo cinza onde a Luna anda
const WALL = BLD[2];
const BATP = { x: 86, y: 62 };                               // morcego logo no começo da caverna
const TOTAL = BUTTER.length + 5;

const MAPS = {
  yard: {
    id: 'yard', W: YW, minX: 8,
    solids: [{ x: 0, y: FY, w: YW, h: 20 }],
    one: [].concat(BENCH.map(x => ({ x, y: FY - 9, w: 30 })), [{ x: SILL.x, y: SILL.y, w: SILL.w }, { x: BOX.x, y: BOX.y, w: BOX.w }])
  },
  cave: { id: 'cave', W: CW, minX: 8, solids: [{ x: 0, y: FY, w: CW, h: 20 }], one: STONES.map(v => ({ x: v.x, y: v.y, w: v.w })) },
  arena: { id: 'arena', W: AW, minX: 8, solids: [{ x: 0, y: FY, w: AW, h: 20 }, { x: BX, y: FY - 60, w: BWID, h: 60 }], one: [] }
};

/* =====================  ARTE: cenário externo  ===================== */
function outdoor(Wd, withDeco) {
  const L = {};
  L.fw = 160 + Math.ceil((Wd - 160) * 0.3); L.sw = 160 + Math.ceil((Wd - 160) * 0.6); L.rw = 160 + Math.ceil((Wd - 160) * 0.85);
  // prédios ao fundo
  L.far = mk(L.fw, 76); let c = L.far.getContext('2d');
  for (let x = -10; x < L.fw; x += 46) { const h = 16 + (x * 7 % 23 + 23) % 23; rr(c, x, 70 - h, 34, h + 6, '#b7c6d8'); rr(c, x, 70 - h, 34, 2, '#c9d6e4'); for (let j = 0; j < h - 6; j += 6) rr(c, x + 4, 70 - h + 5 + j, 4, 3, '#d8e2ee'), rr(c, x + 14, 70 - h + 5 + j, 4, 3, '#d8e2ee'), rr(c, x + 24, 70 - h + 5 + j, 4, 3, '#d8e2ee'); }
  for (let x = 30, n = 0; x < L.fw; x += 96, n++) {
    const bw = 62, bh = 62, by = 70 - bh;
    rr(c, x, by, bw, bh + 6, '#dcd2c2'); rr(c, x, by, bw, 3, '#efe7da'); rr(c, x + bw - 4, by, 4, bh + 6, '#bfb29c'); rr(c, x - 2, by - 2, bw + 4, 3, '#8a7a66');
    for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) {
      const wx = x + 5 + i * 14, wy = by + 6 + j * 11, lit = (i * 3 + j * 5 + n) % 5 === 0;
      rr(c, wx, wy, 9, 7, '#6b4f36'); rr(c, wx + 1, wy + 1, 7, 5, lit ? '#ffe9a8' : '#7fb4de'); rr(c, wx + 1, wy + 1, 3, 2, lit ? '#fff6d0' : '#b9dcf5');
      rr(c, wx - 1, wy + 7, 11, 2, '#a69580'); if ((i + j + n) % 4 === 0) { rr(c, wx + 2, wy + 5, 2, 2, '#4aa84e'); rr(c, wx + 5, wy + 4, 2, 3, '#6bc65e'); }
    }
    rr(c, x + 24, by + bh - 8, 14, 14, '#5a3d22'); rr(c, x + 26, by + bh - 6, 10, 12, '#8fd0e8');
  }
  // rua (vista através do gradil)
  L.street = mk(L.sw, 40); c = L.street.getContext('2d');
  rr(c, 0, 0, L.sw, 6, '#a9c58e');
  for (let x = 6; x < L.sw; x += 44) { ell(c, x, 4, 9, 7, '#3f8f4a'); ell(c, x - 2, 2, 6, 4, '#5db35e'); rr(c, x - 1, 8, 2, 6, '#5a3d22'); }
  rr(c, 0, 12, L.sw, 4, '#b9b5aa'); rr(c, 0, 16, L.sw, 18, '#4b4f58'); rr(c, 0, 16, L.sw, 1, '#5d626d');
  for (let x = 0; x < L.sw; x += 20) rr(c, x, 25, 10, 2, '#e8d65a');
  rr(c, 0, 34, L.sw, 3, '#9aa0a8'); rr(c, 0, 37, L.sw, 3, '#7d838c');
  // gradil do condomínio
  L.rail = mk(L.rw, 22); c = L.rail.getContext('2d');
  rr(c, 0, 12, L.rw, 10, '#8a8f99'); rr(c, 0, 12, L.rw, 1, '#a9aeb7'); for (let x = 0; x < L.rw; x += 12) rr(c, x, 15, 1, 7, '#767b85');
  for (let x = 0; x < L.rw; x += 4) rr(c, x, 1, 1, 11, '#2e3a4a');
  rr(c, 0, 0, L.rw, 2, '#2e3a4a'); rr(c, 0, 8, L.rw, 1, '#2e3a4a');
  for (let x = 0; x < L.rw; x += 64) { rr(c, x, 0, 5, 14, '#5a6270'); rr(c, x - 1, 0, 7, 2, '#8d95a3'); }
  return L;
}
function ground(c, Wd, segs, y0) {
  segs.forEach(([a, b, t]) => {
    if (t === 'g') {
      rr(c, a, y0, b - a, 144 - y0, '#6dbb55'); for (let x = a; x < b; x += 16) rr(c, x, y0, 8, 144 - y0, '#66b24e');
      for (let x = a + 3; x < b; x += 11) for (let y = y0 + 4; y < 144; y += 9) { rr(c, x + (y % 5), y, 1, 2, '#85d06a'); rr(c, x + 3 + (y % 4), y + 3, 1, 2, '#4f9a3c'); }
      rr(c, a, y0, b - a, 1, '#55a143');
    } else {
      rr(c, a, y0, b - a, 144 - y0, '#c9c4b8'); for (let y = y0 + 8; y < 144; y += 12) rr(c, a, y, b - a, 1, '#aaa598');
      for (let x = a; x < b; x += 24) for (let y = y0, r = 0; y < 144; y += 12, r++) rr(c, x + (r % 2) * 12, y, 1, 12, '#aaa598');
      rr(c, a, y0, b - a, 3, '#e1ddd2'); rr(c, a, y0 + 3, b - a, 1, '#a39e91');
    }
  });
}
function tree(c, x, h) { rr(c, x - 3, FY - h + 8, 6, h - 8, '#6b4a2a'); rr(c, x - 3, FY - h + 8, 2, h - 8, '#8a6a42'); ell(c, x, FY - h, 17, 14, '#2f7a3c'); ell(c, x - 6, FY - h - 3, 11, 9, '#3f9a4a'); ell(c, x + 7, FY - h + 2, 9, 7, '#2a6c36'); ell(c, x - 8, FY - h - 7, 4, 3, '#6bc65e'); }
function lamp(c, x) { rr(c, x - 1, FY - 46, 3, 46, '#3d4655'); rr(c, x - 4, FY - 4, 9, 4, '#3d4655'); rr(c, x - 5, FY - 52, 11, 7, '#3d4655'); rr(c, x - 4, FY - 51, 9, 5, '#fff2b0'); rr(c, x - 6, FY - 54, 13, 2, '#2a303c'); }
function bush(c, x, w) { ell(c, x, FY - 4, w, 8, '#2f7a3c'); ell(c, x - 3, FY - 7, w * 0.6, 5, '#3f9a4a'); for (let i = 0; i < 4; i++) rr(c, x - w + 5 + i * (w / 2), FY - 7 + (i % 2) * 3, 2, 2, ['#ff8fa3', '#fff', '#ffd84a', '#ff8fa3'][i]); }
function bench(c, x) { rr(c, x, FY - 9, 30, 3, '#8a5a2b'); rr(c, x, FY - 9, 30, 1, '#c48a4e'); rr(c, x, FY - 17, 30, 2, '#8a5a2b'); rr(c, x, FY - 14, 30, 2, '#8a5a2b'); rr(c, x + 2, FY - 6, 2, 6, '#3d4655'); rr(c, x + 26, FY - 6, 2, 6, '#3d4655'); rr(c, x + 1, FY - 17, 2, 8, '#3d4655'); rr(c, x + 27, FY - 17, 2, 8, '#3d4655'); }
function bin(c, x) { rr(c, x, FY - 14, 11, 14, '#3f8f4a'); rr(c, x - 1, FY - 16, 13, 3, '#2d6c36'); rr(c, x + 2, FY - 11, 1, 8, '#2d6c36'); rr(c, x + 6, FY - 11, 1, 8, '#2d6c36'); rr(c, x, FY - 14, 2, 14, '#5db35e'); }
function flowers(c, x) { for (let i = 0; i < 6; i++) { const fx = x + i * 5 + (i % 2) * 2, fy = FY + 6 + (i * 3) % 9; rr(c, fx, fy, 1, 4, '#3f9a4a'); rr(c, fx - 1, fy - 2, 3, 3, ['#ff8fa3', '#ffd84a', '#fff', '#c58aff', '#ff8fa3', '#fff'][i]); rr(c, fx, fy - 1, 1, 1, '#f2994a'); } }

const worldBg = {};
function buildingBlock(c, b, n, vase, door) {
    const w = b.x1 - b.x0;
    rr(c, b.x0, 0, w, 120, '#8c919b');
    for (let y = 0, r = 0; y < 120; y += 4, r++) { rr(c, b.x0, y + 3, w, 1, '#767b85'); for (let x = b.x0 + (r % 2) * 5; x < b.x1; x += 10) { rr(c, x, y, 1, 3, '#767b85'); if ((x * 7 + y * 3) % 11 === 0) rr(c, x + 2, y, 5, 3, '#9aa0aa'); if ((x * 5 + y) % 17 === 0) rr(c, x + 2, y, 5, 3, '#82878f'); } }
    rr(c, b.x0, 0, 2, 120, '#a3a9b3'); rr(c, b.x1 - 4, 0, 4, 120, '#6a6f79'); rr(c, b.x0 - 2, 104, w + 4, 3, '#b7bcc5'); rr(c, b.x0, 116, w, 4, '#4f535c'); rr(c, b.x0, 116, w, 1, '#6a6f79');
    const cols = Math.floor((w - 10) / 34), off = b.x0 + 5 + (w - 10 - cols * 34) / 2 + 5;
    for (let i = 0; i < cols; i++) for (let j = 0; j < 3; j++) {
      const wx = Math.round(off + i * 34), wy = [6, 46, 84][j] , vaseWin = vase && i === 1 && j === 1;
      if (vaseWin) continue;
      if (j === 2 && i === (door === null ? cols >> 1 : door)) { rr(c, wx - 1, 86, 26, 34, '#e1d6c2'); rr(c, wx + 1, 88, 22, 32, '#4a3524'); rr(c, wx + 3, 90, 8, 30, '#8fd0e8'); rr(c, wx + 13, 90, 8, 30, '#8fd0e8'); rr(c, wx + 19, 104, 2, 3, '#ffd84a'); continue; }
      const lit = (i * 5 + j * 3 + n) % 4 === 0, h = j === 2 ? 24 : 28;
      rr(c, wx - 2, wy - 2, 28, h + 5, '#d9d2c4'); rr(c, wx, wy, 24, h, '#5a4430'); rr(c, wx + 1, wy + 1, 22, h - 2, lit ? '#ffe9a8' : '#7fb4de'); rr(c, wx + 1, wy + 1, 22, 7, lit ? '#fff6d0' : '#b9dcf5');
      rr(c, wx + 11, wy + 1, 2, h - 2, '#5a4430'); rr(c, wx - 3, wy + h, 30, 3, '#cfc3ac'); rr(c, wx - 3, wy + h, 30, 1, '#efe7da');
      if ((i + j + n) % 3 === 1) { rr(c, wx + 1, wy + 1, 7, h - 2, '#e99a9a'); rr(c, wx + 1, wy + 1, 2, h - 2, '#f2b9b9'); }
      if ((i + j * 2 + n) % 3 === 0) { rr(c, wx + 3, wy + h + 1 - 3, 4, 3, '#d9694a'); rr(c, wx + 4, wy + h - 6, 2, 4, '#4aa84e'); rr(c, wx + 6, wy + h - 5, 3, 2, '#6bc65e'); }
    }
}
function buildYard() {
  const cv = mk(YW, 144), c = cv.getContext('2d');
  ground(c, YW, SEG, 108);
  // prédios de tijolo cinza até o topo da tela; o do meio tem a janela do vaso
  BLD.forEach((b, n) => buildingBlock(c, b, n, n === 2, n === 2 ? 2 : null));
  // janela do vaso (parapeito onde a Luna pula)
  rr(c, SILL.x - 4, 44, 40, 34, '#e1d6c2'); rr(c, SILL.x, 48, 32, 30, '#6b4f36'); rr(c, SILL.x + 1, 49, 30, 28, '#9fd6ff'); rr(c, SILL.x + 1, 49, 30, 8, '#c3e6ff'); rr(c, SILL.x + 15, 49, 2, 28, '#6b4f36');
  rr(c, SILL.x + 1, 49, 8, 28, '#e99a9a'); rr(c, SILL.x + 23, 49, 8, 28, '#e99a9a'); rr(c, SILL.x + 1, 49, 2, 28, '#f2b9b9');
  rr(c, SILL.x - 5, 78, SILL.w + 10, 4, '#cfc3ac'); rr(c, SILL.x - 5, 78, SILL.w + 10, 1, '#efe7da'); rr(c, SILL.x - 3, 82, SILL.w + 6, 2, '#a89c84');
  // decoração
  [90, 560, 1040, 1370].forEach(x => tree(cv.getContext('2d'), x, 58 + (x % 3) * 6));
  [140, 640, 1040, 1400].forEach(x => lamp(c, x)); BENCH.forEach(x => bench(c, x)); bin(c, 668); bin(c, 1448);
  [60, 300, 520, 880, 1140, 1240, 1490].forEach((x, i) => bush(c, x, 12 + (i % 3) * 3)); [190, 470, 780, 1170, 1380].forEach(x => flowers(c, x));
  // toca
  ell(c, HOLE.x, FY + 1, 15, 5, '#6b4a2a'); ell(c, HOLE.x, FY + 1, 13, 4, '#3a2616'); ell(c, HOLE.x, FY + 2, 10, 3, '#150d07'); rr(c, HOLE.x - 15, FY - 2, 5, 2, '#8a6a42'); rr(c, HOLE.x + 10, FY - 2, 5, 2, '#8a6a42');
  return cv;
}
function buildArena() {
  const cv = mk(AW, 144), c = cv.getContext('2d');
  ground(c, AW, [[0, 96, 'g'], [96, 192, 'p'], [192, AW, 'g']], 108);
  buildingBlock(c, { x0: 96, x1: 192 }, 3, false, -1);                                   // prédio atrás do bebedouro
  tree(c, 12, 60); bush(c, 100, 10); rr(c, BX - 4, FY - 1, BWID + 8, 5, '#a9a498');
  rr(c, 154, 107, 8, 11, '#2a2f38'); rr(c, 155, 108, 6, 9, '#e8e4da'); rr(c, 156, 110, 1, 3, '#2a2f38'); rr(c, 159, 110, 1, 3, '#2a2f38'); rr(c, 157, 114, 2, 1, '#2a2f38');   // tomada
  rr(c, 152, 111, 3, 3, '#1b1f27'); rr(c, 150, 114, 3, 1, '#1b1f27'); rr(c, 149, 115, 2, 4, '#1b1f27'); rr(c, 148, 118, 2, 2, '#1b1f27');                                    // cabo do bebedouro até a tomada
  lamp(c, 214); bush(c, 236, 12); flowers(c, 262); tree(c, 300, 62); bush(c, 276, 9);
  return cv;
}
function buildCave() {
  const cv = mk(CW, 144), c = cv.getContext('2d');
  rr(c, 0, 0, CW, 144, '#2a1c14'); for (let i = 0; i < 420; i++) rr(c, (i * 53) % CW, 44 + (i * 37) % 80, 2, 1 + i % 2, i % 3 ? '#35241a' : '#1f140e');
  { const g = c.createRadialGradient(GEY.x, FY, 6, GEY.x, FY, 80); g.addColorStop(0, 'rgba(255,120,40,0.5)'); g.addColorStop(1, 'rgba(255,120,40,0)'); c.fillStyle = g; c.fillRect(GEY.x - 80, 40, 160, 110);
    const mx = (LK.x0 + LK.x1) / 2, g2 = c.createRadialGradient(mx, FY, 10, mx, FY, 130); g2.addColorStop(0, 'rgba(255,110,30,0.55)'); g2.addColorStop(1, 'rgba(255,110,30,0)'); c.fillStyle = g2; c.fillRect(LK.x0 - 130, 40, LK.x1 - LK.x0 + 260, 110); }
  // cipós entremeados na parede do fundo: finos pela caverna toda, trançados e fortes sobre o lago
  for (let x = 20; x < CW; x += 38) { const ph = x * 0.13; for (let y = 48; y < FY - 6; y++) if ((x < MESH.x0 - 10 || x > MESH.x1 + 10)) rr(c, x + Math.round(Math.sin(y / 9 + ph) * 3), y, 1, 1, (y + x) % 7 ? '#1f4a22' : '#2f6a2f'); }
  for (let x = MESH.x0; x <= MESH.x1; x += 10) { const ph = x * 0.21; for (let y = FY - 60; y < FY - 4; y++) { const px = x + Math.round(Math.sin(y / 7 + ph) * 4); rr(c, px, y, 2, 1, '#2f6a2f'); rr(c, px, y, 1, 1, '#4aa84e'); } }
  for (let y = FY - 58; y < FY - 6; y += 9) for (let x = MESH.x0; x <= MESH.x1; x++) { const py = y + Math.round(Math.sin(x / 8 + y * 0.4) * 3); rr(c, x, py, 1, 2, '#245a28'); rr(c, x, py, 1, 1, (x >> 2) % 2 ? '#3f8f3f' : '#5db35e'); if (x % 13 === 0) rr(c, x, py - 2, 3, 2, '#6bc65e'); }
  rr(c, 0, FY, CW, 20, '#4a3224'); rr(c, 0, FY, CW, 2, '#6b4a34'); ell(c, GEY.x, FY + 1, 11, 3, '#2a1810'); ell(c, GEY.x, FY + 1, 8, 2, '#150d07'); for (let i = 0; i < 110; i++) rr(c, (i * 31) % CW, FY + 4 + (i * 7) % 14, 3, 1, '#3a2619');
  rr(c, 0, 0, CW, 44, '#1a110c');                                                           // teto baixo
  for (let x = 0; x < CW; x += 11) { const h = 6 + (x * 13 % 11); for (let i = 0; i < h; i++) rr(c, x + (i < h / 2 ? 0 : 1), 44 + i, Math.max(2, 9 - i), 1, '#1a110c'); rr(c, x + 3, 44, 2, h - 2, '#2a1c14'); }
  for (let i = 0; i < 12; i++) rr(c, (i * 47 + 9) % CW, 14 + (i * 11) % 24, 3, 1, '#2a1c14');
  // pedra onde o morcego dorme
  for (let i = 0; i < 16; i++) rr(c, BATP.x - 5 + (i > 8 ? 1 : 0), 44 + i, Math.max(3, 11 - i), 1, '#1a110c'); rr(c, BATP.x - 1, 44, 3, 14, '#2a1c14');
  spikesDraw(c); STONES.forEach(r => stoneDraw(c, r));
  // cipós: pontes na parede e fios pendurados no teto
  VINES.forEach((v, k) => {
    [v.x + 6, v.x + v.w - 8, v.x + v.w / 2].forEach((vx, i) => { for (let y = 44; y < v.y; y++) rr(c, vx + Math.round(Math.sin(y / 6 + i + k) * 2), y, 1, 1, '#2f6a2f'); rr(c, vx - 1, v.y - 4, 3, 2, '#4aa84e'); });
    rr(c, v.x, v.y, v.w, 4, '#1f4a22'); rr(c, v.x, v.y, v.w, 2, '#3f8f3f'); rr(c, v.x, v.y, v.w, 1, '#6bc65e');
    for (let x = v.x + 4; x < v.x + v.w; x += 9) { rr(c, x, v.y - 2, 3, 2, '#5db35e'); rr(c, x + 3, v.y + 3, 2, 3, '#3f8f3f'); rr(c, x + 1, v.y + 4, 1, 4, '#2f6a2f'); }
    rr(c, v.x - 2, v.y - 1, 3, 6, '#2f6a2f'); rr(c, v.x + v.w - 1, v.y - 1, 3, 6, '#2f6a2f');
  });
  [40, 150, 290, 530, 740, 1070, 1290, 1560, 1690].forEach(x => { rr(c, x, FY - 5, 2, 5, '#9fe8ff'); ell(c, x + 1, FY - 6, 4, 3, '#4aa8d8'); ell(c, x, FY - 7, 2, 1, '#bff0ff'); rr(c, x + 8, FY - 3, 2, 3, '#c9b0ff'); rr(c, x + 7, FY - 4, 4, 2, '#8a6adf'); });
  const g = c.createRadialGradient(CW - 6, FY - 20, 4, CW - 6, FY - 20, 50); g.addColorStop(0, 'rgba(255,240,170,0.85)'); g.addColorStop(1, 'rgba(255,240,170,0)'); c.fillStyle = g; c.fillRect(CW - 60, 44, 60, 100);
  rr(c, CW - 14, FY - 40, 14, 40, '#fff6d0');
  return cv;
}
let LAY = null, LAYA = null;
function layers() { if (!LAY) { LAY = outdoor(YW); LAYA = outdoor(AW); worldBg.yard = buildYard(); worldBg.arena = buildArena(); worldBg.cave = buildCave(); } }

/* =====================  ARTE: sprites  ===================== */
function butterfly(ctx, x, y, t, col) {
  const f = ((t >> 2) & 1), bx = Math.round(x), by = Math.round(y);
  const w1 = col ? '#ff8fd0' : '#ffd84a', w2 = col ? '#c34fa0' : '#f2994a';
  rr(ctx, bx, by - 1, 1, 4, '#3b2314');
  if (f) { rr(ctx, bx - 4, by - 4, 4, 4, w1); rr(ctx, bx + 1, by - 4, 4, 4, w1); rr(ctx, bx - 3, by, 3, 3, w2); rr(ctx, bx + 1, by, 3, 3, w2); }
  else { rr(ctx, bx - 3, by - 2, 3, 3, w1); rr(ctx, bx + 1, by - 2, 3, 3, w1); rr(ctx, bx - 2, by + 1, 2, 2, w2); rr(ctx, bx + 1, by + 1, 2, 2, w2); }
}
function moto(ctx, x, y, cols, t, flip, front) {            // y = chão; seat a 14px
  x = Math.round(x);
  if (front) {
    [x + 5, x + 21].forEach(cx => { ell(ctx, cx, y - 5, 5, 5, '#1b1b22'); ell(ctx, cx, y - 5, 3, 3, '#6b7280'); rr(ctx, cx, y - 6, 1, 2, '#c4cad3'); });
    return;
  }
  rr(ctx, x + 6, y - 9, 16, 2, '#4b5262');                                         // quadro
  rr(ctx, x + 4, y - 14, 12, 4, '#1b1b22'); rr(ctx, x + 4, y - 14, 12, 1, '#3a3a46');  // banco
  rr(ctx, x + 14, y - 17, 8, 7, cols[0]); rr(ctx, x + 14, y - 17, 8, 2, '#ffffff33'); rr(ctx, x + 15, y - 11, 7, 1, cols[1]);       // tanque
  rr(ctx, x + 21, y - 19, 4, 2, '#4b5262'); rr(ctx, x + 22, y - 17, 2, 9, '#4b5262'); rr(ctx, x + 23, y - 14, 3, 3, '#fff3a0'); // guidão e farol
  rr(ctx, x, y - 10, 6, 3, cols[0]); rr(ctx, x - 1, y - 8, 4, 2, '#4b5262'); rr(ctx, x + 7, y - 7, 6, 5, '#6b7280'); rr(ctx, x + 8, y - 7, 4, 2, '#9aa3ad');
}
const MOLEC = ['#6b5a4a', '#3b2e24', '#f2a0a8'];
function moleDraw(ctx, m, st, u, tick) {
  const x = Math.round(m), y = FY;
  if (st === 'mound') { const w = (tick >> 2) & 1; ell(ctx, x + w, y - 1, 8, 4 + (u > 40 ? 1 : 0), '#6b4a2a'); ell(ctx, x + w, y - 2, 6, 3, '#8a6a42'); rr(ctx, x - 5 + w, y - 5, 2, 1, '#8a6a42'); rr(ctx, x + 4 - w, y - 4, 2, 1, '#8a6a42'); return; }
  ell(ctx, x, y, 7, 2, '#5a3d22'); ell(ctx, x, y, 5, 1, '#3a2616');
  if (st === 'up') {
    const h = Math.min(9, 3 + u * 0.4 | 0, 11 - (u > 52 ? ((u - 52) / 3 | 0) : 0));
    rr(ctx, x - 4, y - h, 9, h, MOLEC[0]); rr(ctx, x - 3, y - h - 1, 7, 2, MOLEC[0]); rr(ctx, x - 4, y - h, 2, h, MOLEC[1]);
    rr(ctx, x + 3, y - h + 2, 3, 3, MOLEC[2]); rr(ctx, x + 4, y - h + 2, 1, 1, '#fff');                                         // focinho
    rr(ctx, x - 1, y - h + 1, 2, 2, '#111'); rr(ctx, x - 1, y - h + 1, 1, 1, '#fff');
    rr(ctx, x - 7, y - 2, 3, 2, MOLEC[2]); rr(ctx, x + 5, y - 2, 3, 2, MOLEC[2]); rr(ctx, x - 8, y - 3, 1, 1, '#fff'); rr(ctx, x + 8, y - 3, 1, 1, '#fff');
  }
}
function ballDraw(ctx, b, tick) {
  const x = Math.round(b.x), y = Math.round(b.y), r = ((tick >> 2) & 3);
  ell(ctx, x, y - 4, 4, 4, '#222'); ell(ctx, x, y - 4, 3, 3, '#fff');
  const p = [[0, -1], [1, 0], [0, 1], [-1, 0]][r]; rr(ctx, x - 1 + p[0] * 2, y - 5 + p[1] * 2, 2, 2, '#222'); rr(ctx, x - 1, y - 5, 2, 2, '#444');
}
function birdDraw(ctx, x, y, t) {
  x = Math.round(x); y = Math.round(y); const f = (t >> 2) & 1;
  ell(ctx, x, y, 3, 2, '#5a7fb0'); rr(ctx, x - 5, y - 1, 3, 1, '#3d5a85'); rr(ctx, x + 2, y - 1, 2, 2, '#5a7fb0'); rr(ctx, x + 4, y, 2, 1, '#f2b63a'); rr(ctx, x + 3, y - 1, 1, 1, '#111');
  if (f) { rr(ctx, x - 2, y - 5, 3, 3, '#7aa0d0'); rr(ctx, x - 1, y - 6, 2, 1, '#7aa0d0'); } else { rr(ctx, x - 3, y + 1, 4, 2, '#7aa0d0'); }
}
function batDraw(ctx, x, y, st, t) {                       // morcego azul-escuro; no estado 'sleep' fica pendurado de cabeça para baixo
  x = Math.round(x); y = Math.round(y);
  const D = '#101a3d', Mm = '#1f3280', L = '#3d57b8';
  if (st === 'sleep') {
    rr(ctx, x - 2, y - 6, 5, 3, D); rr(ctx, x - 1, y - 3, 3, 2, Mm);
    ell(ctx, x, y + 5, 6, 8, D); ell(ctx, x, y + 5, 5, 7, Mm); rr(ctx, x - 4, y + 2, 1, 8, L); rr(ctx, x - 2, y + 1, 1, 9, '#2d46a0'); rr(ctx, x + 2, y + 2, 1, 8, D);
    ell(ctx, x, y + 14, 4, 3, Mm); rr(ctx, x - 4, y + 14, 2, 4, D); rr(ctx, x + 3, y + 14, 2, 4, D); rr(ctx, x - 2, y + 13, 1, 1, '#0a1030'); rr(ctx, x + 1, y + 13, 1, 1, '#0a1030'); rr(ctx, x - 1, y + 16, 2, 1, '#e8eaff');
    return;
  }
  const f = (t >> 2) & 1;
  ell(ctx, x, y, 4, 4, Mm); rr(ctx, x - 3, y - 6, 2, 3, D); rr(ctx, x + 2, y - 6, 2, 3, D); rr(ctx, x - 2, y - 1, 1, 1, '#ffd84a'); rr(ctx, x + 1, y - 1, 1, 1, '#ffd84a'); rr(ctx, x - 1, y + 2, 2, 1, '#e8eaff');
  if (f) { rr(ctx, x - 13, y - 6, 9, 3, D); rr(ctx, x - 11, y - 3, 7, 3, Mm); rr(ctx, x - 9, y, 5, 2, L); rr(ctx, x + 5, y - 6, 9, 3, D); rr(ctx, x + 5, y - 3, 7, 3, Mm); rr(ctx, x + 5, y, 5, 2, L); }
  else { rr(ctx, x - 13, y, 9, 3, D); rr(ctx, x - 11, y + 3, 7, 3, Mm); rr(ctx, x - 9, y + 6, 5, 2, L); rr(ctx, x + 5, y, 9, 3, D); rr(ctx, x + 5, y + 3, 7, 3, Mm); rr(ctx, x + 5, y + 6, 5, 2, L); }
}
function caveMole(ctx, x, dir, t) {
  x = Math.round(x); const y = FY, f = (t >> 3) & 1;
  ctx.save(); if (dir < 0) { ctx.translate(x * 2, 0); ctx.scale(-1, 1); }
  ell(ctx, x, y - 4, 7, 4, MOLEC[0]); ell(ctx, x, y - 3, 6, 3, MOLEC[1]); rr(ctx, x - 5, y - 8, 8, 2, MOLEC[0]);
  rr(ctx, x + 5, y - 6, 4, 3, MOLEC[0]); rr(ctx, x + 8, y - 5, 3, 2, MOLEC[2]); rr(ctx, x + 6, y - 7, 1, 1, '#111');
  rr(ctx, x + 3 + f, y - 2, 4, 2, MOLEC[2]); rr(ctx, x + 6 + f, y - 3, 2, 1, '#fff'); rr(ctx, x - 5 - f, y - 2, 3, 2, MOLEC[2]); rr(ctx, x - 2, y - 1, 2, 1, MOLEC[1]);
  ctx.restore();
}
function lakeBlobs(t) {
  const out = [], n = 3;
  for (let k = 0; k < n; k++) { const u = (t + k * 47) % 130; if (u < 56) { const H = k % 2 ? 40 : 26, hh = H * Math.sin(Math.PI * u / 56); out.push({ x: LK.x0 + 16 + k * ((LK.x1 - LK.x0 - 32) / (n - 1)) + Math.sin(u / 9) * 2, y: FY - 3 - hh, hh, u }); } }
  return out;
}
function lakeDraw(ctx, t) {
  const w = LK.x1 - LK.x0;
  rr(ctx, LK.x0, FY - 3, w, 23, '#c9381a'); rr(ctx, LK.x0 - 1, FY - 3, 1, 23, '#6b2a14'); rr(ctx, LK.x1, FY - 3, 1, 23, '#6b2a14');
  for (let x = 0; x < w; x += 6) { const wv = Math.round(Math.sin((t + x * 9) / 14) * 1.2); rr(ctx, LK.x0 + x, FY - 3 + wv, 6, 3, '#ff8a2e'); rr(ctx, LK.x0 + x + 1, FY - 3 + wv, 3, 1, '#ffd84a'); rr(ctx, LK.x0 + x, FY + 4 + (x % 12 ? 0 : 3), 3, 1, '#e8561e'); }
  for (let k = 0; k < 14; k++) { const bu = (t * 0.6 + k * 17) % 30; rr(ctx, LK.x0 + 8 + k * 14, FY - bu / 6 | 0, 2, 2, '#ffd84a'); }
  lakeBlobs(t).forEach(b => { const bx = Math.round(b.x), by = Math.round(b.y); ell(ctx, bx, by, 4, 4, '#ff5a1a'); ell(ctx, bx, by, 3, 3, '#ff9a2e'); rr(ctx, bx - 1, by - 1, 2, 2, '#fff0a0'); for (let y = by + 4; y < FY - 3; y += 3) rr(ctx, bx, y, 1, 2, '#ff8a2e'); });
}
function spikesDraw(c) {                                    // fosso de espetos (desenhado no cenário)
  rr(c, SP.x0, FY - 1, SP.x1 - SP.x0, 21, '#150d07'); rr(c, SP.x0 - 1, FY - 1, 1, 21, '#6b4a34'); rr(c, SP.x1, FY - 1, 1, 21, '#6b4a34');
  for (let x = SP.x0 + 2; x < SP.x1 - 2; x += 6) { const h = 8 + ((x * 7) % 4); for (let i = 0; i < h; i++) { const w = Math.max(1, Math.round((h - i) / 2.5)); rr(c, x + 2 - (w >> 1), FY - 1 - h + i + 1, w, 1, i < 2 ? '#e1e5ea' : '#8a919c'); } rr(c, x + 1, FY - 3, 1, 3, '#c9cfd8'); }
}
function stoneDraw(c, r) { rr(c, r.x, r.y, r.w, 6, '#4a3a2e'); rr(c, r.x, r.y, r.w, 2, '#9a8a74'); rr(c, r.x + 1, r.y + 2, r.w - 2, 2, '#7a6a58'); rr(c, r.x + 3, r.y + 6, r.w - 6, 2, '#3a2c22'); rr(c, r.x + 7, r.y + 8, r.w - 14, 2, '#2a1e16'); }
function geyH(t) { const u = t % 150; return u < 100 ? 0 : u < 112 ? 44 * (u - 100) / 12 : u < 128 ? 44 : u < 145 ? 44 * (145 - u) / 17 : 0; }
function geyDraw(ctx, t) {
  const x = GEY.x, u = t % 150, h = geyH(t);
  ell(ctx, x, FY + 1, 8, 2, '#c9381a'); ell(ctx, x, FY + 1, 5, 1, (t >> 3) & 1 ? '#ff8a2e' : '#ffd84a');
  if (u >= 50 && u < 100) {                                 // aviso: borbulha e chacoalha
    const k = (u - 50) / 50; for (let i = 0; i < 3; i++) { const bu = (t * (1 + k) + i * 17) % 16; if (bu < 12) rr(ctx, x - 5 + i * 5, FY - Math.round(bu * (0.4 + k)), 2, 2, i % 2 ? '#ffd84a' : '#ff8a2e'); }
    if (u >= 80) rr(ctx, x - 3 + ((t >> 1) & 1) * 3, FY - 4 - ((t >> 2) & 3), 3, 4, '#ff5a1a');
  }
  if (h > 0) {
    for (let y = 0; y < h; y += 2) { const w = Math.round(8 - 3 * y / 44 + Math.sin((y + t) / 3)); rr(ctx, x - w / 2 | 0, FY - y - 2, w, 2, '#ff5a1a'); rr(ctx, x - w / 2 + 1 | 0, FY - y - 2, Math.max(1, w - 2), 2, '#ff9a2e'); rr(ctx, x, FY - y - 2, 1, 2, '#fff0a0'); }
    ell(ctx, x, Math.round(FY - h - 1), 5, 4, '#ff5a1a'); ell(ctx, x, Math.round(FY - h - 1), 3, 3, '#ff9a2e'); rr(ctx, x - 1, Math.round(FY - h - 2), 2, 2, '#fff0a0');
    for (let i = 0; i < 6; i++) { const d = (t * 1.3 + i * 9) % 30, side = i % 2 ? 1 : -1; rr(ctx, Math.round(x + side * (7 + i * 2 + d * 0.3)), Math.round(FY - h * 0.9 + d * d / 12), 2, 2, '#ff8a2e'); }
  }
}
function drawTag(ctx, x, y, text) {                        // etiqueta de papel pendurada por um barbante
  const w = G.textWidth(text) + 6, bx = Math.round(x - w / 2), by = Math.round(y);
  rr(ctx, Math.round(x), by + 11, 1, 10, '#8a6a44');
  rr(ctx, bx - 1, by - 1, w + 2, 12, '#6b3f1c'); rr(ctx, bx, by, w, 10, '#f7efd8'); rr(ctx, bx, by + 9, w, 1, '#e4d6b0'); rr(ctx, bx + w - 3, by + 1, 2, 2, '#6b3f1c');
  G.drawText(ctx, text, bx + 3, by + 3, '#6b3f1c');
}
function ratDraw(ctx, x, y, t) {                          // ratinho de pano: +1 vida
  x = Math.round(x); y = Math.round(y - 1 - ((t >> 4) & 1));
  rr(ctx, x - 9, y - 2, 4, 1, '#e89aa8'); rr(ctx, x - 11, y - 3, 3, 1, '#e89aa8'); rr(ctx, x - 12, y - 4, 1, 2, '#e89aa8');
  ell(ctx, x, y - 4, 6, 4, '#7d8592'); ell(ctx, x, y - 4, 5, 3, '#aeb6c2'); rr(ctx, x - 3, y - 6, 5, 1, '#d6dce5');
  rr(ctx, x + 4, y - 5, 5, 3, '#aeb6c2'); rr(ctx, x + 9, y - 4, 1, 1, '#e8453c'); rr(ctx, x + 6, y - 5, 1, 1, '#111');
  ell(ctx, x + 2, y - 8, 2, 2, '#7d8592'); rr(ctx, x + 2, y - 8, 1, 1, '#f2a5b8'); ell(ctx, x + 5, y - 8, 2, 2, '#7d8592'); rr(ctx, x + 5, y - 8, 1, 1, '#f2a5b8');
  rr(ctx, x - 4, y - 5, 3, 3, '#e8805e'); rr(ctx, x - 3, y - 4, 1, 1, '#fff3d0'); rr(ctx, x - 5, y - 4, 1, 1, '#fff3d0');
  rr(ctx, x - 3, y - 1, 2, 1, '#5a6270'); rr(ctx, x + 3, y - 1, 2, 1, '#5a6270');
  if ((t >> 3) & 1) { rr(ctx, x + 8, y - 11, 1, 3, '#fff'); rr(ctx, x + 7, y - 10, 3, 1, '#fff'); }
}
function rockDraw(ctx, r) {
  const x = Math.round(r.x);
  if (r.st === 'warn') { const k = Math.min(1, r.t / 34); ell(ctx, x, FY, Math.round(4 + 6 * k), 2, 'rgba(0,0,0,' + (0.25 + 0.3 * k) + ')'); if ((r.t >> 2) & 1) rr(ctx, x - 1, 50, 2, 3, '#6b5a4a'); return; }
  if (r.st === 'fall') { const y = Math.round(r.y); for (let i = 0; i < 12; i++) rr(ctx, x - Math.round((12 - i) / 3), y - 12 + i, Math.max(1, Math.round((12 - i) / 1.5)), 1, i < 3 ? '#4a3a2e' : '#6b5a4a'); rr(ctx, x - 3, y - 12, 1, 8, '#8a7a68'); return; }
  for (let i = 0; i < 5; i++) rr(ctx, x - 6 + i * 3 + (r.t % 5), FY - 2 - (r.t >> 1), 2, 2, '#8a7a68');
}
function boulderDraw(ctx, b) {
  const x = Math.round(b.x), y = FY - 8, a = b.x / 7;
  ell(ctx, x, y, 8, 8, '#4a3a2e'); ell(ctx, x, y, 7, 7, '#7a6a58'); ell(ctx, x - 2, y - 2, 4, 4, '#948470');
  for (let k = 0; k < 3; k++) rr(ctx, Math.round(x + Math.cos(a + k * 2.1) * 4), Math.round(y + Math.sin(a + k * 2.1) * 4), 2, 2, '#4a3a2e');
  rr(ctx, x - 5, FY - 1, 10, 1, 'rgba(0,0,0,0.3)');
}
function boxDraw(ctx, b) {
  rr(ctx, b.x, b.y, b.w, 14, '#6b4a2a'); rr(ctx, b.x + 1, b.y + 1, b.w - 2, 13, '#c9954c'); rr(ctx, b.x + 1, b.y + 1, b.w - 2, 2, '#e8c58a');
  rr(ctx, b.x + b.w / 2 - 1, b.y + 1, 2, 13, '#b3813f'); rr(ctx, b.x + 3, b.y + 7, 5, 3, '#fff3d0'); rr(ctx, b.x + 4, b.y + 8, 3, 1, '#6b4a2a'); rr(ctx, b.x + b.w - 7, b.y + 6, 4, 5, '#e8453c');
}
function vaseDraw(ctx, x, y) { x = Math.round(x); y = Math.round(y); rr(ctx, x - 4, y - 8, 8, 8, '#d9694a'); rr(ctx, x - 5, y - 10, 10, 3, '#e8805e'); rr(ctx, x - 3, y - 6, 2, 4, '#f2a58a'); rr(ctx, x - 1, y - 14, 2, 5, '#3f9a4a'); rr(ctx, x - 4, y - 13, 3, 3, '#ff8fa3'); rr(ctx, x + 2, y - 14, 3, 3, '#ffd84a'); rr(ctx, x, y - 11, 4, 2, '#4aa84e'); }
function sacheDraw(ctx, x, y, tick) { x = Math.round(x); y = Math.round(y - 2 - ((tick >> 4) & 1)); rr(ctx, x - 5, y - 8, 10, 10, '#2e3a4a'); rr(ctx, x - 4, y - 7, 8, 8, '#e8805e'); rr(ctx, x - 5, y - 9, 10, 2, '#9aa3ad'); ell(ctx, x, y - 3, 3, 2, '#ffd84a'); rr(ctx, x - 1, y - 4, 1, 1, '#3b2314'); rr(ctx, x + 1, y - 4, 1, 1, '#3b2314'); rr(ctx, x - 3, y - 7, 2, 1, '#fff'); }
function keyDraw(ctx, x, y, t) { x = Math.round(x); y = Math.round(y); ell(ctx, x - 4, y, 3, 3, '#a8761a'); ell(ctx, x - 4, y, 2, 2, '#ffd84a'); rr(ctx, x - 4, y, 1, 1, '#6b4a1a'); rr(ctx, x - 2, y - 1, 8, 2, '#ffd84a'); rr(ctx, x + 3, y + 1, 2, 3, '#ffd84a'); rr(ctx, x + 5, y + 1, 1, 2, '#ffd84a'); rr(ctx, x - 2, y - 1, 8, 1, '#fff3a0'); if ((t >> 3) & 1) { rr(ctx, x + 7, y - 4, 1, 3, '#fff'); rr(ctx, x + 6, y - 3, 3, 1, '#fff'); } }
const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
const heart = (ctx, x, y, full) => HEART.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '1') { ctx.fillStyle = full ? (j < 2 && i < 3 ? '#ff8a80' : '#e8453c') : '#2a1a2a'; ctx.fillRect(x + i, y + j, 1, 1); } });
const puff = new Map();
function puffed(cat, pose, tail) {
  const k = cat.id + pose + tail;
  if (!puff.has(k)) {
    const img = G.catSprite(cat, pose, tail), c = mk(20, 20), g = c.getContext('2d'), t = mk(16, 16), tg = t.getContext('2d');
    tg.drawImage(img, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = '#9a9ac4'; tg.fillRect(0, 0, 16, 16);
    [[-2, 0], [2, 0], [0, -2], [-1, -2], [1, -2], [-2, -1], [2, -1], [0, 1], [-1, -1], [1, -1]].forEach(([dx, dy]) => g.drawImage(t, 2 + dx, 2 + dy));
    g.drawImage(img, 2, 2); puff.set(k, c);
  }
  return puff.get(k);
}

/* ----- bebedouro (chefe): caixa prateada com torneira em L, sem rosto; fica vermelho e treme ao atacar ----- */
function drawBoss(ctx, B, tick) {
  const x = BX, y = FY - BH, dead = B.st === 'dead', tired = B.st === 'tired', hot = B.st === 'wind' || B.st === 'atk';
  const jx = hot ? ((tick >> 1) & 1 ? 1 : -1) : 0, flash = B.flash > 0 && (tick >> 1) & 1, bx = x + jx;
  const body = flash ? '#ffffff' : hot ? '#d9453a' : dead ? '#7b8590' : '#aeb8c3', hi = hot ? '#ff8f7f' : dead ? '#98a2ad' : '#dfe5ea', sh = hot ? '#9a2a22' : '#707a86';
  rr(ctx, bx - 1, FY - 1, BWID + 2, 2, '#4f5967');
  rr(ctx, bx, y + 1, BWID, BH - 1, body); rr(ctx, bx + 1, y, BWID - 2, 2, body);
  rr(ctx, bx + 1, y + 2, 3, BH - 3, hi); rr(ctx, bx + 9, y + 3, 1, BH - 4, hi); rr(ctx, bx + 15, y + 3, 1, BH - 4, hi); rr(ctx, bx + BWID - 3, y + 2, 3, BH - 2, sh); rr(ctx, bx, y + BH - 1, BWID, 1, sh);
  ell(ctx, bx + BWID / 2, y + 1, BWID / 2 - 1, 2, hi); ell(ctx, bx + BWID / 2, y + 1, BWID / 2 - 4, 1, dead ? '#5a6572' : '#6fc3ee'); if (!dead) rr(ctx, bx + 12 + ((tick >> 3) & 3), y + 1, 3, 1, '#e4f6ff');
  rr(ctx, bx + 3, y + 4, 3, 7, '#56606c'); rr(ctx, bx + 4, y + 5, 1, 5, '#cfe8f4'); rr(ctx, bx + 4, y + 6 + (tired ? 2 : 0) + (dead ? 2 : 0), 1, 2, '#e8453c');   // medidor com boia vermelha
  if (!dead) {                                                                                     // torneira em L
    const A = 'rgba(212,236,250,0.85)';
    rr(ctx, bx + 15, y - 9, 4, 9, A); rr(ctx, bx + 15, y - 9, 1, 9, '#fff'); rr(ctx, bx + 6, y - 10, 13, 3, A); rr(ctx, bx + 6, y - 10, 13, 1, '#fff'); rr(ctx, bx + 5, y - 10, 3, 6, A); rr(ctx, bx + 5, y - 10, 1, 6, '#fff');
    rr(ctx, bx + 14, y - 10, 1, 10, '#8fb0c8'); rr(ctx, bx + 19, y - 9, 1, 9, '#8fb0c8'); rr(ctx, bx + 5, y - 4, 3, 1, '#8fb0c8');
    if (!tired) for (let i = 0; i < 4; i++) rr(ctx, bx + 6 + (i & 1), y - 3 + ((tick * 2 + i * 3) % 12) * 0.5 | 0, 1, 2, i % 2 ? '#8fd8ff' : '#e4f6ff');
    else if ((tick >> 4) & 1) rr(ctx, bx + 6, y - 3 + ((tick >> 2) & 3), 1, 2, '#8fd8ff');
  }
  if (tired && !dead) for (let i = 0; i < 3; i++) { const a = tick / 9 + i * 2.1; rr(ctx, Math.round(bx + 12 + Math.cos(a) * 9), Math.round(y - 16 + Math.sin(a) * 3), 2, 2, '#ffd84a'); }
}
function drawLid() {                                                // torneira caída depois da derrota
  const x = BX - 16, y = FY;
  rr(ctx2(), x, y - 3, 13, 3, 'rgba(212,236,250,0.9)'); rr(ctx2(), x, y - 3, 13, 1, '#fff'); rr(ctx2(), x + 9, y - 9, 4, 7, 'rgba(212,236,250,0.9)'); rr(ctx2(), x + 9, y - 9, 1, 7, '#fff'); rr(ctx2(), x, y - 4, 2, 1, '#8fb0c8');
}
const ctx2 = () => sg;
const WP = [13, 13, 12, 11, 10, 9, 8, 8, 7, 6, 5, 5, 4, 3, 2, 1];   // perfil da onda (frente à esquerda)
function waveDraw(ctx, w, tick) {
  for (let i = 0; i < 16; i++) { const h = WP[i], x = Math.round(w.x) + i; rr(ctx, x, FY - h, 1, h, '#4aa3dc'); rr(ctx, x, FY - h, 1, 2, '#e4f6ff'); rr(ctx, x, FY - h + 2, 1, Math.max(0, h - 5), '#6fc3ee'); if ((i + (tick >> 2)) % 4 === 0) rr(ctx, x, FY - h - 1, 1, 1, '#fff'); }
}
const jetPos = (j, p) => ({ x: BX + 2 + (j.tx - BX - 2) * p, y: FY - 17 + (FY - 2 - (FY - 17)) * p - 62 * p * (1 - p) });
function jetDraw(ctx, j, tick) {
  if (j.st === 'fly') {
    for (let k = 0; k < 26; k++) { const p = j.p - k * 0.016; if (p < 0) break; const q = jetPos(j, p); rr(ctx, Math.round(q.x), Math.round(q.y), k < 3 ? 3 : 2, k < 3 ? 3 : 2, k % 3 === 0 ? '#e4f6ff' : '#5db3e8'); }
    const h = jetPos(j, j.p); ell(ctx, Math.round(h.x), Math.round(h.y), 3, 3, '#8fd8ff'); rr(ctx, Math.round(h.x) - 1, Math.round(h.y) - 1, 1, 1, '#fff');
  } else { const k = j.t; ell(ctx, Math.round(j.tx), FY - 1, 6 + k * 0.5, 2 + Math.min(3, k * 0.3), 'rgba(143,216,255,0.8)'); if (k < 10) rr(ctx, Math.round(j.tx) - 2, FY - 6 - k, 4, 6, '#8fd8ff'); }
}
function dropDraw(ctx, d) {
  if (d.st === 'warn') { const w = 3 + Math.min(9, d.t * 0.28); ell(ctx, Math.round(d.x), FY, w, 2, 'rgba(10,30,60,0.5)'); if ((d.t >> 2) & 1) ell(ctx, Math.round(d.x), FY, w - 2, 1, 'rgba(143,216,255,0.6)'); }
  else if (d.st === 'fall') { const x = Math.round(d.x), y = Math.round(d.y); ell(ctx, x, FY, 5, 2, 'rgba(10,30,60,0.5)'); ell(ctx, x, y - 4, 3, 4, '#4aa3dc'); rr(ctx, x, y - 10, 1, 3, '#4aa3dc'); rr(ctx, x - 1, y - 6, 1, 3, '#e4f6ff'); }
  else { const k = d.t; ell(ctx, Math.round(d.x), FY - 1, 4 + k * 0.4, 2, 'rgba(143,216,255,0.8)'); rr(ctx, Math.round(d.x) - 5 - (k >> 1), FY - 4 - (k >> 2), 2, 2, '#bfe9ff'); rr(ctx, Math.round(d.x) + 4 + (k >> 1), FY - 4 - (k >> 2), 2, 2, '#bfe9ff'); }
}

/* =====================  ÁUDIO  ===================== */
let actx = null;
function audio() { try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
function tone(type, f0, f1, dur, vol, delay) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.015); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const sfx = {
  jump: () => tone('square', 320, 640, 0.11, 0.1), meow: () => { tone('triangle', 600, 1020, 0.14, 0.2); tone('triangle', 1020, 480, 0.28, 0.18, 0.13); },
  treat: n => tone('triangle', 880 + (n % 6) * 90, 1320 + (n % 6) * 90, 0.09, 0.15), hurt: () => tone('sawtooth', 380, 70, 0.28, 0.2),
  moto: () => { tone('sawtooth', 70, 120, 0.9, 0.05); tone('sawtooth', 120, 60, 0.7, 0.04, 0.6); }, hiss: () => tone('sawtooth', 1900, 900, 0.3, 0.06),
  bonk: () => { tone('square', 220, 60, 0.18, 0.16); tone('triangle', 90, 50, 0.2, 0.2); }, crash: () => { tone('sawtooth', 300, 60, 0.3, 0.1); tone('square', 900, 200, 0.12, 0.08, 0.04); },
  warn: () => { tone('square', 440, 440, 0.08, 0.1); tone('square', 440, 440, 0.08, 0.1, 0.14); }, splash: () => tone('sine', 700, 180, 0.32, 0.14),
  flood: () => tone('sine', 140, 280, 0.9, 0.12), beam: () => tone('sawtooth', 1100, 260, 0.7, 0.1), clang: () => { tone('square', 760, 300, 0.12, 0.14); tone('triangle', 200, 90, 0.2, 0.18); },
  dig: () => tone('sawtooth', 130, 70, 0.06, 0.06), life: () => [660, 880, 1175].forEach((f, k) => tone('triangle', f, f, 0.1, 0.18, k * 0.08)),
  victory: () => {                                       // vinheta de vitória contra o bebedouro (~3 s)
    const N = [[523, 0, .13], [659, .14, .13], [784, .28, .13], [1047, .42, .17], [988, .64, .13], [1047, .8, .5], [784, 1.45, .13], [880, 1.6, .13], [988, 1.75, .13], [1047, 1.9, .13], [1319, 2.07, .95]];
    N.forEach(([fr, t0, d]) => { tone('triangle', fr, fr, d, 0.2, t0); tone('square', fr / 2, fr / 2, d, 0.05, t0); });
    [[784, 2.07], [1047, 2.07], [659, 2.07]].forEach(([fr, t0]) => tone('triangle', fr, fr, 0.95, 0.09, t0));
  },
  fanfare: () => [523, 659, 784, 1047].forEach((f, k) => tone('triangle', f, f, 0.14, 0.2, k * 0.11)), blip: () => tone('square', 700, 700, 0.03, 0.05),
  sad: () => [392, 330, 262].forEach((f, k) => tone('triangle', f, f * 0.96, 0.22, 0.18, k * 0.2)), flap: () => tone('triangle', 500, 700, 0.05, 0.05)
};

/* =====================  MOTOR  ===================== */
const stage = document.getElementById('stage'), sg = stage.getContext('2d'); sg.imageSmoothingEnabled = false;
const NEXT_PAGE = './fase4.html';
const GRAV = 0.28, MAXFALL = 5.2, JUMP = -4.7, RUN = 1.25, HW = 5, HH = 11;
const ENDTXT = 'Luna finalmente derrotou seu arqui-inimigo, o bebedouro de água. Mas o que será que ela vai fazer com essa chave? Isso, é um mistério que espero desvendar algum dia ...';
const INTRO = 'Os passeios de coleira da Luna são sempre um evento divertido, mas os melhores passeios são aqueles que ninguém ficou sabendo.';
const MSGS = { topeira: 'A topeira foi mais rápida que a Luna', bola: 'Alguém deixou a bola solta de novo', agua: 'Esse bebedouro não estava de brincadeira', lava: 'O geiser de lava não perdoou a Luna', pedra: 'A caverna não estava de brincadeira', espeto: 'Espetinho de gato não é um bom passeio' };

let mode = 'intro', tick = 0, S = null, fade = 0, introN = 0, deadT = 0, wipeT = 0, jumpHeld = false, bHeld = false, endN = 0;
const axis = { x: 0, y: 0 }, keys = new Set();

const BOSS_T0 = -140;
function newBoss() { return { hp: 8, max: 8, st: 'idle', t: BOSS_T0, atk: 0, last: 0, tx: 0, lock: false, flash: 0, water: 0, swatCD: 0 }; }
function newRun(skipCut) {
  layers(); MAPS.arena.solids = [{ x: 0, y: FY, w: AW, h: 20 }, { x: BX, y: FY - 60, w: BWID, h: 60 }];
  S = {
    map: 'yard', cat: { x: skipCut ? 40 : 200, y: FY, vx: 0, vy: 0, dir: skipCut ? 1 : -1, ground: true, coy: 0, inv: 0, lives: 3, lock: 0, bubble: null, step: 0, jt: 0, scare: 0 },
    butter: BUTTER.map(([x, y], i) => ({ x0: x, y0: y, ph: i * 1.3, col: i % 2, got: false, x, y })), got: 0, combo: 0,
    sache: { used: false }, potes: CPOTES.map(p => ({ ...p })), ckMid: false, vase: { st: 'sill', y: SILL.y, vy: 0 }, shout: 0,
    balls: [], ballT: 120, rocks: [], rockT: 40, boulders: [], bouT: 60, mo: { x: -40, dir: 1, on: false, scared: false, c: 0 }, motoDone: MOTO_TRIG.map(() => false),
    cmoles: CMOLES.map(m => ({ ...m, dir: 1 })), waves: [], drops: [], jets: [],
    bat: { x: BATP.x, y: BATP.y, st: 'sleep', t: 0, vx: 0 }, boss: newBoss(), mound: null, key: null, dig: 0,
    cam: 0, shake: 0, parts: [], floats: [], jbuf: 0, hint: null, deadBy: null, trans: null, cutT: 0, cutPh: 'run', bird: { x: 170, y: FY - 14 }, fence: 0, checkArena: false, checkCave: false
  };
  S.cam = Math.max(0, S.cat.x - 64); if (!skipCut) S.cam = 0;
}
let CK = { stage: 'yard', got: 0 };                           // checkpoint: onde recomeça e quantas borboletas já estavam guardadas
function startRun(skipCut) { CK = { stage: 'yard', got: 0 }; newRun(skipCut); mode = skipCut ? 'play' : 'cut'; fade = 30; }
function startCave() { newRun(true); S.map = 'cave'; S.checkCave = true; S.got = CK.got; S.cat.x = 24; S.bat.st = 'gone'; S.cat.y = FY; S.cam = 0; mode = 'play'; fade = 30; }
function startArena() { newRun(true); S.map = 'arena'; S.checkArena = true; S.got = CK.got; S.cat.x = 24; S.cat.y = FY; S.cam = 0; mode = 'play'; fade = 30; }
const M = () => MAPS[S.map];
function spark(x, y, col) { S.parts.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.4, t: 22, col }); }
function float(x, y, text) { S.floats.push({ x, y, text, t: 55 }); }

const hit = (c, r) => c.x + HW > r.x && c.x - HW < r.x + r.w && c.y > r.y && c.y - HH < r.y + r.h;
function moveCat(c) {
  const m = M();
  c.x += c.vx;
  for (const r of m.solids) if (hit(c, r)) { if (c.vx > 0) c.x = r.x - HW; else if (c.vx < 0) c.x = r.x + r.w + HW; c.vx = 0; }
  c.x = Math.min(m.W - HW - 2, Math.max(m.minX, c.x));
  c.vy = Math.min(MAXFALL, c.vy + GRAV); const prev = c.y; c.y += c.vy; c.ground = false;
  for (const r of m.solids) if (hit(c, r)) {
    if (c.vy > 0 && prev <= r.y + 0.01) { c.y = r.y; c.vy = 0; c.ground = true; }
    else if (c.vy < 0) { c.y = r.y + r.h + HH; c.vy = 0.3; }
  }
  for (const r of m.one) if (c.vy >= 0 && prev <= r.y + 0.01 && c.y >= r.y && c.x + HW - 1 > r.x && c.x - HW + 1 < r.x + r.w) { c.y = r.y; c.vy = 0; c.ground = true; }
}
const input = () => { let ax = axis.x; const kx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0); if (kx) ax = kx; return Math.abs(ax) < 0.18 ? 0 : ax; };
function hurt(srcX, why) {
  const c = S.cat; if (c.inv > 0) return;
  c.lives--; c.inv = 110; c.vy = -3.2; c.vx = (c.x < srcX ? -1 : 1) * 2.2; c.scare = 0; S.shake = 8; sfx.hurt(); S.deadBy = why;
  for (let i = 0; i < 6; i++) spark(c.x, c.y - 6, '#ff6b5a');
  if (c.lives <= 0) { mode = 'dead'; deadT = 0; sfx.sad(); }
}
function updateCat() {
  const c = S.cat, m = M(), ax = (c.lock > 0) ? 0 : input();
  const inMesh = S.map === 'cave' && c.x > MESH.x0 && c.x < MESH.x1;
  if (c.cl && !inMesh) { c.cl = false; c.vx = 0; c.vy = 0; }
  if (c.cl) {
    if (ax) c.dir = ax > 0 ? 1 : -1;
    const ay = Math.abs(axis.y) > 0.3 ? axis.y : (keys.has('down') ? 1 : 0) - (keys.has('up') ? 1 : 0);
    c.vx = ax * 0.9; c.x += c.vx; c.vy = 0; S.jbuf = 0; c.ground = false;
    c.y = Math.min(MESH.bot, Math.max(MESH.top, c.y + ay * 0.9)); c.step += Math.abs(c.vx) + Math.abs(ay) * 0.9;
    if (c.inv > 0) c.inv--; if (c.lock > 0) c.lock--; if (c.scare > 0) c.scare--; if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
    S.hint = null; return;
  }
    c.vx += (ax * RUN - c.vx) * (c.ground ? 0.3 : 0.16); if (!ax && c.ground) c.vx *= 0.7;
  if (ax) c.dir = ax > 0 ? 1 : -1;
  c.coy = c.ground ? 6 : Math.max(0, c.coy - 1); if (S.jbuf > 0) S.jbuf--;
  if (S.jbuf > 0 && c.lock <= 0 && c.coy > 0) { c.vy = JUMP; c.jt = 0; c.coy = 0; S.jbuf = 0; c.ground = false; sfx.jump(); }
  c.jt++; if (!jumpHeld && c.vy < -2 && c.jt >= 5) c.vy = -2;
  moveCat(c);
  if (c.ground) c.step += Math.abs(c.vx);
  if (c.inv > 0) c.inv--; if (c.lock > 0) c.lock--; if (c.scare > 0) c.scare--;
  if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
  if (S.map === 'yard') S.butter.forEach(b => { if (!b.got && Math.abs(c.x - b.x) < 8 && Math.abs(c.y - 6 - b.y) < 10) { b.got = true; S.got++; sfx.treat(S.combo++); for (let i = 0; i < 5; i++) spark(b.x, b.y, b.col ? '#ff8fd0' : '#ffd84a'); } });
  if (c.ground) S.combo = 0;
  S.hint = nearInteract(c);
}
/* ---------- interações (botão B) ---------- */
function nearInteract(c) {
  const b = S.boss;
  if (S.map === 'yard') {
    if (S.vase.st === 'sill' && Math.abs(c.x - VASE.x) < 16 && Math.abs(c.y - SILL.y) < 8) return 'vase';
    if (!S.sache.used && Math.abs(c.x - SACHE.x) < 14 && Math.abs(c.y - FY) < 8) return 'sache';
    if (Math.abs(c.x - HOLE.x) < 14 && c.y >= FY - 4) return 'hole';
  } else if (S.map === 'cave') { if (c.x > MESH.x0 && c.x < MESH.x1) return 'grab'; if (S.potes.some(p => !p.used && Math.abs(c.x - p.x) < 14 && Math.abs(c.y - p.y) < 8)) return 'sache2'; }
  else {
    if (b.st === 'tired' && Math.abs(c.x - (BX - 8)) < 20 && b.swatCD <= 0) return 'swat';
    if (S.mound && !S.mound.dug && Math.abs(c.x - S.mound.x) < 16) return 'mound';
  }
  return null;
}
function doTrans(cb) { S.trans = { t: 0, cb }; mode = 'trans'; }
function interact() {
  audio();
  if (mode !== 'play') { advance(); return; }
  const c = S.cat; if (c.lock > 0) return;
  if (c.cl) { if (c.x < LK.x0 + 2 || c.x > LK.x1 - 2) { c.cl = false; c.vy = 0; } return; }
  const what = nearInteract(c);
  if (what === 'grab') { c.cl = true; c.vy = 0; c.vx = 0; c.ground = false; sfx.dig(); return; }
  if (what === 'vase') { S.vase = { st: 'fall', y: SILL.y, vy: 0 }; c.lock = 18; c.dir = VASE.x >= c.x ? 1 : -1; c.bubble = { text: 'OPS!', t: 50 }; sfx.meow(); }
  else if (what === 'sache' || what === 'sache2') {
    const o = what === 'sache' ? S.sache : S.potes.find(p => !p.used && Math.abs(c.x - p.x) < 14);
    if (c.lives >= 3) { c.bubble = { text: 'VIDA CHEIA!', t: 50 }; sfx.meow(); } else { o.used = true; c.lives++; c.lock = 30; sfx.life(); float(c.x, c.y - 30, '+1 VIDA'); for (let i = 0; i < 8; i++) spark(c.x, c.y - 10, '#7be37a'); }
  }
  else if (what === 'hole') { c.lock = 40; c.vx = 0; c.bubble = { text: 'HMM...', t: 40 }; doTrans(() => { S.map = 'cave'; S.checkCave = true; CK = { stage: 'cave', got: S.got }; c.x = 24; c.y = FY; c.vx = c.vy = 0; c.dir = 1; c.lock = 0; c.bubble = null; S.cam = 0; }); }
  else if (what === 'swat') {
    const b = S.boss; b.hp--; b.flash = 16; b.swatCD = 28; c.lock = 10; if (b.hp > 0) { b.st = 'idle'; b.t = -20; } c.dir = 1; sfx.clang(); S.shake = 4; float(BX - 4, FY - 30, 'POW!');
    for (let i = 0; i < 8; i++) spark(BX, FY - 10 + i, '#bfe9ff');
    if (b.hp <= 0) { b.st = 'dead'; b.t = 0; S.waves = []; S.drops = []; S.jets = []; sfx.victory(); }
  }
  else if (what === 'mound') { S.mound.dug = true; S.dig = 1; c.lock = 95; c.dir = S.mound.x >= c.x ? 1 : -1; }
  else { c.bubble = { text: 'MIAU!', t: 50 }; sfx.meow(); }
}
function jumpPress() { audio(); jumpHeld = true; if (mode === 'play') { const c = S.cat; if (c.cl) { if (c.x < LK.x0 + 2 || c.x > LK.x1 - 2) { c.cl = false; c.vy = JUMP * 0.85; c.vx = c.dir * 1.2; c.jt = 0; sfx.jump(); } return; } S.jbuf = 7; } else advance(); }
function advance() {
  audio();
  if (mode === 'intro') { if (introN < INTRO.length) introN = INTRO.length; else { startRun(false); if (window.Musica) Musica.start(); } }
  else if (mode === 'dead') { if (deadT > 40) restart(); }
  else if (mode === 'end') { if (endN < ENDTXT.length) endN = ENDTXT.length; else window.location.href = window.ROTAS.menu; }
}
function restart() { if (CK.stage === 'arena') startArena(); else if (CK.stage === 'cave') startCave(); else { newRun(true); mode = 'play'; fade = 30; } }
function goNext() { if (NEXT_PAGE) window.location.href = NEXT_PAGE; }

/* ---------- mundo ---------- */
function updateYard() {
  const c = S.cat, mo = S.mo;
  // só 3 motos passam na rua, em pontos específicos do quintal: cada uma assusta a Luna uma vez
  if (!mo.on) { for (let i = 0; i < MOTO_TRIG.length; i++) if (!S.motoDone[i] && c.x > MOTO_TRIG[i]) { S.motoDone[i] = true; mo.on = true; mo.dir = i % 2 ? -1 : 1; mo.x = mo.dir > 0 ? -30 : 190; mo.scared = false; mo.c = i; sfx.moto(); break; } }
  else {
    mo.x += mo.dir * 2.3; if (mo.x < -40 || mo.x > 200) mo.on = false;
    if (!mo.scared && mode === 'play' && c.lock <= 0 && mo.x > 56 && mo.x < 104) { mo.scared = true; c.scare = 70; c.lock = 45; c.vx = 0; if (c.ground) { c.vy = -2.2; c.ground = false; } c.bubble = { text: '!', t: 45 }; sfx.hiss(); }
  }
  // borboletas
  S.butter.forEach(b => { b.x = b.x0 + Math.sin(tick * 0.03 + b.ph) * 16; b.y = b.y0 + Math.sin(tick * 0.05 + b.ph * 2) * 7; });
  // topeiras: monte mexendo, depois a topeira sai
  // bolas: aparecem na zona final
  if (c.x > 1120 && c.x < 1420 && --S.ballT <= 0) { S.ballT = 150 + Math.random() * 90 | 0; S.balls.push({ x: c.x + 100, y: FY, vx: -1.5, vy: 0 }); }
  S.balls.forEach(b => { b.x += b.vx; b.vy += 0.25; b.y += b.vy; if (b.y >= FY) { b.y = FY; b.vy = -3.1; } });
  S.balls = S.balls.filter(b => b.x > c.x - 140 && b.x > 0);
  // vaso
  const v = S.vase;
  if (v.st === 'fall') { v.vy += 0.3; v.y += v.vy; if (v.y >= FY) { v.y = FY; v.st = 'broken'; sfx.crash(); S.shout = 90; S.got += 5; float(VASE.x, FY - 26, '+5'); for (let i = 0; i < 14; i++) spark(VASE.x, FY - 4, i % 2 ? '#d9694a' : '#4aa84e'); } }
  if (S.shout > 0) S.shout--;
}
const moleSt = (i, t) => { const u = (t + i * 97) % 300; return u < 150 ? ['idle', u] : u < 220 ? ['mound', u - 150] : u < 280 ? ['up', u - 220] : ['idle', 0]; };
function updateCave() {
  const c = S.cat, b = S.bat; b.t++;
  S.cmoles.forEach(m => { m.x += m.dir * m.sp; if (m.x > m.b) { m.x = m.b; m.dir = -1; } if (m.x < m.a) { m.x = m.a; m.dir = 1; } });
  // estalactites: caem na zona, com sombra de aviso
  if (c.x > ZR.x0 - 20 && c.x < ZR.x1 + 20 && mode === 'play' && --S.rockT <= 0) { S.rockT = 62 + Math.random() * 30 | 0; S.rocks.push({ x: Math.min(ZR.x1, Math.max(ZR.x0, c.x + (Math.random() - 0.5) * 34)), y: 48, st: 'warn', t: 0 }); sfx.warn(); }
  S.rocks.forEach(r => { r.t++; if (r.st === 'warn') { if (r.t >= 34) { r.st = 'fall'; r.t = 0; } } else if (r.st === 'fall') { r.y += 4.6; if (r.y >= FY) { r.y = FY; r.st = 'crash'; r.t = 0; sfx.crash(); for (let i = 0; i < 6; i++) spark(r.x, FY - 3, '#8a7a68'); } } else if (r.t > 14) r.st = 'gone'; });
  S.rocks = S.rocks.filter(r => r.st !== 'gone');
  // pedras rolando
  if (c.x > BZ.x0 - 30 && c.x < BZ.x1 && mode === 'play' && --S.bouT <= 0) { S.bouT = 120 + Math.random() * 70 | 0; S.boulders.push({ x: c.x + 108 }); }
  S.boulders.forEach(o => { o.x -= 1.7; }); S.boulders = S.boulders.filter(o => o.x > c.x - 150 && o.x > 10);
  if (mode === 'play') {
    S.cmoles.forEach(m => { if (Math.abs(c.x - m.x) < 9 && c.y > FY - 8) hurt(m.x, 'topeira'); });
    const gh = geyH(tick), gu = tick % 150;
    if (Math.abs(c.x - GEY.x) < 130) { if (gu === 55) sfx.warn(); if (gu === 100) sfx.beam(); }
    if (gh > 3 && Math.abs(c.x - GEY.x) < 7 && c.y > FY - gh) hurt(GEY.x, 'lava');
    S.rocks.forEach(r => { if (r.st === 'fall' && Math.abs(c.x - r.x) < 6 && c.y > r.y - 12 && c.y - HH < r.y) hurt(r.x, 'pedra'); });
    S.boulders.forEach(o => { if (Math.abs(c.x - o.x) < 9 && c.y > FY - 13) hurt(o.x, 'pedra'); });
    if (c.x > SP.x0 + 1 && c.x < SP.x1 - 1 && c.y > FY - 4 && c.inv <= 0) { hurt((SP.x0 + SP.x1) / 2, 'espeto'); if (mode === 'play') { c.x = SP.x0 - 14; c.y = FY; c.vx = c.vy = 0; c.ground = true; } }
    lakeBlobs(tick).forEach(o => { if (o.hh > 3 && Math.abs(c.x - o.x) < 7 && c.y > o.y - 4 && c.y - HH < o.y + 4) hurt(o.x, 'lava'); });
    if (!c.cl && c.x > LK.x0 + 1 && c.x < LK.x1 - 1 && c.y > FY - 4 && c.inv <= 0) { hurt((LK.x0 + LK.x1) / 2, 'lava'); if (mode === 'play') { c.x = LK.x0 - 16; c.y = FY; c.vx = c.vy = 0; c.ground = true; } }
  }
  if (b.st === 'sleep' && c.x > b.x - 46) { b.st = 'talk'; b.t = 0; c.lock = 140; c.vx = 0; c.dir = 1; c.bubble = { text: 'VOCÊ É MEU IRMÃO?', t: 110 }; }
  else if (b.st === 'talk' && b.t > 112) { b.st = 'fly'; b.t = 0; b.vx = 0.4; sfx.flap(); }
  else if (b.st === 'fly') { b.vx = Math.min(2.4, b.vx + 0.03); b.x += b.vx; b.y -= 0.3; if ((b.t & 3) === 0) sfx.flap(); if (b.x > CW + 20 || b.y < -12) b.st = 'gone'; }
  if (c.x >= CW - 20 && mode === 'play') { doTrans(() => { S.map = 'arena'; S.checkArena = true; CK = { stage: 'arena', got: S.got }; c.x = 24; c.y = FY; c.vx = c.vy = 0; c.cl = false; c.dir = 1; S.cam = 0; c.lives = Math.max(c.lives, 3); S.boss.t = BOSS_T0; }); }
}
function updateBoss() {
  const b = S.boss, c = S.cat; b.t++; if (b.flash > 0) b.flash--; if (b.swatCD > 0) b.swatCD--;
  const fast = b.hp <= 4;
  S.waves.forEach(w => { w.x -= w.sp; }); S.waves = S.waves.filter(w => w.x > -20);
  S.drops.forEach(d => { d.t++; if (d.st === 'warn') { if (d.t >= 36) { d.st = 'fall'; d.t = 0; d.y = -12; } } else if (d.st === 'fall') { d.y += 4.2; if (d.y >= FY) { d.y = FY; d.st = 'splash'; d.t = 0; sfx.splash(); } } else if (d.t > 14) d.st = 'gone'; });
  S.drops = S.drops.filter(d => d.st !== 'gone');
  S.jets.forEach(j => { j.t++; if (j.st === 'fly') { j.p = Math.min(1, j.t / j.dur); if (j.p >= 1) { j.st = 'splash'; j.t = 0; sfx.splash(); } } else if (j.t > 16) j.st = 'gone'; });
  S.jets = S.jets.filter(j => j.st !== 'gone');
  const nDrops = fast ? 8 : 6;
  if (b.st === 'idle') { if (b.t > (fast ? 40 : 70)) { let a; do a = 1 + Math.floor(Math.random() * 3); while (a === b.last); b.atk = a; b.last = a; b.st = 'wind'; b.t = 0; sfx.warn(); } }
  else if (b.st === 'wind') {
    if (b.atk === 3 && b.t <= 36) b.tx = c.x;
    if (b.t >= (b.atk === 3 ? 56 : 36)) { b.st = 'atk'; b.t = 0; }
  } else if (b.st === 'atk') {
    if (b.atk === 1) {
      const N = fast ? 3 : 2, gap = fast ? 85 : 100;
      if ((b.t - 1) % gap === 0 && (b.t - 1) / gap < N) { S.waves.push({ x: BX - 16, sp: fast ? 1.9 : 1.6 }); sfx.flood(); }
      if (b.t > (N - 1) * gap + 3 && S.waves.length === 0) { b.st = 'tired'; b.t = 0; }
    } else if (b.atk === 2) {
      if (b.t % 22 === 1 && (b.t - 1) / 22 < nDrops) { const i = (b.t - 1) / 22; S.drops.push({ x: Math.min(BX - 12, Math.max(10, i % 2 === 0 ? c.x + (Math.random() - 0.5) * 12 : 14 + Math.random() * (BX - 36))), y: -12, st: 'warn', t: 0 }); sfx.warn(); }
      if (b.t > nDrops * 22 + 10 && S.drops.length === 0) { b.st = 'tired'; b.t = 0; }
    } else {
      if (b.t === 1) { S.jets.push({ tx: b.tx, t: 0, p: 0, dur: fast ? 48 : 56, st: 'fly' }); sfx.beam(); }
      if (fast && b.t === 44) { S.jets.push({ tx: c.x, t: 0, p: 0, dur: 48, st: 'fly' }); sfx.beam(); }
      if (b.t > (fast ? 46 : 2) && S.jets.length === 0) { b.st = 'tired'; b.t = 0; }
    }
  } else if (b.st === 'tired') { if (b.t > (fast ? 110 : 150)) { b.st = 'idle'; b.t = 0; } }
  else if (b.st === 'dead') { if (b.t === 100) { S.mound = { x: 250, dug: false }; MAPS.arena.solids = [{ x: 0, y: FY, w: AW, h: 20 }]; } }
  // dano
  if (c.inv <= 0 && mode === 'play') {
    S.waves.forEach(w => { for (const dx of [-3, 0, 3]) { const ix = Math.floor(c.x + dx - w.x); if (ix >= 0 && ix < 16 && c.y > FY - WP[ix]) { hurt(w.x + 8, 'agua'); break; } } });
    S.drops.forEach(d => { if (d.st === 'fall' && Math.abs(c.x - d.x) < 7 && c.y > d.y - 9 && c.y - HH < d.y) hurt(d.x, 'agua'); });
    S.jets.forEach(j => { if (j.st === 'fly') { const h = jetPos(j, j.p); if (Math.abs(c.x - h.x) < 6 && Math.abs(c.y - 6 - h.y) < 7) hurt(h.x, 'agua'); } else if (j.t < 10 && Math.abs(c.x - j.tx) < 12 && c.y > FY - 9) hurt(j.tx, 'agua'); });
  }
}
function updateMolesHazard() {
  const c = S.cat;
  MOLEX.forEach((x, i) => { const [st, u] = moleSt(i, tick); if (st === 'up' && u > 6 && u < 54 && Math.abs(c.x - x) < 9 && c.y > FY - 9) hurt(x, 'topeira'); });
  S.balls.forEach(b => { if (Math.abs(c.x - b.x) < 8 && c.y > b.y - 8 && c.y - HH < b.y) hurt(b.x, 'bola'); });
}
function updateWorld() {
  if (S.shake > 0) S.shake--;
  S.parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.t--; }); S.parts = S.parts.filter(p => p.t > 0);
  S.floats.forEach(f => { f.y -= 0.3; f.t--; }); S.floats = S.floats.filter(f => f.t > 0);
  if (S.map === 'yard') updateYard(); else if (S.map === 'cave') updateCave(); else updateBoss();
  // cavar o montinho: sai a chave
  if (S.dig > 0) {
    S.dig++; const m = S.mound; if (S.dig % 4 === 0) { sfx.dig(); for (let i = 0; i < 3; i++) S.parts.push({ x: m.x, y: FY - 3, vx: (Math.random() - 0.7) * 2, vy: -1.5 - Math.random(), t: 24, col: '#8a6a42' }); }
    if (S.dig === 80) { S.key = { x: m.x, y: FY - 4, vy: -3.4, t: 0 }; sfx.fanfare(); S.cat.bubble = { text: 'CHAVE!', t: 80 }; }
  }
  const k = S.key; if (k) { k.t++; k.vy += 0.12; k.y += k.vy; if (k.y > FY - 18 && k.vy > 0) { k.y = FY - 18; k.vy = 0; } }
}
function update() {
  tick++; if (fade > 0) fade--;
  if (window.Musica && S && mode !== 'intro') Musica.hold(S.map === 'arena' && S.boss && S.boss.st === 'dead' && S.boss.t < 200);   // silêncio durante a vinheta de vitória
  if (window.Musica && S && mode !== 'intro') Musica.track(S.map === 'arena' && S.boss && S.boss.st !== 'dead' ? 'boss_music' : S.map === 'cave' ? 'cave_music' : 'musica3');   // chefe: só na arena, com o bebedouro de pé · caverna: cave_music · resto: musica3
  if (mode === 'intro') { if (introN < INTRO.length && tick % 2 === 0) { introN++; if (introN % 3 === 0) sfx.blip(); } return; }
  if (mode === 'dead') { deadT++; return; }
  if (mode === 'end') { if (endN < ENDTXT.length && tick % 2 === 0) { endN++; if (endN % 3 === 0) sfx.blip(); } return; }
  if (mode === 'cut') { updateCut(); return; }
  if (mode === 'trans') {
    const t = S.trans; t.t++; if (t.t === 18) t.cb(); if (t.t >= 36) { S.trans = null; mode = 'play'; }
  } else if (mode === 'play') {
    updateCat(); updateWorld(); if (mode === 'play') { if (S.map === 'yard') updateMolesHazard(); }
    if (S.key && S.key.t > 150) { mode = 'wipe'; wipeT = 0; }
  } else if (mode === 'wipe') { updateWorld(); if (++wipeT > 70) { mode = 'end'; endN = 0; PROG.done(3); } }
  const free = S.map !== 'arena' || (S.boss.st === 'dead' && S.boss.t >= 100);
  const target = free ? Math.min(M().W - W, Math.max(0, S.cat.x - 64)) : 0;
  S.cam += (target - S.cam) * 0.12;
}
function updateCut() {
  const c = S.cat, b = S.bird; S.cutT++; S.cam = 0;
  if (S.fence > 0) S.fence--;
  if (S.cutPh === 'run') {
    c.dir = -1; c.x -= 1.45; c.vy += GRAV; c.y += c.vy; if (c.y >= FY) { c.y = FY; c.vy = 0; c.ground = true; if (S.cutT % 24 === 0) { c.vy = -3.3; c.ground = false; sfx.jump(); } }
    c.step += 1.45;
    if (b.x > 46 && S.cutT < 200) { b.x -= 1.75; b.y = FY - 15 - Math.abs(Math.sin(S.cutT * 0.14)) * 9; } else { b.x -= 1.5; b.y -= 1.7; }
    if (c.x <= 31) { c.x = 31; S.cutPh = 'bonk'; S.cutT = 0; S.fence = 28; sfx.bonk(); c.vy = -1.6; c.vx = 0; c.bubble = { text: 'AI!', t: 70 }; S.shake = 6; }
  } else {
    b.x -= 1.5; b.y -= 1.7; c.vy += GRAV; c.y += c.vy; if (c.y >= FY) { c.y = FY; c.vy = 0; c.ground = true; }
    if (c.bubble && --c.bubble.t <= 0) c.bubble = null; if (S.shake > 0) S.shake--;
    if (S.cutT > 80) { c.dir = 1; c.bubble = null; mode = 'play'; }
  }
}

/* ---------- desenho ---------- */
function bubble2(lines, cx, y, tx) {
  const w = Math.max(...lines.map(l => G.textWidth(l))) + 6, h = lines.length * 8 + 3, x = Math.round(cx - w / 2);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(x, y, w, h); sg.fillRect(x + 1, y - 1, w - 2, h + 2);
  sg.fillStyle = '#fff'; sg.fillRect(x + 1, y + 1, w - 2, h - 2); sg.fillRect(x + 2, y, w - 4, h);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(tx - 1, y + h + 1, 3, 1); sg.fillStyle = '#fff'; sg.fillRect(tx - 1, y + h, 3, 1); sg.fillRect(tx, y + h + 1, 1, 1);
  lines.forEach((l, i) => G.drawText(sg, l, x + 3, y + 3 + i * 8, '#1b2a3a'));
}
function bubble(text, cx, y) {
  const w = G.textWidth(text) + 6, x = Math.round(cx - w / 2);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(x, y, w, 11); sg.fillRect(x + 1, y - 1, w - 2, 13);
  sg.fillStyle = '#fff'; sg.fillRect(x + 1, y + 1, w - 2, 9); sg.fillRect(x + 2, y, w - 4, 11);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 1, y + 12, 3, 1); sg.fillStyle = '#fff'; sg.fillRect(cx - 1, y + 11, 3, 1); sg.fillRect(cx, y + 12, 1, 1);
  G.drawText(sg, text, x + 3, y + 3, '#1b2a3a');
}
const center = (s, y, col, k = 1, out) => { const x = Math.round((W - G.textWidth(s, k)) / 2); out ? G.drawTextOutlined(sg, s, x, y, col, out, k) : G.drawText(sg, s, x, y, col, k); };
function drawCatSprite(cat, x, y, dir, pose, tail, puffedUp) {
  const px = Math.round(x), py = Math.round(y), img = puffedUp ? puffed(cat, pose, tail) : G.catSprite(cat, pose, tail), o = puffedUp ? 10 : 8, oy = puffedUp ? 18 : 16;
  sg.fillStyle = 'rgba(0,0,0,0.18)'; sg.fillRect(px - 5, py - 1, 10, 1);
  if (dir < 0) { sg.save(); sg.translate(px, 0); sg.scale(-1, 1); sg.drawImage(img, -o, py - oy); sg.restore(); } else sg.drawImage(img, px - o, py - oy);
}
function drawBBadge(x, y) { G.disc(sg, x, y, 5, '#1b2a3a'); G.disc(sg, x, y, 4, '#3f7fd4'); G.drawText(sg, 'B', x - 1, y - 2, '#fff'); }
function drawFence(x, shake) {
  const ox = shake > 0 ? ((shake >> 1) & 1 ? 2 : -1) : 0, top = FY - 40;
  sg.fillStyle = 'rgba(170,180,190,0.85)';
  for (let j = top; j < FY + 4; j++) for (let i = 0; i < 26; i++) if ((i + j) % 6 === 0 || (i - j + 600) % 6 === 0) sg.fillRect(x - 2 + i + ox, j, 1, 1);
  rr(sg, x - 3, top - 3, 3, FY + 8 - top, '#6b7480'); rr(sg, x - 3 + ox, top - 2, 30, 2, '#8d96a3'); rr(sg, x + 23, top - 3, 3, FY + 8 - top, '#6b7480');
}
function drawOutdoor(Lr, cam, passing) {
  sg.fillStyle = '#9fd0f2'; sg.fillRect(0, 0, W, 112); sg.fillStyle = '#b9e0f8'; sg.fillRect(0, 0, W, 34);
  for (let i = 0; i < 3; i++) { const cx = ((i * 80 - tick * 0.05 - cam * 0.1) % 220 + 220) % 220 - 30; ell(sg, cx, 12 + i * 10, 14, 4, '#fff'); ell(sg, cx + 8, 10 + i * 10, 9, 3, '#fff'); }
  sg.drawImage(Lr.far, Math.round(cam * 0.3), 0, W, 76, 0, 0, W, 76);
  sg.drawImage(Lr.street, Math.round(cam * 0.6), 0, W, 40, 0, 62, W, 40);
  if (passing && S.mo.on) {
    const mo = S.mo, cols = [['#d94f4f', '#8f2a2a'], ['#3f7fd4', '#234f8a'], ['#f2b63a', '#a8761a']][mo.c];
    sg.save(); if (mo.dir < 0) { sg.translate(Math.round(mo.x) * 2 + 26, 0); sg.scale(-1, 1); } moto(sg, mo.x, 92, cols, tick, 0, false); moto(sg, mo.x, 92, cols, tick, 0, true); sg.restore();
    rr(sg, Math.round(mo.x) + (mo.dir > 0 ? -10 : 28), 87, 6, 1, 'rgba(255,255,255,0.35)');
  }
  sg.drawImage(Lr.rail, Math.round(cam * 0.85), 0, W, 22, 0, 90, W, 22);
}
function drawPlay() {
  const cam = Math.round(S.cam), sx = S.shake > 0 ? ((tick & 1) ? 1 : -1) : 0, c = S.cat, tail = ((tick / 22) | 0) % 2 ? 'A' : 'B';
  if (S.map === 'cave') { sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H); sg.save(); sg.translate(-cam + sx, 0); sg.drawImage(worldBg.cave, 0, 0); }
  else {
    drawOutdoor(S.map === 'yard' ? LAY : LAYA, cam, S.map === 'yard');
    sg.save(); sg.translate(-cam + sx, 0); sg.drawImage(worldBg[S.map], 0, 0);
  }
  if (S.map === 'yard') {
    drawFence(6, S.fence);
    // janelinha: grito do morador
    if (S.shout > 0) G.drawTextOutlined(sg, 'QUEM FOI?!', SILL.x - 4, 40 - (S.shout > 70 ? 0 : 0), '#fff', '#a83a3a');
    MOLEX.forEach((x, i) => { if (Math.abs(x - c.x) < 130) { const [st, u] = moleSt(i, tick); moleDraw(sg, x, st, u, tick); } });
    boxDraw(sg, BOX);
    { const [ms] = moleSt(0, tick); if (ms !== 'idle' && Math.abs(c.x - MOLEX[0]) < 56) drawTag(sg, MOLEX[0], FY - 42, 'TOPEIRA'); }
    if (S.vase.st === 'sill') vaseDraw(sg, VASE.x, SILL.y); else if (S.vase.st === 'fall') vaseDraw(sg, VASE.x, S.vase.y);
    if (!S.sache.used) ratDraw(sg, SACHE.x, FY, tick);
    S.butter.forEach(b => { if (!b.got && Math.abs(b.x - c.x) < 110) butterfly(sg, b.x, b.y, tick, b.col); });
    if (!S.sache.used && Math.abs(c.x - SACHE.x) < 46) drawTag(sg, SACHE.x, FY - 40, 'RATINHO DE PANO');
    S.balls.forEach(b => ballDraw(sg, b, tick));
    if (mode === 'cut') birdDraw(sg, S.bird.x, S.bird.y, tick);
  } else if (S.map === 'cave') {
    lakeDraw(sg, tick); geyDraw(sg, tick);
    S.potes.forEach(p => { if (!p.used) ratDraw(sg, p.x, p.y, tick); });
    S.rocks.forEach(r => rockDraw(sg, r)); S.boulders.forEach(o => boulderDraw(sg, o));
    S.cmoles.forEach(m => caveMole(sg, m.x, m.dir, tick));
    const b = S.bat; if (b.st !== 'gone') batDraw(sg, b.x, b.y, b.st === 'fly' ? 'fly' : 'sleep', tick);
    if (b.st === 'talk' && b.t > 70) { b.x += ((tick >> 1) & 1) ? 0.3 : -0.3; }
  } else {
    const B = S.boss;
    if (B.st === 'idle' && B.t > BOSS_T0 + 6 && B.t < -24) bubble2(['ENFIM, NOS ENCONTRAMOS', 'NOVAMENTE'], 96, FY - 52, BX + 12);
    if (B.st === 'dead') drawLid();
    if (!(B.st === 'dead' && B.t < 100 && (tick >> 2) & 1)) drawBoss(sg, B, tick);
    if (B.st === 'wind' && B.atk === 3) { const lk = B.t > 36 ? ((tick >> 1) & 1) : 1; if (lk) { ell(sg, Math.round(B.tx), FY, 12, 3, 'rgba(143,216,255,0.55)'); ell(sg, Math.round(B.tx), FY, 7, 1, 'rgba(228,246,255,0.9)'); } }
    S.waves.forEach(w => waveDraw(sg, w, tick)); S.drops.forEach(d => dropDraw(sg, d)); S.jets.forEach(j => jetDraw(sg, j, tick));
    if (S.mound) { const m = S.mound; ell(sg, m.x, FY - 1, 14, 7, '#6b4a2a'); ell(sg, m.x, FY - 3, 11, 5, '#8a6a42'); ell(sg, m.x - 3, FY - 5, 4, 2, '#a98a5e'); if (m.dug) ell(sg, m.x, FY - 1, 9, 3, '#3a2616'); }
    if (S.key) keyDraw(sg, S.key.x, S.key.y, tick);
  }
  // Luna
  const air = !c.ground, pose = mode === 'dead' ? 'lie' : c.cl ? ((c.step / 5 | 0) % 2 ? 'up1' : 'up0') : air ? (c.vy < 0 ? 'w1' : 'w2') : Math.abs(c.vx) > 0.2 ? ((c.step / 5 | 0) % 2 ? 'w1' : 'w2') : 'stand';
  const dig = S.dig > 0 && S.dig < 80, bob = dig ? ((tick >> 2) & 1) : 0;
  if (!(c.inv > 0 && (tick >> 2) & 1)) drawCatSprite(LUNA, c.x, c.y + bob, c.dir, dig ? 'stand' : pose, tail, c.scare > 0);
  if (S.map === 'yard' && S.vase.st !== 'sill') { /* vaso caindo na frente */ }
  if (c.bubble) bubble(c.bubble.text, Math.round(Math.min(Math.max(c.x, 44), M().W - 44)), Math.round(c.y) - 38);
  else if (S.hint && c.lock <= 0 && mode === 'play') drawBBadge(Math.round(c.x) + 12, Math.round(c.y) - 24 - ((tick >> 4) & 1));
  S.parts.forEach(p => { sg.fillStyle = p.col; sg.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
  S.floats.forEach(f => G.drawTextOutlined(sg, f.text, Math.round(f.x - G.textWidth(f.text) / 2), Math.round(f.y), '#fff', '#1b2a3a'));
  sg.restore();
  if (mode !== 'cut') {
    for (let i = 0; i < 3; i++) heart(sg, 5 + i * 9, 5, i < c.lives);
    butterfly(sg, W - 31, 9, 0, 0); G.drawTextOutlined(sg, 'x' + String(S.got).padStart(2, '0'), W - 26, 5, '#fff', '#1b2a3a');
    if (S.map === 'arena' && S.boss.st === 'dead' && S.boss.t >= 100 && S.mound && !S.mound.dug && S.cat.x < 200 && (tick >> 4) & 1) { for (let i = 0; i < 5; i++) rr(sg, 146 + i, 70 - (4 - i), 1, 1 + (4 - i) * 2, '#ffd84a'); rr(sg, 138, 69, 8, 2, '#ffd84a'); }
    if (S.map === 'arena') {
      const B = S.boss; G.drawTextOutlined(sg, 'BEBEDOURO', 40, 14, '#fff', '#1b2a3a'); rr(sg, 39, 22, 82, 6, '#1b2a3a'); rr(sg, 40, 23, 80, 4, '#4a1a1a');
      const w = Math.round(80 * Math.max(0, B.hp) / B.max); rr(sg, 40, 23, w, 4, '#e8453c'); rr(sg, 40, 23, w, 1, '#ff8a80');
    }
  }
}
function button(x, y, w, label, hot) {
  sg.fillStyle = '#3b2314'; sg.fillRect(x - 1, y - 1, w + 2, 16); sg.fillStyle = hot ? '#d9984f' : '#c98a4a'; sg.fillRect(x, y, w, 14); sg.fillStyle = '#e8b676'; sg.fillRect(x, y, w, 1);
  sg.fillStyle = '#6b3f1c'; sg.fillRect(x, y + 13, w, 1); G.drawText(sg, label, x + Math.round((w - G.textWidth(label)) / 2), y + 5, '#fff6d8');
}
const BTN = { restart: { x: 14, y: 108, w: 62 }, dmenu: { x: 84, y: 108, w: 62 }, next: { x: 24, y: 98, w: 112 }, again: { x: 14, y: 118, w: 62 }, menu: { x: 84, y: 118, w: 62 } };
function drawIntro() {
  sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H);
  const full = G.wrapText(INTRO.toUpperCase(), 33); let used = 0;
  full.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, introN - used)); used += ln.length + 1; if (part) G.drawText(sg, part, 14, 30 + i * 9, '#f4ecd8'); });
  if (introN >= INTRO.length && (tick >> 5) % 2 === 0) center('APERTE A OU B PARA COMEÇAR', 126, '#ffd84a');
}
function drawDead() {
  drawPlay(); const a = Math.min(0.78, deadT / 30 * 0.78); sg.fillStyle = 'rgba(8,10,16,' + a + ')'; sg.fillRect(0, 0, W, H);
  if (deadT < 20) return;
  G.wrapText((MSGS[S.deadBy] || MSGS.topeira).toUpperCase(), 30).forEach((ln, i) => center(ln, 40 + i * 10, '#ffe9a8'));
  if (S.checkArena) center('RECOMEÇA NA LUTA', 82, '#bfe9ff'); else if (S.checkCave) center('RECOMEÇA NA TOCA', 82, '#bfe9ff');
  if (deadT > 40) { button(BTN.restart.x, BTN.restart.y, BTN.restart.w, 'REINICIAR', (tick >> 4) & 1); button(BTN.dmenu.x, BTN.dmenu.y, BTN.dmenu.w, 'MENU', 0); }
}
function drawEnd() {
  sg.fillStyle = '#0f1722'; sg.fillRect(0, 0, W, H);
  center('FIM', 8, '#ffd84a', 2, '#6b3f1c');
  drawCatSprite(LUNA, 54, 48, 1, 'stand', 'A'); keyDraw(sg, 76, 38, tick);
  let used = 0; G.wrapText(ENDTXT.toUpperCase(), 33).forEach((ln, i) => { const part = ln.slice(0, Math.max(0, endN - used)); used += ln.length + 1; if (part) G.drawText(sg, part, 14, 58 + i * 9, '#f4ecd8'); });
  if (endN >= ENDTXT.length) { center('BORBOLETAS ' + S.got + '/' + TOTAL, 118, '#fff'); if ((tick >> 5) % 2 === 0) center('TOQUE PARA VOLTAR AO MENU', 132, '#ffd84a'); }
}
function render() {
  layers();
  if (mode === 'intro') drawIntro();
  else if (mode === 'end') drawEnd();
  else if (mode === 'dead') drawDead();
  else {
    drawPlay();
    if (mode === 'trans') { const t = S.trans.t, a = t < 18 ? t / 18 : (36 - t) / 18; sg.fillStyle = 'rgba(0,0,0,' + Math.min(1, Math.max(0, a)) + ')'; sg.fillRect(0, 0, W, H); }
    if (mode === 'wipe') { const k = S.key, r = Math.max(0, 140 - wipeT * 2.1), px = Math.round(k.x - S.cam), py = Math.round(k.y); sg.save(); sg.beginPath(); sg.rect(0, 0, W, H); sg.arc(px, py, r, 0, Math.PI * 2, true); sg.fillStyle = '#000'; sg.fill('evenodd'); sg.restore(); }
  }
  if (fade > 0) { sg.fillStyle = 'rgba(0,0,0,' + fade / 30 + ')'; sg.fillRect(0, 0, W, H); }
}

/* ---------- entrada ---------- */
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); audio();
  const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  const inB = b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + 15;
  if (mode === 'dead' && deadT > 40 && inB(BTN.restart)) restart();
  else if (mode === 'dead' && deadT > 40 && inB(BTN.dmenu)) window.location.href = window.ROTAS.menu;
  else if (mode === 'end') advance();
  else if (mode === 'intro') advance();
});
const stick = document.getElementById('stick'), knob = document.getElementById('knob'), ring = document.getElementById('ring');
let stickId = null;
function setStick(e) {
  const r = stick.getBoundingClientRect(), R = r.width / 2 - r.width * 0.19;
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const len = Math.hypot(dx, dy), m = Math.min(1, len / R);
  if (len > 0) { dx = dx / len * m; dy = dy / len * m; }
  axis.x = m < 0.18 ? 0 : dx; axis.y = m < 0.18 ? 0 : dy;
  knob.style.transform = 'translate(' + (dx * R) + 'px,' + (dy * R) + 'px)';
  if (m >= 0.18) ring.style.transform = 'rotate(' + (Math.atan2(dy, dx) * 180 / Math.PI + 90) + 'deg)';
}
stick.addEventListener('pointerdown', e => { e.preventDefault(); stickId = e.pointerId; try { stick.setPointerCapture(e.pointerId); } catch (_) {} stick.classList.add('active'); setStick(e); audio(); });
stick.addEventListener('pointermove', e => { if (e.pointerId === stickId) setStick(e); });
const release = e => { if (e.pointerId !== stickId) return; stickId = null; axis.x = axis.y = 0; knob.style.transform = ''; stick.classList.remove('active'); };
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => stick.addEventListener(ev, release));
function bindBtn(id, down, up) {
  const el = document.getElementById(id), off = () => { el.classList.remove('down'); if (up) up(); };
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('down'); down(); });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, off));
}
bindBtn('btnA', jumpPress, () => { jumpHeld = false; }); bindBtn('btnB', () => { bHeld = true; interact(); }, () => { bHeld = false; });
const MAP = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down' };
addEventListener('keydown', e => {
  if (MAP[e.key]) keys.add(MAP[e.key]);
  else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { if (e.key !== ' ') keys.add('up'); if (!e.repeat && !(S.cat.cl && e.key !== ' ')) jumpPress(); }
  else if (e.key === 'e' || e.key === 'Enter' || e.key === 'x' || e.key === 'b') { if (!e.repeat) { bHeld = true; interact(); } }
  else return;
  e.preventDefault();
});
addEventListener('keyup', e => { if (MAP[e.key]) keys.delete(MAP[e.key]); if (e.key === 'ArrowUp' || e.key === 'w') keys.delete('up'); if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') jumpHeld = false; if (e.key === 'e' || e.key === 'Enter' || e.key === 'x' || e.key === 'b') bHeld = false; });
['gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

newRun(false);
G.game = { WP, jetPos, axis, keys, get S() { return S; }, get mode() { return mode; }, set mode(v) { mode = v; }, get tick() { return tick; }, update, interact, jumpPress, release: () => { jumpHeld = false; }, startRun, startArena, newRun, setIntro: n => { introN = n; }, TOTAL, moleSt, MOLEX, MAPS, BX, FY, SILL, VASE, HOLE, hurt, enter: id => { S.map = id; }, GEY, geyH, LK, MESH, SP, ZR, BZ, VINES, CMOLES, CPOTES, MOTO_TRIG, BOX, BATP, startCave, restart, get CK() { return CK; }, BLD };

let last = 0, acc = 0;
function frame(t) { acc += Math.min(100, t - last); last = t; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } render(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
})();
