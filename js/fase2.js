/* fase2.js - Fase 2: a Tina desce a gatificação até o tapete onde a Luna está presa.
   Dados do nível + arte + motor (mesmos botões da fase 1: A pula, B interage). Depende de sprites.js */
(function () {
'use strict';
const G = window.G, W = 160, H = 144, { mk, ell } = G;
const rr = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };

/* =====================  DADOS DO NÍVEL  ===================== */
// cada linha: [tipo, folga horizontal, descida, largura, amplitude]
// S = fixa · L = solta (o João instalou mal) · H = vai e volta na horizontal · V = sobe e desce
const ROWS = [
  ['S', 14, 22, 28], ['S', 12, 24, 32], ['L', 12, 26, 32], ['S', 14, 22, 28], ['H', 10, 26, 34, 22],
  ['S', 14, 30, 40], ['L', 10, 28, 30], ['V', 12, 20, 34, 14], ['S', 14, 36, 40], ['S', 6, 24, 28],
  ['H', 8, 30, 34, 24], ['S', 12, 26, 30], ['L', 10, 44, 32], ['S', 12, 22, 30], ['V', 12, 26, 34, 16],
  ['S', 10, 34, 420],
  ['S', 14, 30, 36], ['L', 10, 28, 30], ['H', 6, 28, 30, 26], ['S', 12, 40, 36], ['S', 10, 24, 28],
  ['L', 12, 26, 30], ['V', 10, 30, 34, 18], ['S', 14, 22, 32], ['H', 8, 28, 34, 22], ['S', 12, 34, 30],
  ['L', 10, 26, 30], ['S', 14, 30, 32], ['H', 8, 26, 32, 20], ['S', 14, 30, 40]
];
const plats = [{ id: 0, k: 'S', x: 10, y: 50, w: 34, amp: 0 }];
ROWS.forEach(([k, dx, dy, w, amp], i) => {
  const p = plats[plats.length - 1];
  plats.push({ id: i + 1, k, x: p.x + p.w + dx, y: p.y + dy, w, amp: amp || 0 });
});
const LONGI = 16, LP = plats[LONGI];                         // plataforma reta bem grande: ratos num avião jogam queijo
const lastP = plats[plats.length - 1];
const FY = lastP.y + 146;                                   // chão
const POST = { x: lastP.x + lastP.w + 6, y1: lastP.y - 6, y2: FY };
const RUG = { x: POST.x + 22, w: 104 }; RUG.cx = RUG.x + RUG.w / 2;
const CHAIR = { cx: RUG.x + RUG.w + 32 };
const WW = RUG.x + RUG.w + 60, HH = FY + 16;
plats.forEach((p, i) => { p.x0 = p.x; p.y0 = p.y; p.sp = 0.016 + (i % 3) * 0.002; p.ph = i * 1.7; });

const stat = plats.filter(p => p.k === 'S');
const CATNIP = [9, 24].map(i => ({ x: Math.round(plats[i].x + plats[i].w / 2), y: plats[i].y }));
const FEATHER = [6, 17].map(i => ({ x: Math.round(plats[i].x + plats[i].w / 2), y: plats[i].y }));
// petiscos: sobre algumas plataformas e no ar nos saltos grandes
const treats = [];
plats.forEach((p, i) => {
  if (i > 0 && i % 2 === 1) treats.push([Math.round(p.x0 + p.w / 2) + ([9, 24, 6, 17].includes(i) ? 13 : 0), Math.round(p.y0 - (p.k === 'V' ? p.amp : 0) - 14)]);
  const n = plats[i + 1];
  if (n && n.y - p.y >= 34) treats.push([Math.round((p.x + p.w + n.x0) / 2), Math.round((p.y + n.y) / 2 - 4)]);
});
for (let k = 0; k < 7; k++) treats.push([LP.x + 40 + k * 55, LP.y - (k % 2 ? 34 : 14)]);   // petiscos ao longo da reta
const FASE2 = G.FASE2 = { CHAIR, W: WW, H: HH, FY, plats, POST, RUG, CATNIP, FEATHER, treats, start: { x: 27, y: 50 }, FALL: 72 };
const TOTAL = treats.length + FEATHER.length * 3;

/* =====================  ARTE  ===================== */
const bg = mk(WW, HH);
(function () {
  const c = bg.getContext('2d');
  rr(c, 0, 0, WW, HH, '#c9d8c5');
  for (let x = 0; x < WW; x += 16) rr(c, x, 0, 8, HH, '#c2d2bf');
  for (let x = 0; x < WW; x += 16) for (let y = 6; y < FY; y += 24) rr(c, x + 3, y, 2, 2, '#b5c8b2');
  // rodapé
  rr(c, 0, FY - 8, WW, 8, '#f1ead8'); rr(c, 0, FY - 8, WW, 1, '#fff'); rr(c, 0, FY - 1, WW, 1, '#cfc6b0');
  // janelas, quadros e plantas espalhados pela parede
  let n = 0;
  for (let y = 30; y < FY - 110; y += 150) {
    for (let x = 90 + (n % 2) * 110; x < WW - 60; x += 235) {
      rr(c, x - 2, y - 2, 36, 52, '#8a6b45'); rr(c, x, y, 32, 48, '#9fd6ff'); rr(c, x, y, 32, 14, '#c3e6ff');
      rr(c, x + 15, y, 2, 48, '#8a6b45'); rr(c, x, y + 22, 32, 2, '#8a6b45'); rr(c, x + 4, y + 6, 8, 3, '#fff'); rr(c, x + 20, y + 30, 8, 3, '#fff');
      rr(c, x - 7, y - 4, 7, 56, '#d97b7b'); rr(c, x + 32, y - 4, 7, 56, '#d97b7b'); rr(c, x - 7, y - 4, 2, 56, '#e99a9a'); rr(c, x + 32, y - 4, 2, 56, '#e99a9a');
      rr(c, x - 9, y - 6, 50, 3, '#6b3f1c');
    }
    n++;
  }
  for (let y = 70; y < FY - 90; y += 150) for (let x = 40 + (y / 150 | 0) % 2 * 90; x < WW - 40; x += 235) {
    rr(c, x, y, 22, 17, '#6b3f1c'); rr(c, x + 1, y + 1, 20, 15, '#f4ecd8'); rr(c, x + 3, y + 3, 16, 11, ['#f2994a', '#9ca3ad', '#3d3d4d'][(x / 235 | 0) % 3]);
    rr(c, x + 6, y + 5, 3, 3, '#f4ecd8'); rr(c, x + 13, y + 5, 3, 3, '#f4ecd8'); rr(c, x + 9, y + 9, 4, 2, '#ff8fa3');
  }
  // postes de sisal da gatificação (fundo): descem até o chão a cada 4 plataformas fixas
  stat.forEach((p, i) => {
    if (i % 3 !== 0) return;
    const px = Math.round(p.x + p.w / 2) - 4;
    rr(c, px, p.y + 3, 8, FY - p.y - 3, '#a98b5e');
    for (let y = p.y + 4; y < FY - 8; y += 3) rr(c, px, y, 8, 1, y % 6 === 4 ? '#8a6e45' : '#c4a674');
    rr(c, px - 4, FY - 5, 16, 5, '#6b4a2a'); rr(c, px - 4, FY - 5, 16, 1, '#8a6a42');
  });
  // chão de tábuas
  rr(c, 0, FY, WW, HH - FY, '#b98a56');
  for (let x = 0; x < WW; x += 36) rr(c, x, FY, 1, HH - FY, '#9a7040');
  rr(c, 0, FY, WW, 2, '#d5a96c'); rr(c, 0, FY + 8, WW, 1, '#a07848');
})();

function treatSprite(ctx, x, y, t) {
  const bx = Math.round(x), by = Math.round(y + Math.sin(t / 14 + x) * 1.5);
  ctx.fillStyle = '#7a4a10'; ctx.fillRect(bx - 8, by - 3, 1, 7); ctx.fillRect(bx - 7, by - 2, 1, 5); ctx.fillRect(bx - 6, by - 1, 1, 3);
  ctx.fillStyle = '#ffa51e'; ctx.fillRect(bx - 7, by - 1, 1, 3); ctx.fillRect(bx - 6, by, 1, 1);
  ell(ctx, bx + 1, by, 5, 3, '#7a4a10'); ell(ctx, bx + 1, by, 4, 2, '#ffc83a');
  ctx.fillStyle = '#fff0a8'; ctx.fillRect(bx - 1, by + 1, 4, 1); ctx.fillStyle = '#ffa51e'; ctx.fillRect(bx, by - 3, 3, 1);
  ctx.fillStyle = '#fff'; ctx.fillRect(bx + 3, by - 1, 2, 2); ctx.fillStyle = '#3b2314'; ctx.fillRect(bx + 4, by - 1, 1, 1);
}
const HEART = ['0110110', '1111111', '1111111', '0111110', '0011100', '0001000'];
const heart = (ctx, x, y, full) => HEART.forEach((r, j) => { for (let i = 0; i < 7; i++) if (r[i] === '1') { ctx.fillStyle = full ? (j < 2 && i < 3 ? '#ff8a80' : '#e8453c') : '#2a1a2a'; ctx.fillRect(x + i, y + j, 1, 1); } });

function drawPlat(ctx, p, tick) {
  if (p.k === 'L' && p.st === 'gone') return;
  if (p.k === 'L' && p.st === 'back' && (tick >> 2) & 1) return;
  let x = Math.round(p.x), y = Math.round(p.y); const w = p.w;
  if (p.k === 'L') {                                        // prateleira mal instalada
    if (p.st === 'shake') { x += ((tick >> 1) & 1) ? 1 : -1; y += ((tick >> 2) & 1); }
    const tilt = p.st === 'fall' ? 2 : p.st === 'shake' ? 1 : 0;
    rr(ctx, x, y, w, 4, '#6b3f1c'); rr(ctx, x + 1, y + 1, w - 2, 2, '#c4743f'); rr(ctx, x + 1, y, w - 2, 1, '#e39a5c');
    rr(ctx, x + 3, y + 4, 2, 5 + tilt, '#4b4b55'); rr(ctx, x + w - 5, y + 4, 2, 3, '#4b4b55');      // parafuso torto
    rr(ctx, x + 2, y + 3, 4, 1, '#9a9aa6'); rr(ctx, x + Math.round(w / 2), y + 1, 1, 3, '#6b3f1c'); rr(ctx, x + Math.round(w / 2) + 1, y + 2, 2, 1, '#6b3f1c');
    return;
  }
  if (p.k === 'H' || p.k === 'V') {                         // almofada em trilho
    rr(ctx, x, y, w, 6, '#7a2f48'); rr(ctx, x + 1, y, w - 2, 5, '#ee9bb0'); rr(ctx, x + 2, y, w - 4, 2, '#f8cdd8'); rr(ctx, x + 1, y + 4, w - 2, 1, '#c8607c');
    for (let i = 4; i < w - 3; i += 6) rr(ctx, x + i, y + 3, 2, 1, '#fff3f6');
    rr(ctx, x + 3, y + 6, 2, 2, '#4b4b55'); rr(ctx, x + w - 5, y + 6, 2, 2, '#4b4b55');
    return;
  }
  if (w > 100) {                                            // tábua reta bem comprida com mãos-francesas
    rr(ctx, x, y, w, 5, '#5a3d22'); rr(ctx, x + 1, y + 1, w - 2, 3, '#c9954c'); rr(ctx, x + 1, y, w - 2, 1, '#e8c58a');
    for (let i = 10; i < w - 6; i += 9) rr(ctx, x + i, y + 2, 1, 2, '#a97c4c');
    for (let bx = x + 16; bx < x + w - 10; bx += 72) { rr(ctx, bx, y + 5, 4, 12, '#4b4b55'); rr(ctx, bx + 4, y + 5, 2, 2, '#4b4b55'); for (let k = 0; k < 8; k++) rr(ctx, bx + 4 + k, y + 7 + k, 2, 1, '#6b6b78'); rr(ctx, bx + 1, y + 8, 1, 1, '#9a9aa6'); }
    return;
  }
  if (p.id === 0) { drawCube(ctx, x, y, w, 28); return; }
  if (w >= 34 && p.id % 2 === 0) { drawCube(ctx, x, y, w, 26); return; }
  rr(ctx, x, y, w, 4, '#5a3d22'); rr(ctx, x + 1, y + 1, w - 2, 2, '#c9954c'); rr(ctx, x + 1, y, w - 2, 1, '#e8c58a');   // prateleira firme
  rr(ctx, x + 3, y + 4, 2, 5, '#6b4a2a'); rr(ctx, x + w - 5, y + 4, 2, 5, '#6b4a2a'); rr(ctx, x + 4, y + 8, 3, 1, '#6b4a2a'); rr(ctx, x + w - 7, y + 8, 3, 1, '#6b4a2a');
}
function drawCube(ctx, x, y, w, h) {                       // caixa de papelão da gatificação, com buraco em forma de gato
  const fw = w - 5;
  rr(ctx, x, y, w, h, '#4a2f18'); rr(ctx, x + 1, y + 1, fw - 1, h - 2, '#c4935c');
  for (let i = 2; i < fw - 1; i += 3) rr(ctx, x + i, y + 2, 1, h - 4, '#b98750');                                           // papelão ondulado
  rr(ctx, x + 1, y + 1, fw - 1, 1, '#e3bc88'); rr(ctx, x + 1, y + 1, 1, h - 2, '#d7ab76'); rr(ctx, x + 1, y + h - 2, fw - 1, 1, '#a87a48');
  rr(ctx, x + fw, y + 1, 4, h - 2, '#9c6c40'); rr(ctx, x + fw, y + 1, 4, 1, '#b98750'); rr(ctx, x + fw + 3, y + 1, 1, h - 2, '#845a34');    // lateral
  ell(ctx, x + fw + 2, y + Math.round(h / 2), 2, 4, '#2a1a0c');                                                               // furo redondo da lateral
  for (let i = 3; i < fw - 2; i += 4) { rr(ctx, x + i, y + 3, 2, 1, '#3a2616'); rr(ctx, x + i, y + h - 4, 2, 1, '#3a2616'); }  // cortes pontilhados
  for (let j = 5; j < h - 5; j += 4) { rr(ctx, x + 3, y + j, 1, 2, '#3a2616'); rr(ctx, x + fw - 3, y + j, 1, 2, '#3a2616'); }
  const cx = x + 1 + Math.round((fw - 1) / 2), cy = y + Math.round(h / 2) + 3;
  for (let j = 0; j < 7; j++) { rr(ctx, cx - 8, cy - 12 + j, 1 + j, 1, '#2a1a0c'); rr(ctx, cx + 8 - j, cy - 12 + j, 1 + j, 1, '#2a1a0c'); }   // orelhas
  ell(ctx, cx, cy - 1, 8, 6, '#2a1a0c'); rr(ctx, cx - 7, cy - 6, 15, 4, '#2a1a0c');
  rr(ctx, cx - 7, cy + 1, 15, 3, '#3d2a17'); rr(ctx, cx - 5, cy + 4, 11, 1, '#4f361f'); rr(ctx, cx - 6, cy - 5, 2, 1, '#4a3118'); rr(ctx, cx - 7, cy - 9, 1, 2, '#4a3118');
  for (let k = -1; k <= 1; k++) { rr(ctx, cx - 15, cy - 1 + k * 2 + (k < 0 ? 0 : 0), 6, 1, '#2a1c10'); rr(ctx, cx + 10, cy - 1 + k * 2, 6, 1, '#2a1c10'); }   // bigodes
  rr(ctx, x + 4, y + 6, 2, 1, '#5a3d22'); rr(ctx, x + 6, y + 5, 1, 1, '#5a3d22'); rr(ctx, x + 7, y + 6, 2, 1, '#5a3d22'); rr(ctx, x + 9, y + 5, 1, 2, '#5a3d22'); rr(ctx, x + 10, y + 6, 2, 1, '#5a3d22'); rr(ctx, x + 5, y + 8, 5, 1, '#5a3d22');   // rabisco do nome
  const px = x + fw - 11, py = y + 8;
  rr(ctx, px + 1, py + 2, 3, 2, '#6b4a2a'); rr(ctx, px, py, 1, 1, '#6b4a2a'); rr(ctx, px + 1, py - 1, 1, 1, '#6b4a2a'); rr(ctx, px + 3, py - 1, 1, 1, '#6b4a2a'); rr(ctx, px + 4, py, 1, 1, '#6b4a2a');   // patinha
  rr(ctx, px + 5, py + 6, 2, 1, '#6b4a2a'); rr(ctx, px + 5, py + 5, 1, 1, '#6b4a2a'); rr(ctx, px + 7, py + 5, 1, 1, '#6b4a2a');
}
function drawRail(ctx, p) {
  ctx.fillStyle = 'rgba(70,90,80,0.55)';
  if (p.k === 'H') for (let i = Math.round(p.x0 - p.amp); i <= p.x0 + p.amp + p.w; i += 4) ctx.fillRect(i, Math.round(p.y + 9), 2, 1);
  else for (let j = Math.round(p.y0 - p.amp); j <= p.y0 + p.amp + 8; j += 4) ctx.fillRect(Math.round(p.x + p.w / 2), j, 1, 2);
}
function drawCatnip(ctx, o, used, tick) {
  const x = o.x, y = o.y;
  rr(ctx, x - 4, y - 6, 9, 6, '#a8502c'); rr(ctx, x - 5, y - 7, 11, 2, '#c8683a'); rr(ctx, x - 4, y - 5, 2, 4, '#c8683a');
  const g = used ? '#7a8a5a' : '#59c25a', sw = used ? 0 : ((tick >> 4) & 1);
  rr(ctx, x - 3 + sw, y - 11, 2, 5, g); rr(ctx, x + sw, y - 13, 2, 7, g); rr(ctx, x + 2, y - 10, 2, 4, g);
  if (!used) { rr(ctx, x - 1 + sw, y - 14, 1, 1, '#d9ffb0'); if ((tick >> 4) % 3 === 0) rr(ctx, x - 6, y - 12, 1, 1, '#fff'); }
}
function drawFeather(ctx, o, used, tick) {                // peixe de pano
  if (used) return;
  const x = o.x, y = o.y - 3 + Math.round(Math.sin(tick / 14 + o.x)), f = (tick >> 4) & 1;
  rr(ctx, x - 6, o.y - 1, 12, 1, 'rgba(0,0,0,0.18)');
  rr(ctx, x - 12, y - 8 + f, 2, 3, '#ff9a3c'); rr(ctx, x - 11, y - 10 + f, 3, 7, '#ff9a3c'); rr(ctx, x - 9, y - 9, 3, 6, '#ff9a3c'); rr(ctx, x - 12, y - 9 + f, 1, 1, '#c9661c');      // cauda
  ell(ctx, x, y - 6, 7, 4, '#1f4d7a'); ell(ctx, x, y - 6, 6, 3, '#3d8fd1'); ell(ctx, x, y - 4, 5, 1, '#8fcdf2');
  rr(ctx, x - 2, y - 11, 4, 2, '#ff9a3c'); rr(ctx, x - 1, y - 12, 2, 1, '#ff9a3c');                                         // nadadeira
  rr(ctx, x + 3, y - 7, 2, 2, '#fff'); rr(ctx, x + 4, y - 7, 1, 1, '#111'); rr(ctx, x + 6, y - 5, 2, 1, '#1f4d7a');          // olho e boca
  for (let i = -4; i < 3; i += 2) rr(ctx, x + i, y - 6, 1, 1, '#f4ecd8');                                                      // pontos de costura
  rr(ctx, x - 5, y - 8, 2, 2, '#ffd84a'); rr(ctx, x - 4, y - 7, 1, 1, '#ff9a3c');                                              // remendo
  if ((tick >> 4) % 3 === 0) { rr(ctx, x + 6, y - 12, 1, 3, '#fff'); rr(ctx, x + 5, y - 11, 3, 1, '#fff'); }
}
function drawTag(ctx, x, y, text, up) {                    // etiqueta de papel presa por um barbante (embaixo, ou em cima se up)
  const w = G.textWidth(text) + 6, bx = Math.round(x - w / 2), by = Math.round(y);
  rr(ctx, Math.round(x), up ? by - 8 : by + 11, 1, up ? 8 : 10, '#8a6a44');
  rr(ctx, bx - 1, by - 1, w + 2, 12, '#6b3f1c'); rr(ctx, bx, by, w, 10, '#f7efd8'); rr(ctx, bx, by + 9, w, 1, '#e4d6b0'); rr(ctx, bx + w - 3, by + 1, 2, 2, '#6b3f1c');
  G.drawText(ctx, text, bx + 3, by + 3, '#6b3f1c');
}
function cheeseDraw(ctx, x, y) {
  x = Math.round(x); y = Math.round(y);
  rr(ctx, x - 4, y - 1, 9, 4, '#ffd23f'); rr(ctx, x - 3, y - 2, 6, 1, '#ffd23f'); rr(ctx, x - 1, y - 3, 3, 1, '#ffd23f'); rr(ctx, x - 4, y + 2, 9, 1, '#d9a400'); rr(ctx, x - 2, y, 2, 2, '#c98f00'); rr(ctx, x + 2, y + 1, 1, 1, '#c98f00'); rr(ctx, x - 3, y - 1, 2, 1, '#fff2a0');
}
function planeDraw(ctx, p, tick) {                           // monomotor vermelho e creme com hélice girando e um rato aviador
  const x = Math.round(p.x), y = Math.round(p.y + Math.sin(tick / 12) * 1.5);
  ctx.save(); if (p.dir > 0) { ctx.translate(x * 2, 0); ctx.scale(-1, 1); }
  const RED = '#d23a32', RD = '#8f2420', CR = '#f4e6c8', CS = '#cdbb98';
  // asa de trás (mais clara) e asa principal
  rr(ctx, x - 5, y - 14, 25, 2, CS); rr(ctx, x - 8, y - 12, 27, 3, CR); rr(ctx, x - 8, y - 12, 27, 1, RED); rr(ctx, x + 17, y - 12, 2, 3, RED); rr(ctx, x - 8, y - 10, 27, 1, CS);
  rr(ctx, x - 7, y - 9, 1, 6, '#6b5a44'); rr(ctx, x + 6, y - 9, 1, 6, '#6b5a44'); rr(ctx, x - 6, y - 8, 1, 5, '#6b5a44'); rr(ctx, x + 7, y - 8, 1, 5, '#6b5a44');       // montantes
  // trem de pouso
  rr(ctx, x - 6, y + 4, 1, 5, '#4a4a52'); rr(ctx, x - 5, y + 4, 1, 4, '#4a4a52'); rr(ctx, x + 2, y + 4, 1, 5, '#4a4a52'); rr(ctx, x + 3, y + 4, 1, 4, '#4a4a52');
  ell(ctx, x - 6, y + 9, 3, 3, '#2a2428'); ell(ctx, x - 6, y + 9, 1, 1, CR); ell(ctx, x + 3, y + 9, 3, 3, '#2a2428'); ell(ctx, x + 3, y + 9, 1, 1, CR);
  // fuselagem
  ell(ctx, x, y, 17, 6, RD); ell(ctx, x, y, 16, 5, CR); rr(ctx, x - 10, y + 2, 27, 3, RED); rr(ctx, x - 11, y - 1, 28, 1, RED); rr(ctx, x - 9, y + 1, 26, 1, CR);
  rr(ctx, x + 12, y - 2, 8, 4, CR); rr(ctx, x + 12, y - 3, 8, 1, RED); rr(ctx, x + 12, y + 1, 8, 2, RED);                                                            // cauda afinando
  rr(ctx, x + 17, y - 10, 3, 9, RED); rr(ctx, x + 17, y - 10, 1, 9, RD); rr(ctx, x + 17, y - 7, 3, 1, CR); rr(ctx, x + 17, y - 5, 3, 1, CR);                         // leme
  rr(ctx, x + 13, y - 1, 10, 2, CR); rr(ctx, x + 13, y - 1, 10, 1, RED); rr(ctx, x + 20, y + 3, 1, 3, '#4a4a52'); rr(ctx, x + 19, y + 6, 3, 1, '#2a2428');         // profundor e rodinha
  // capô do motor e hélice
  ell(ctx, x - 16, y, 4, 6, RD); ell(ctx, x - 16, y, 3, 5, CR); ell(ctx, x - 17, y, 2, 4, '#3a2c2c'); rr(ctx, x - 18, y - 2, 1, 4, '#5a4a4a'); rr(ctx, x - 17, y - 3, 3, 1, '#5a4a4a');
  const a = tick * 0.95, L = Math.round(8 * Math.abs(Math.cos(a))) + 1;
  ell(ctx, x - 21, y, 2, 8, 'rgba(210,214,224,0.22)');
  rr(ctx, x - 22, y - L, 2, L * 2 + 1, '#4a4a52'); rr(ctx, x - 22, y - L, 2, Math.min(2, L), '#ffd84a'); rr(ctx, x - 22, y + L - 1, 2, Math.min(2, L), '#ffd84a'); rr(ctx, x - 21, y - 1, 3, 3, '#c9ccd4');
  // cabine e o rato aviador
  rr(ctx, x - 3, y - 8, 10, 3, CR); ell(ctx, x + 2, y - 5, 5, 3, '#8fcdf2'); rr(ctx, x - 2, y - 7, 4, 1, '#d9f0fb');
  ell(ctx, x + 1, y - 5, 3, 2, '#9aa0aa'); rr(ctx, x - 1, y - 8, 2, 2, '#9aa0aa'); rr(ctx, x - 1, y - 8, 1, 1, '#f2a5b8'); rr(ctx, x + 3, y - 8, 2, 2, '#9aa0aa'); rr(ctx, x + 4, y - 8, 1, 1, '#f2a5b8');
  rr(ctx, x - 1, y - 6, 3, 1, '#2a3a4a'); rr(ctx, x + 2, y - 6, 2, 1, '#8fd8ff'); rr(ctx, x + 3, y - 4, 1, 1, '#111'); rr(ctx, x - 2, y - 4, 1, 1, '#f2a5b8');          // óculos, olho e focinho
  const f = (tick >> 2) & 1; rr(ctx, x + 4, y - 3, 6, 1, '#e8453c'); rr(ctx, x + 9, y - 3 + f, 4, 1, '#e8453c'); rr(ctx, x + 12, y - 3 + f * 2, 2, 1, '#e8453c');           // cachecol
  ctx.restore();
}
function yarnDraw(ctx, b) {
  const x = Math.round(b.x), y = LP.y - 6, a = b.x / 5;
  ell(ctx, x, y, 6, 6, '#8f2a2a'); ell(ctx, x, y, 5, 5, '#e8453c'); ell(ctx, x - 2, y - 2, 2, 2, '#ff9a8c');
  for (let k = 0; k < 3; k++) { const px = Math.round(x + Math.cos(a + k * 2.1) * 3), py = Math.round(y + Math.sin(a + k * 2.1) * 3); rr(ctx, px, py, 2, 1, '#8f2a2a'); }
  rr(ctx, x + 5, y + 3, 5, 1, '#e8453c'); rr(ctx, x - 5, LP.y - 1, 11, 1, 'rgba(0,0,0,0.2)');
}
function drawPost(ctx, S, tick) {
  const x = POST.x - 3;
  rr(ctx, x, POST.y1, 6, POST.y2 - POST.y1, '#a98b5e');
  for (let y = POST.y1 + 1; y < POST.y2; y += 3) rr(ctx, x, y, 6, 1, y % 6 === 1 ? '#8a6e45' : '#c9ac78');
  rr(ctx, x - 1, POST.y1 - 2, 8, 3, '#5a3d22'); rr(ctx, x - 5, POST.y2 - 4, 16, 4, '#6b4a2a'); rr(ctx, x - 5, POST.y2 - 4, 16, 1, '#8a6a42');
  S.marks.forEach(m => { rr(ctx, x + m[1], m[0], 1, 3, '#e8d5a8'); });
}
function drawRug(ctx, S, tick) {                           // tapete cor de champanhe
  const x = RUG.x, w = RUG.w, y = FY - 7;
  rr(ctx, x, y + 1, w, 7, '#a9915f'); rr(ctx, x + 2, y, w - 4, 7, '#e8d6b3');
  for (let i = 4; i < w - 4; i += 8) { rr(ctx, x + i, y + 1, 4, 5, '#d4bd90'); rr(ctx, x + i + 1, y + 2, 2, 1, '#f7eed6'); }
  rr(ctx, x + 2, y, w - 4, 1, '#f6ecd2'); rr(ctx, x + 2, y + 6, w - 4, 1, '#c9b283');
  for (let i = 0; i < w; i += 3) { rr(ctx, x + i, y + 8, 1, 2, '#cdb88a'); }
  if (!S.rugOpen) drawBump(ctx, S.lb, tick);
  else { rr(ctx, RUG.cx - 7, FY - 8, 15, 2, '#2e1d1a'); }
  drawChair(ctx, tick);
}
/* a Luna debaixo do tapete: fica parada respirando, anda aos poucos (corpo e cabeça fazendo ondinhas), às vezes se debate */
function newBump() { return { x: RUG.cx, tx: RUG.cx, mode: 'rest', t: 0, dur: 70, dir: 1, ph: 0, hh: 0 }; }
function updateBump(l) {
  l.t++; l.ph += l.mode === 'move' ? 0.32 : l.mode === 'fight' ? 0.7 : 0.07;
  if (l.mode === 'move') {
    const d = l.tx - l.x, sp = Math.min(0.55, Math.abs(d) * 0.08 + 0.12) * (0.55 + 0.45 * Math.max(0, Math.sin(l.ph)));   // anda em "passinhos"
    l.x += Math.sign(d) * Math.min(Math.abs(d), sp); l.dir = d >= 0 ? 1 : -1;
    if (Math.abs(d) < 0.6) { l.mode = 'rest'; l.t = 0; l.dur = 50 + ((Math.random() * 110) | 0); }
  } else if (l.t > l.dur) {
    const r = Math.random(), lo = RUG.x + 18, hi = RUG.x + RUG.w - 18;
    if (l.mode === 'fight' || r < 0.55) { l.mode = 'move'; l.t = 0; l.dir = Math.random() < 0.5 ? -1 : 1; if (l.x < lo + 8) l.dir = 1; if (l.x > hi - 8) l.dir = -1; l.tx = Math.min(hi, Math.max(lo, l.x + l.dir * (12 + Math.random() * 34))); }
    else if (r < 0.8) { l.mode = 'fight'; l.t = 0; l.dur = 34; }
    else { l.mode = 'rest'; l.t = 0; l.dur = 50 + ((Math.random() * 110) | 0); l.dir = -l.dir; }
  }
}
function drawBump(ctx, l, tick) {
  const mv = l.mode === 'move', ft = l.mode === 'fight', br = Math.sin(l.ph);
  const hb = 7 + (mv ? 1.5 * br : ft ? 3 * Math.abs(Math.sin(l.ph)) : 0.7 * br), hh = 6 + (mv ? 1.6 * Math.sin(l.ph + 1.7) : ft ? 2.5 * Math.abs(Math.sin(l.ph + 0.9)) : 0.5 * br);
  const bx = Math.round(l.x - l.dir * 4 + (ft ? Math.sin(l.ph * 1.3) * 1.2 : 0)), hx = Math.round(l.x + l.dir * 7 + (ft ? Math.sin(l.ph * 1.3) * 1.2 : 0));
  [[bx, 9, hb], [hx, 6, hh]].forEach(([cx, rx, h]) => {
    h = Math.max(2, Math.round(h)); ell(ctx, cx, FY - 6, rx + 1, h, '#a9915f'); ell(ctx, cx, FY - 6, rx, h - 1, '#dcc79e'); ell(ctx, cx - 1, FY - 7 - (h >> 2), Math.max(2, rx - 4), Math.max(1, h - 4), '#f1e3c4');
  });
}
function drawChair(ctx, tick) {                           // cadeira de madeira escura com estofado vermelho; a Mia dorme em cima
  const cx = CHAIR.cx, ys = FY - 21, W0 = '#33200f', W1 = '#4f3420', W2 = '#24150a';
  [[-8, 4], [8, 4]].forEach(([dx, w]) => rr(ctx, cx + dx - (w >> 1) - 1, FY - 2, w + 2, 2, 'rgba(60,40,20,0.25)'));
  rr(ctx, cx - 9, ys + 6, 3, 15, W2); rr(ctx, cx + 7, ys + 6, 3, 15, W2);                                   // pernas de trás (mais escuras)
  rr(ctx, cx - 11, ys - 33, 3, 33, W0); rr(ctx, cx - 11, ys - 33, 1, 33, W1); rr(ctx, cx + 9, ys - 33, 3, 33, W0); rr(ctx, cx + 9, ys - 33, 1, 33, W1);   // espaldar: postes
  rr(ctx, cx - 11, ys - 33, 23, 3, W0); rr(ctx, cx - 11, ys - 33, 23, 1, W1);                               // travessa de cima
  rr(ctx, cx - 4, ys - 30, 2, 20, W0); rr(ctx, cx + 1, ys - 30, 2, 20, W0);                                  // ripas do meio
  rr(ctx, cx - 8, ys - 24, 17, 2, W0); rr(ctx, cx - 8, ys - 18, 17, 2, W0); rr(ctx, cx - 8, ys - 24, 17, 1, W1);   // grade
  rr(ctx, cx - 12, ys + 3, 25, 4, W0); rr(ctx, cx - 12, ys + 3, 25, 1, W1);                                  // travessa sob o assento
  rr(ctx, cx - 11, ys + 6, 4, 21, W0); rr(ctx, cx - 11, ys + 6, 1, 21, W1); rr(ctx, cx + 8, ys + 6, 4, 21, W0); rr(ctx, cx + 8, ys + 6, 1, 21, W1);   // pernas da frente
  rr(ctx, cx - 13, ys - 2, 27, 6, '#7a1a22'); rr(ctx, cx - 12, ys - 3, 25, 5, '#b3262f'); rr(ctx, cx - 12, ys - 3, 25, 1, '#d4424a');         // estofado vermelho
  rr(ctx, cx - 5, ys - 1, 3, 1, '#8c1d25'); rr(ctx, cx + 4, ys, 3, 1, '#d4424a'); rr(ctx, cx + 11, ys - 1, 1, 3, '#f1ead8');               // desgaste / fiapo
  const tail = ((tick / 24) | 0) % 2 ? 'A' : 'B', mx = cx - 1, my = ys - 3 - (((tick / 40) | 0) % 2 ? 0 : 0);
  drawCatSprite(MIA, mx, my, -1, 'lie', tail);                                                              // Mia dormindo, cabeça para o tapete
  for (let k = 0; k < 3; k++) {                                                                             // zzz subindo da cabeça
    const ph = (((tick / 16) + k * 7) % 21) / 21; if (ph > 0.92) continue;
    G.drawTextOutlined(ctx, 'Z', Math.round(mx - 9 - ph * 7), Math.round(my - 10 - ph * 28), '#fff', '#1b2a3a');
  }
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
  jump: () => tone('square', 320, 640, 0.11, 0.1),
  meow: () => { tone('triangle', 600, 1020, 0.14, 0.2); tone('triangle', 1020, 480, 0.28, 0.18, 0.13); },
  treat: n => tone('triangle', 880 + (n % 6) * 90, 1320 + (n % 6) * 90, 0.09, 0.15),
  hurt: () => tone('sawtooth', 380, 70, 0.28, 0.2), creak: () => tone('sawtooth', 150, 90, 0.2, 0.06),
  crash: () => { tone('sawtooth', 200, 50, 0.25, 0.1); tone('square', 120, 40, 0.2, 0.08, 0.05); },
  scratch: () => tone('sawtooth', 1500, 800, 0.04, 0.04), life: () => [660, 880, 1175].forEach((f, k) => tone('triangle', f, f, 0.1, 0.18, k * 0.08)),
  fanfare: () => [523, 659, 784, 1047].forEach((f, k) => tone('triangle', f, f, 0.14, 0.2, k * 0.11)),
  blip: () => tone('square', 700, 700, 0.03, 0.05), prop: () => tone('square', 95 + Math.random() * 15, 80, 0.07, 0.035), drop: () => tone('triangle', 900, 500, 0.1, 0.1), splat: () => tone('square', 300, 90, 0.09, 0.09), sad: () => [392, 330, 262].forEach((f, k) => tone('triangle', f, f * 0.96, 0.22, 0.18, k * 0.2))
};

/* =====================  MOTOR  ===================== */
const stage = document.getElementById('stage'), sg = stage.getContext('2d'); sg.imageSmoothingEnabled = false;
const NEXT_PAGE = window.ROTAS.f3;
const GRAV = 0.28, MAXFALL = 5.2, JUMP = -4.7, RUN = 1.25;
const INTRO = 'Tina acorda no alto da gatificação, sem saber como foi parar lá. Lá embaixo, algo se mexe debaixo do tapete. Hora de descer, com muito cuidado!';
const MSGS = ['Tina não calculou essa distância direito', 'Pensei que os gatos sempre caíssem de pé', 'Alguém anotou a placa?!', 'Essas plataformas são muito escorregadias'];
const MSG_JOAO = 'João não apertou bem esses parafusos mesmo..';
const MIA = G.CATS[0], TINA = G.CATS[1], LUNA = G.CATS[2];
const solid = p => p.k !== 'L' || p.st !== 'gone' && p.st !== 'fall';
const floorP = { id: 99, k: 'F', x: 0, y: FY, w: WW, dx: 0, dy: 0 };

let mode = 'intro', tick = 0, S = null, fade = 0, introN = 0, deadT = 0, wipeT = 0, jumpHeld = false;
const axis = { x: 0, y: 0 }, keys = new Set();

function newRun() {
  S = {
    cat: { x: FASE2.start.x, y: FASE2.start.y, vx: 0, vy: 0, dir: 1, ground: true, ride: null, coy: 0, inv: 0, lives: 3, lock: 0, drop: 0, gy: FASE2.start.y, bubble: null, step: 0, hang: null, hcool: 0, pose: null, jt: 0 },
    P: plats.map(p => ({ ...p, st: 'ok', t: 0, vy: 0, dx: 0, dy: 0 })).concat([{ ...floorP }]),
    treats: treats.map(([x, y]) => ({ x, y, got: false })), got: 0, combo: 0,
    nip: CATNIP.map(o => ({ ...o, used: false })), fea: FEATHER.map(o => ({ ...o, used: false })),
    safe: { x: FASE2.start.x, y: FASE2.start.y }, marks: [], rugOpen: false, lb: newBump(), luna: null, msg: 0, text: MSGS[0],
    lz: { plane: null, cheese: [], yarn: [], pT: 80, yT: 150, alt: 0 }, cam: { x: 0, y: 0 }, shake: 0, parts: [], floats: [], jbuf: 0, hint: null, deadBy: null, t: 0, frozen: null
  };
  S.cam.x = Math.max(0, S.cat.x - 64); S.cam.y = Math.max(0, S.cat.y - 84);
}
function startRun() { newRun(); mode = 'play'; fade = 30; }
function spark(x, y, col) { S.parts.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.4, t: 22, col }); }
function float(x, y, text) { S.floats.push({ x, y, text, t: 55 }); }

function updatePlatforms() {
  S.t++;
  S.P.forEach(p => {
    p.dx = 0; p.dy = 0;
    if (p.k === 'H' || p.k === 'V') {
      const f = S.frozen !== null ? S.frozen : Math.sin(S.t * p.sp + p.ph);
      const nx = p.k === 'H' ? p.x0 + f * p.amp : p.x, ny = p.k === 'V' ? p.y0 + f * p.amp : p.y;
      p.dx = nx - p.x; p.dy = ny - p.y; p.x = nx; p.y = ny;
    } else if (p.k === 'L') {
      if (p.st === 'ok') { if (S.cat.ride === p) { p.st = 'shake'; p.t = 0; sfx.creak(); } }
      else if (p.st === 'shake') { if (++p.t > 34) { p.st = 'fall'; p.vy = 0; p.tf = 0; sfx.crash(); if (S.cat.ride === p) { S.cat.bubble = { text: 'JOÃO!', t: 50 }; S.cat.gaveWay = true; } } }
      else if (p.st === 'fall') { p.tf++; p.vy += 0.3; p.y += p.vy; p.dy = p.vy; if (p.y > FY + 30) { p.st = 'gone'; p.t = 0; } }
      else if (p.st === 'gone') { if (++p.tf >= 150) { p.st = 'back'; p.y = p.y0; p.t = 0; } }   // volta 2,5 s depois de ceder
      else if (p.st === 'back') { if (++p.t > 24) p.st = 'ok'; }
    }
  });
}
function moveCat(c) {
  const px = c.x; c.x += c.vx; c.x = Math.min(WW - 8, Math.max(8, c.x));
  if (c.y < FY - 24 && !c.hang && px <= POST.x - 4 && c.x > POST.x - 4) { c.x = POST.x - 4; c.vx = 0; }   // parede invisível: só dá para passar pelo arranhador
  c.vy = Math.min(MAXFALL, c.vy + GRAV); const prev = c.y; c.y += c.vy; c.ground = false; c.ride = null;
  if (c.drop > 0) { c.drop--; return; }
  let best = null;
  for (const r of S.P) if (solid(r) && c.vy >= 0 && prev <= Math.max(r.y, r.y - r.dy) + 0.5 && c.y >= r.y && c.x + 3 > r.x && c.x - 3 < r.x + r.w && (!best || r.y < best.y)) best = r;
  if (best) { c.y = best.y; c.vy = 0; c.ground = true; c.ride = best; }
}
const input = () => { let ax = axis.x; const kx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0); if (kx) ax = kx; return Math.abs(ax) < 0.18 ? 0 : ax; };
const near = (c, o, r) => Math.abs(c.x - o.x) < r && Math.abs(c.y - o.y) < 20;
function nearInteract(c) {
  if (c.hang) return null;
  if (S.rugOpen === false && Math.abs(c.x - RUG.cx) < 26 && c.y >= FY - 2) return 'rug';
  if (c.hcool <= 0 && Math.abs(c.x - (POST.x - 7)) < 12 && c.y >= POST.y1 && c.y <= FY - 1) return 'post';
  for (const o of S.nip) if (!o.used && near(c, o, 16)) return o;
  for (const o of S.fea) if (!o.used && near(c, o, 16)) return o;
  return null;
}
const CHEESE_MSG = 'Nem me pergunte, só tenta denovo', YARN_MSG = 'Esse novelo estava com muita pressa';
function hurtHit(srcX, text) {
  const c = S.cat; if (c.inv > 0) return;
  c.lives--; c.inv = 110; c.vy = -2.8; c.vx = (c.x < srcX ? -1 : 1) * 2; c.ground = false; c.ride = null; c.lock = 0; c.drop = 0; S.shake = 8; sfx.hurt(); S.text = text; c.gaveWay = false;
  for (let i = 0; i < 6; i++) spark(c.x, c.y - 6, '#ff6b5a');
  if (c.lives <= 0) { mode = 'dead'; deadT = 0; sfx.sad(); return; }
}
function updateLong() {
  const lz = S.lz, c = S.cat, cam = S.cam;
  const inZone = c.x > LP.x - 40 && c.x < LP.x + LP.w + 10 && c.y > LP.y - 70 && c.y < LP.y + 20;
  if (inZone) {
    if (!lz.plane && --lz.pT <= 0) { const dir = lz.alt++ % 2 ? 1 : -1; lz.plane = { dir, x: dir < 0 ? cam.x + W + 30 : cam.x - 30, y: LP.y - 58, n: 0, dropT: 46, tag: !lz.seen }; lz.seen = true; lz.pT = 230 + Math.random() * 90 | 0; }
    if (--lz.yT <= 0) { lz.yT = 210 + Math.random() * 120 | 0; if (!lz.yarn.length && c.x < LP.x + LP.w - 130 && c.y >= LP.y - 2) lz.yarn.push({ x: c.x + 112 }); }
  }
  const p = lz.plane;
  if (p) {
    p.x += p.dir * 1.25; if (tick % 9 === 0) sfx.prop();
    if (--p.dropT <= 0 && p.n < 3) { p.n++; p.dropT = 52; lz.cheese.push({ x: p.x, y: p.y + 12, vx: p.dir * 0.8, vy: 0, st: 'fall', t: 0 }); sfx.drop(); }
    if ((p.dir < 0 && p.x < cam.x - 30) || (p.dir > 0 && p.x > cam.x + W + 30)) lz.plane = null;
  }
  lz.cheese.forEach(h => {
    h.t++;
    if (h.st === 'fall') { h.vy = Math.min(2.6, h.vy + 0.1); h.y += h.vy; h.x += h.vx; if (h.y >= LP.y && h.x > LP.x && h.x < LP.x + LP.w) { h.y = LP.y; h.st = 'splat'; h.t = 0; sfx.splat(); for (let i = 0; i < 5; i++) spark(h.x, LP.y - 3, '#ffd23f'); } else if (h.y > LP.y + 140) h.st = 'gone'; }
    else if (h.t > 14) h.st = 'gone';
  });
  lz.cheese = lz.cheese.filter(h => h.st !== 'gone');
  lz.yarn.forEach(b => { b.x -= 1.35; }); lz.yarn = lz.yarn.filter(b => b.x > LP.x + 2 && b.x > c.x - 150);
  if (mode === 'play') {
    lz.cheese.forEach(h => { if (h.st === 'fall' && Math.abs(c.x - h.x) < 6 && h.y > c.y - 13 && h.y < c.y + 2) hurtHit(h.x, CHEESE_MSG); });
    lz.yarn.forEach(b => { if (Math.abs(c.x - b.x) < 7 && c.y > LP.y - 9 && c.y < LP.y + 6) hurtHit(b.x, YARN_MSG); });
  }
}
function hurtFall() {
  const c = S.cat; if (c.inv > 0) return;
  c.lives--; S.shake = 8; sfx.hurt(); S.deadBy = 'queda'; c.hang = null;
  if (c.gaveWay) S.text = MSG_JOAO; else { let m; do m = MSGS[Math.floor(Math.random() * MSGS.length)]; while (m === S.text && MSGS.length > 1); S.text = m; }
  c.gaveWay = false;
  for (let i = 0; i < 6; i++) spark(c.x, c.y - 6, '#ff6b5a');
  if (c.lives <= 0) { mode = 'dead'; deadT = 0; sfx.sad(); return; }
  c.x = S.safe.x; c.y = S.safe.y; c.vx = c.vy = 0; c.gy = c.y; c.inv = 110; c.lock = 0; c.ground = true; S.msg = 150;
  S.cam.x = Math.min(WW - W, Math.max(0, c.x - 64)); S.cam.y = Math.min(HH - H, Math.max(0, c.y - 84));
}
function updateCat() {
  const c = S.cat;
  if (c.hcool > 0) c.hcool--;
  if (c.hang) {                                              // descendo arranhando o poste
    c.x = POST.x - 7; c.dir = 1; c.vx = c.vy = 0; c.y += 0.55; c.gy = c.y; c.ground = false; c.ride = null;
    if (tick % 6 === 0) { S.marks.push([Math.round(c.y - 8 - Math.random() * 6), Math.round(Math.random() * 5)]); spark(POST.x + 2, c.y - 8, '#e8d5a8'); sfx.scratch(); }
    if (S.jbuf > 0) { S.jbuf = 0; c.hang = null; c.hcool = 25; c.vx = (axis.x < -0.3 || keys.has('left')) ? -1.6 : 1.6; c.vy = JUMP * 0.75; c.dir = c.vx > 0 ? 1 : -1; sfx.jump(); }
    else if (c.y >= FY) { c.y = FY; c.hang = null; c.hcool = 25; c.ground = true; c.ride = S.P[S.P.length - 1]; c.gy = FY; }
    if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
    S.hint = null; return;
  }
  if (c.ground && c.ride && solid(c.ride)) { c.x += c.ride.dx; c.y = c.ride.y; }
  const ax = c.lock > 0 ? 0 : input();
  c.vx += (ax * RUN - c.vx) * (c.ground ? 0.3 : 0.16); if (!ax && c.ground) c.vx *= 0.7;
  if (ax) c.dir = ax > 0 ? 1 : -1;
  c.coy = c.ground ? 6 : Math.max(0, c.coy - 1); if (S.jbuf > 0) S.jbuf--;
  if (S.jbuf > 0 && c.lock <= 0) {
    if (c.ground && c.ride && c.ride.k !== 'F' && (axis.y > 0.65 || keys.has('down'))) { c.drop = 8; c.y += 1; S.jbuf = 0; }   // para baixo + pular = atravessa a plataforma
    else if (c.coy > 0) { c.vy = JUMP; c.jt = 0; c.coy = 0; S.jbuf = 0; c.ground = false; c.ride = null; sfx.jump(); }
  }
  c.jt++;
  if (!jumpHeld && c.vy < -2 && c.jt >= 5) c.vy = -2;
  moveCat(c);
  if (c.ground) {
    c.gy = c.y; c.gaveWay = false; c.step += Math.abs(c.vx);
    if (c.ride && (c.ride.k === 'S' || c.ride.k === 'F') && c.ride.k === 'S') S.safe = { x: Math.round(c.ride.x + c.ride.w / 2), y: c.ride.y };
  } else if (c.y - c.gy > FASE2.FALL) hurtFall();
  if (mode !== 'play') return;
  if (c.inv > 0) c.inv--; if (c.lock > 0) c.lock--;
  if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
  S.treats.forEach(t => { if (!t.got && Math.abs(c.x - t.x) < 8 && Math.abs(c.y - 6 - t.y) < 10) { t.got = true; S.got++; sfx.treat(S.combo++); for (let i = 0; i < 4; i++) spark(t.x, t.y, '#fff3a0'); } });
  if (c.ground) S.combo = 0;
  S.hint = nearInteract(c);
}
function updateWorld() {
  if (S.shake > 0) S.shake--; if (S.msg > 0) S.msg--;
  S.parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.t--; }); S.parts = S.parts.filter(p => p.t > 0);
  S.floats.forEach(f => { f.y -= 0.3; f.t--; }); S.floats = S.floats.filter(f => f.t > 0);
  updateLong();
  const l = S.luna;
  if (l) { l.t++; if (!l.landed) { l.vy += GRAV; l.y += l.vy; l.x += l.vx; if (l.y >= FY && l.vy > 0) { l.y = FY; l.landed = true; l.vx = 0; sfx.meow(); l.bubble = { text: 'MIAU!', t: 80 }; } } else if (l.bubble && --l.bubble.t <= 0) l.bubble = null; }
}

function advance() {
  audio();
  if (mode === 'intro') { if (introN < INTRO.length) introN = INTRO.length; else { startRun(); if (window.Musica) Musica.start(); } }
  else if (mode === 'dead') { if (deadT > 40) startRun(); }
  else if (mode === 'end') goNext();
}
function goNext() { if (NEXT_PAGE) window.location.href = NEXT_PAGE; }
function interact() {                                        // botão B
  audio(); if (mode !== 'play') { advance(); return; }
  const c = S.cat; if (c.lock > 0) return;
  const what = nearInteract(c);
  if (what === 'rug') {
    S.rugOpen = true; c.lock = 100; c.dir = RUG.cx >= c.x ? 1 : -1; sfx.fanfare();
    S.luna = { x: RUG.cx, y: FY - 6, vx: -0.8, vy: -3.4, landed: false, t: 0, bubble: null }; for (let i = 0; i < 12; i++) spark(RUG.cx, FY - 10, '#ffd84a');
  } else if (what === 'post') {
    c.hang = POST; c.x = POST.x - 7; c.y = Math.max(c.y, POST.y1); c.vx = c.vy = 0; c.gy = c.y; c.dir = 1; S.jbuf = 0; sfx.scratch();
  } else if (what && what.used === false && S.nip.includes(what)) {
    if (c.lives >= 3) { c.bubble = { text: 'VIDA CHEIA!', t: 50 }; sfx.meow(); }
    else { what.used = true; c.lives++; c.lock = 50; sfx.life(); c.bubble = { text: 'CATNIP!', t: 60 }; float(what.x, what.y - 24, '+1 VIDA'); for (let i = 0; i < 10; i++) spark(what.x, what.y - 10, '#7be37a'); }
  } else if (what && what.used === false) {
    what.used = true; c.lock = 24; c.dir = what.x >= c.x ? 1 : -1; S.got += 3; sfx.treat(2); sfx.treat(4); float(what.x, what.y - 26, '+3');
    for (let i = 0; i < 8; i++) spark(what.x, what.y - 16, i % 2 ? '#ff6f9c' : '#ffd84a');
  } else { c.bubble = { text: 'MIAU!', t: 50 }; sfx.meow(); }
}
function jumpPress() { audio(); jumpHeld = true; if (mode === 'play') S.jbuf = 7; else advance(); }

function update() {
  tick++; if (fade > 0) fade--;
  if (S && !S.rugOpen) updateBump(S.lb);
  if (mode === 'intro') { if (introN < INTRO.length && tick % 2 === 0) { introN++; if (introN % 3 === 0) sfx.blip(); } return; }
  if (mode === 'dead') { deadT++; return; }
  if (mode === 'end') return;
  if (mode === 'play') {
    updatePlatforms(); updateCat(); updateWorld();
    if (S.luna && S.luna.landed && S.luna.t > 150) { mode = 'wipe'; wipeT = 0; }
  } else if (mode === 'wipe') { updatePlatforms(); updateWorld(); if (++wipeT > 70) { mode = 'end'; PROG.done(2); } }
  const c = S.cat, tx = Math.min(WW - W, Math.max(0, c.x - 64)), ty = Math.min(HH - H, Math.max(0, c.y - 84 + Math.min(30, Math.max(0, c.vy * 7))));
  S.cam.x += (tx - S.cam.x) * 0.12; S.cam.y += (ty - S.cam.y) * 0.14;
}

/* ---------- desenho ---------- */
function bubble(text, cx, y) {
  const w = G.textWidth(text) + 6, x = Math.round(cx - w / 2);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(x, y, w, 11); sg.fillRect(x + 1, y - 1, w - 2, 13);
  sg.fillStyle = '#fff'; sg.fillRect(x + 1, y + 1, w - 2, 9); sg.fillRect(x + 2, y, w - 4, 11);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 1, y + 12, 3, 1); sg.fillStyle = '#fff'; sg.fillRect(cx - 1, y + 11, 3, 1); sg.fillRect(cx, y + 12, 1, 1);
  G.drawText(sg, text, x + 3, y + 3, '#1b2a3a');
}
const center = (s, y, col, k = 1, out) => { const x = Math.round((W - G.textWidth(s, k)) / 2); out ? G.drawTextOutlined(sg, s, x, y, col, out, k) : G.drawText(sg, s, x, y, col, k); };
function drawCatSprite(cat, x, y, dir, pose, tail, alpha) {
  const px = Math.round(x), py = Math.round(y), img = G.catSprite(cat, pose, tail);
  sg.fillStyle = 'rgba(0,0,0,0.18)'; sg.fillRect(px - 5, py - 1, 10, 1);
  if (alpha !== undefined) sg.globalAlpha = alpha;
  if (dir < 0) { sg.save(); sg.translate(px, 0); sg.scale(-1, 1); sg.drawImage(img, -8, py - 16); sg.restore(); } else sg.drawImage(img, px - 8, py - 16);
  sg.globalAlpha = 1;
}
function drawBBadge(x, y) { G.disc(sg, x, y, 5, '#1b2a3a'); G.disc(sg, x, y, 4, '#3f7fd4'); G.drawText(sg, 'B', x - 1, y - 2, '#fff'); }
function drawPlay() {
  const cx = Math.round(S.cam.x), cy = Math.round(S.cam.y), sx = S.shake > 0 ? ((tick & 1) ? 1 : -1) : 0, c = S.cat, tail = ((tick / 22) | 0) % 2 ? 'A' : 'B';
  sg.drawImage(bg, cx, cy, W, H, 0, 0, W, H);
  sg.save(); sg.translate(-cx + sx, -cy);
  const vis = (y0, y1) => y1 >= cy - 30 && y0 <= cy + H + 30;
  S.P.forEach(p => { if (p.k === 'H' || p.k === 'V') drawRail(sg, p); });
  drawPost(sg, S, tick); drawRug(sg, S, tick);
  S.P.forEach(p => { if (p.k !== 'F' && vis(p.y, p.y + 12)) drawPlat(sg, p, tick); });
  S.nip.forEach(o => vis(o.y - 20, o.y) && drawCatnip(sg, o, o.used, tick)); S.fea.forEach(o => vis(o.y - 24, o.y) && drawFeather(sg, o, o.used, tick));
  { const o = S.nip[0], f = S.fea[0];
    if (!o.used && near(c, o, 34)) drawTag(sg, o.x, o.y - 38, 'CATNIP');
    if (!f.used && near(c, f, 34)) drawTag(sg, f.x, f.y - 34, 'PEIXE DE PANO'); }
  S.treats.forEach(t => { if (!t.got && vis(t.y, t.y)) treatSprite(sg, t.x, t.y, tick); });
  { const lz = S.lz; lz.yarn.forEach(b => yarnDraw(sg, b)); if (lz.plane) { planeDraw(sg, lz.plane, tick); if (lz.plane.tag) drawTag(sg, lz.plane.x, lz.plane.y + 22, 'STUART LITTLE', true); } lz.cheese.forEach(h => { if (h.st === 'fall') cheeseDraw(sg, h.x, h.y); else { cheeseDraw(sg, h.x, h.y - 2); rr(sg, Math.round(h.x) - 6 - (h.t >> 1), Math.round(h.y) - 2, 2, 1, '#ffd23f'); rr(sg, Math.round(h.x) + 5 + (h.t >> 1), Math.round(h.y) - 2, 2, 1, '#ffd23f'); } }); }
  const l = S.luna; if (l) { drawCatSprite(LUNA, l.x, l.y, 1, l.landed ? 'stand' : 'w1', tail); if (l.bubble) bubble(l.bubble.text, Math.round(l.x), Math.round(l.y) - 36); }
  let pose;
  if (c.hang) pose = 'up' + (((tick / 7) | 0) % 2);
  else if (mode === 'dead') pose = 'lie';
  else if (c.lock > 0 && S.nip.some(o => o.used && Math.abs(o.x - c.x) < 18)) pose = 'lie';
  else pose = !c.ground ? (c.vy < 0 ? 'w1' : 'w2') : Math.abs(c.vx) > 0.2 ? ((c.step / 5 | 0) % 2 ? 'w1' : 'w2') : 'stand';
  if (!(c.inv > 0 && (tick >> 2) & 1)) drawCatSprite(TINA, c.x, c.y, c.dir, pose, tail);
  if (c.bubble) bubble(c.bubble.text, Math.round(c.x), Math.round(c.y) - 38);
  else if (S.hint && c.lock <= 0 && mode === 'play') drawBBadge(Math.round(c.x) + 12, Math.round(c.y) - 24 - ((tick >> 4) & 1));
  S.parts.forEach(p => { sg.fillStyle = p.col; sg.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
  S.floats.forEach(f => G.drawTextOutlined(sg, f.text, Math.round(f.x - G.textWidth(f.text) / 2), Math.round(f.y), '#fff', '#1b2a3a'));
  sg.restore();
  for (let i = 0; i < 3; i++) heart(sg, 5 + i * 9, 5, i < c.lives);
  treatSprite(sg, W - 34, 8, 0); G.drawTextOutlined(sg, 'x' + String(S.got).padStart(2, '0'), W - 26, 5, '#fff', '#1b2a3a');
  if (S.msg > 0 && mode === 'play') {
    const a = Math.min(1, S.msg / 20); sg.globalAlpha = a; sg.fillStyle = 'rgba(15,23,34,0.78)'; sg.fillRect(8, 22, W - 16, 23);
    G.wrapText(S.text.toUpperCase(), 33).forEach((ln, i) => center(ln, 26 + i * 9, '#ffe9a8')); sg.globalAlpha = 1;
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
  G.wrapText(S.text.toUpperCase(), 30).forEach((ln, i) => center(ln, 40 + i * 10, '#ffe9a8'));
  if (deadT > 40) { button(BTN.restart.x, BTN.restart.y, BTN.restart.w, 'REINICIAR', (tick >> 4) & 1); button(BTN.dmenu.x, BTN.dmenu.y, BTN.dmenu.w, 'MENU', 0); }
}
function drawEnd() {
  sg.fillStyle = '#0f1722'; sg.fillRect(0, 0, W, H);
  center('FASE 2', 8, '#ffd84a', 2, '#6b3f1c'); center('COMPLETA!', 24, '#fff', 2, '#6b3f1c');
  drawCatSprite(LUNA, 66, 62, 1, 'stand', 'A'); drawCatSprite(TINA, 94, 62, -1, 'stand', 'A');
  center('A LUNA FOI LIBERTADA!', 70, '#ffe9a8'); center('PETISCOS ' + S.got + '/' + TOTAL, 81, '#fff');
  button(BTN.next.x, BTN.next.y, BTN.next.w, 'PRÓXIMA FASE', (tick >> 4) & 1);
  button(BTN.again.x, BTN.again.y, BTN.again.w, 'JOGAR DE NOVO', 0); button(BTN.menu.x, BTN.menu.y, BTN.menu.w, 'MENU', 0);
}
function render() {
  if (mode === 'intro') drawIntro();
  else if (mode === 'end') drawEnd();
  else if (mode === 'dead') drawDead();
  else {
    drawPlay();
    if (mode === 'wipe') {
      const l = S.luna, r = Math.max(0, 140 - wipeT * 2.1), px = Math.round(l.x - S.cam.x), py = Math.round(l.y - S.cam.y - 8);
      sg.save(); sg.beginPath(); sg.rect(0, 0, W, H); sg.arc(px, py, r, 0, Math.PI * 2, true); sg.fillStyle = '#000'; sg.fill('evenodd'); sg.restore();
    }
  }
  if (fade > 0) { sg.fillStyle = 'rgba(0,0,0,' + fade / 30 + ')'; sg.fillRect(0, 0, W, H); }
}

/* ---------- entrada ---------- */
stage.addEventListener('pointerdown', e => {
  e.preventDefault(); audio();
  const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  const inB = b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + 15;
  if (mode === 'dead' && deadT > 40 && inB(BTN.restart)) startRun();
  else if (mode === 'dead' && deadT > 40 && inB(BTN.dmenu)) window.location.href = window.ROTAS.menu;
  else if (mode === 'end') { if (inB(BTN.next)) goNext(); else if (inB(BTN.again)) startRun(); else if (inB(BTN.menu)) window.location.href = window.ROTAS.menu; }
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
bindBtn('btnA', jumpPress, () => { jumpHeld = false; }); bindBtn('btnB', interact);
const MAP = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowDown: 'down', s: 'down' };
addEventListener('keydown', e => {
  if (MAP[e.key]) keys.add(MAP[e.key]);
  else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') { if (!e.repeat) jumpPress(); }
  else if (e.key === 'e' || e.key === 'Enter' || e.key === 'x' || e.key === 'b') interact();
  else return;
  e.preventDefault();
});
addEventListener('keyup', e => { if (MAP[e.key]) keys.delete(MAP[e.key]); if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') jumpHeld = false; });
['gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

newRun();
G.game = { axis, keys, get S() { return S; }, get mode() { return mode; }, set mode(v) { mode = v; }, get tick() { return tick; }, update, interact, jumpPress, release: () => { jumpHeld = false; }, startRun, newRun, setIntro: n => { introN = n; }, F: FASE2, TOTAL, hurtFall };

let last = 0, acc = 0;
function frame(t) { acc += Math.min(100, t - last); last = t; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } render(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
})();
