/* menu.js - menu interativo: gatinhas, novelo, árvore, placa de início. Depende de sprites.js e cenario.js */
(function () {
'use strict';
const G = window.G, W = G.W, H = G.H;
const stage = document.getElementById('stage'), sg = stage.getContext('2d');
sg.imageSmoothingEnabled = false;
const NEXT_PAGE = window.ROTAS.f1;           // caminho relativo: funciona no GitHub Pages
const IDLE_LIE = 360;                      // ~6 s parada e a gatinha deita
const rand = (a, b) => a + Math.random() * (b - a);

/* ---------- estado ---------- */
const START = [{ x: 60, y: 88 }, { x: 100, y: 96 }, { x: 80, y: 128 }];
const cats = G.CATS.map((c, i) => ({
  ...c, x: START[i].x, y: START[i].y, dir: i === 1 ? -1 : 1, moving: false,
  mode: 'idle', timer: 30 + i * 40, tx: 0, ty: 0, idle: 0, lying: false,
  bubble: null, fight: null, slap: 0, recoil: 0, ox: 0, hop: 0, kick: null,
  scratch: 0, side: 1, sx: 0, sy: 0, pending: null
}));
const yarn = { x: G.YARN0.x, y: G.YARN0.y, vx: 0, vy: 0, rot: 0, trail: [] };
let sel = 0, tick = 0, pressed = 0, pressedId = '', starting = null, beginning = false, mode = 'menu', pk = 0, lastDir = 0, lockShake = 0;
const held = new Set(), fx = [], parts = [], axis = { x: 0, y: 0 };
const BOX = { x: 3, y: 110, w: 42, h: 24 };            // caixa de areia (canto inferior esquerdo)
const marks = [];                                      // cocôs / montinhos de areia: { x, y, st: 'poo' | 'cov' }
let rat = null, bushShake = 0;
const CARD_BOX = { cx: 37, fy: 72 };                   // caixa de papelão pequena, lá no fundo perto da cerca (frente x 28..46, chão em y 72)
const POSTS = [13, 24, 35, 101];                       // estacas da cerca onde o passarinho pousa
const bird = { st: 'perch', post: 1, x: 25, y: 37, dir: 1, t: 0, chirp: 120, say: 0, wait: 0, vx: 0, vy: 0, tx: 0, ty: 0 };
const baseBlocked = G.blocked;
G.blocked = (x, y) => baseBlocked(x, y) || (x > 25 && x < 54 && y > 67 && y < 74);   // a caixa não se atravessa; só entra pelo A

/* ---------- áudio (iOS só libera depois de um toque) ---------- */
let actx = null;
function audio() {
  if (window.Musica) Musica.start();
  try { actx = actx || new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; }
  return actx;
}
function tone(type, f0, f1, dur, vol, delay) {
  const a = audio(); if (!a) return;
  const t = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
const meow   = () => { tone('triangle', 600, 1020, 0.14, 0.22); tone('triangle', 1020, 480, 0.28, 0.2, 0.13); };   // o mesmo miado para as 3
const tap    = () => tone('square', 220, 70, 0.07, 0.15);
const boing  = () => tone('sine', 300, 560, 0.1, 0.2);
const claw   = () => tone('square', 1100, 500, 0.04, 0.06);
const jingle = () => [523, 659, 784].forEach((f, k) => tone('triangle', f, f, 0.12, 0.2, k * 0.1));

/* ---------- utilidades de cena ---------- */
const trunk = () => ({ x: G.TREE.x, y: G.TREE.y + 3 });
const plateAt = c => G.BUTTONS.find(B => c.x > B.x + 2 && c.x < B.x + B.w - 2 && c.y > B.y + 3 && c.y < B.y + B.h + 5) || null;
const onPlate = c => !!plateAt(c);
const nearYarn = c => Math.hypot(c.x - yarn.x, (c.y - yarn.y) * 1.5) < 20;
const nearTree = c => { const t = trunk(); return Math.hypot(c.x - t.x, (c.y - t.y) * 1.5) < 24; };
const inBox = c => c.x > BOX.x + 2 && c.x < BOX.x + BOX.w - 2 && c.y > BOX.y + 6 && c.y < BOX.y + BOX.h + 5;
const dBush = c => Math.hypot(c.x - G.BUSH.x, (c.y - 60) * 1.5), dTree = c => { const t = trunk(); return Math.hypot(c.x - t.x, (c.y - t.y) * 1.5); };
const nearBush = c => dBush(c) < 22 && !rat && bushShake <= 0 && (!nearTree(c) || dBush(c) <= dTree(c));
const boxFree = () => !cats.some(c => c.hide || c.entering);
const nearCardBox = c => boxFree() && Math.hypot(c.x - CARD_BOX.cx, (c.y - 78) * 1.5) < 24 && c.y > 74;
const nearBird = c => bird.st === 'perch' && Math.abs(c.x - bird.x) < 24 && c.y < 80;
const canInteract = c => c.hide || onPlate(c) || inBox(c) || nearCardBox(c) || nearBird(c) || nearYarn(c) || nearBush(c) || nearTree(c);

/* ---------- movimento ---------- */
function step(c, dx, dy, sp) {
  const B = G.BOUNDS; let moved = false;
  const nx = Math.min(B.x1, Math.max(B.x0, c.x + dx * sp));
  if (!G.blocked(nx, c.y)) { if (nx !== c.x) moved = true; c.x = nx; }
  const ny = Math.min(B.y1, Math.max(B.y0, c.y + dy * sp));
  if (!G.blocked(c.x, ny)) { if (ny !== c.y) moved = true; c.y = ny; }
  return moved;
}
function pickTarget(c) {
  for (let i = 0; i < 20; i++) {
    const x = rand(G.BOUNDS.x0, G.BOUNDS.x1), y = rand(G.BOUNDS.y0 + 4, G.BOUNDS.y1);
    if (!G.blocked(x, y)) { c.tx = x; c.ty = y; return; }
  }
  c.tx = c.x; c.ty = c.y;
}
function wander(c) {
  if (c.mode === 'idle') {
    c.moving = false; c.idle++;
    if (c.idle > 200 && c.timer > 60) c.lying = true;          // as soltas também tiram uma sonequinha
    if (--c.timer <= 0) { pickTarget(c); c.mode = 'walk'; c.timer = 260; c.lying = false; c.idle = 0; }
    return;
  }
  const dx = c.tx - c.x, dy = c.ty - c.y, d = Math.hypot(dx, dy);
  if (d < 2 || --c.timer <= 0) { c.mode = 'idle'; c.timer = 60 + ((Math.random() * 360) | 0); c.idle = 0; c.moving = false; return; }
  const moved = step(c, dx / d, dy / d, 0.42);
  if (Math.abs(dx) > 0.5) c.dir = dx > 0 ? 1 : -1;
  c.moving = moved;
  if (!moved) { c.mode = 'idle'; c.timer = 30; c.idle = 0; }
}
function inputVec() {
  let x = axis.x, y = axis.y;
  const kx = (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0), ky = (held.has('down') ? 1 : 0) - (held.has('up') ? 1 : 0);
  if (kx || ky) { const n = Math.hypot(kx, ky); x = kx / n; y = ky / n; }
  return { x, y, m: Math.min(1, Math.hypot(x, y)) };
}

/* ---------- ações do botão A ---------- */
function select(i) { sel = i; const c = cats[i]; c.lying = false; c.idle = 0; audio(); }
function say(c, text, t) { c.bubble = { text, t: t || 60 }; }
function wake(c) { c.lying = false; c.idle = 0; }

function actionA() {
  audio();
  if (mode === 'pick') { if (!starting) pickGo(); return; }
  const c = cats[sel]; if (starting || beginning || c.fight) return;
  if (c.hide) { exitBox(c); return; }
  if (c.entering) return;
  wake(c);
  if (c.scratch > 0) { c.scratch = Math.max(c.scratch, 70); return; }
  const pl = plateAt(c);
  if (pl) { meow(); say(c, 'MIAU!'); c.hop = 10; if (pl.id === 'new') go(NEXT_PAGE, pl); else openPick(); return; }       // A em cima da placa
  if (c.potty) return;
  if (inBox(c)) { startPotty(c); return; }
  if (nearCardBox(c)) { enterBox(c); return; }
  if (nearBird(c)) { say(c, 'MIAU!'); meow(); c.hop = 10; scareBird(); return; }
  if (nearYarn(c)) { c.dir = yarn.x >= c.x ? 1 : -1; c.slap = 18; c.pending = 'yarn'; return; }
  if (nearBush(c)) { c.dir = G.BUSH.x >= c.x ? 1 : -1; c.slap = 18; c.pending = 'bush'; return; }
  if (nearTree(c)) { startScratch(c); return; }
  say(c, 'MIAU!'); meow(); c.hop = 10;
  let best = null, bd = 1e9;
  cats.forEach((o, i) => { if (i === sel || o.fight || o.scratch || o.hide || o.entering) return; const d = Math.hypot(o.x - c.x, (o.y - c.y) * 2); if (d < bd) { bd = d; best = o; } });
  if (best && bd < 26) startFight(c, best);
}

/* briga: um tapinha de cada */
function startFight(a, b) {
  const f = { a, b, t: 0 };
  a.fight = b.fight = f; wake(a); wake(b);
  a.dir = b.x >= a.x ? 1 : -1; b.dir = -a.dir;
  a.moving = b.moving = false; a.mode = b.mode = 'idle'; a.timer = b.timer = 80;
}
function hit(att, tgt) { tap(); tgt.recoil = 8; tgt.ox = att.dir * 2; fx.push({ x: tgt.x + tgt.dir * 4, y: tgt.y - 12, t: 0 }); }
function updateFight(f) {
  f.t++;
  if (f.t === 14) f.a.slap = 18;
  if (f.t === 14 + 9) hit(f.a, f.b);
  if (f.t === 44) f.b.slap = 18;
  if (f.t === 44 + 9) hit(f.b, f.a);
  if (f.t === 30) say(f.b, 'GRR!', 36);
  if (f.t === 64) say(f.a, 'HMPF!', 40);
  if (f.t === 70) [f.a, f.b].forEach(c => { c.kick = { vx: -c.dir * 0.7, t: 14 }; c.hop = 10; c.fight = null; c.mode = 'idle'; c.timer = 70; });
}

/* novelo de lã: a patada empurra, ele rola, gira e solta o fio */
function batYarn(c) {
  const dx = yarn.x - c.x, dy = yarn.y - c.y, an = Math.atan2(dy, dx) + rand(-0.5, 0.5), sp = rand(1.7, 2.5);
  yarn.vx = Math.cos(an) * sp; yarn.vy = Math.sin(an) * sp * 0.7; boing();
}
function updateYarn() {
  yarn.trail.forEach(p => p.a++);
  while (yarn.trail.length && yarn.trail[0].a > 220) yarn.trail.shift();
  const sp = Math.hypot(yarn.vx, yarn.vy);
  if (sp < 0.04) { yarn.vx = yarn.vy = 0; return; }
  const B = G.BOUNDS; let nx = yarn.x + yarn.vx, ny = yarn.y + yarn.vy;
  if (nx < B.x0 || nx > B.x1) { yarn.vx *= -0.7; nx = yarn.x; }
  if (ny < B.y0 + 4 || ny > B.y1) { yarn.vy *= -0.7; ny = yarn.y; }
  if (G.blocked(nx, ny)) { yarn.vx *= -0.6; yarn.vy *= -0.6; nx = yarn.x; ny = yarn.y; }
  yarn.x = nx; yarn.y = ny; yarn.rot += sp * 0.45 * (yarn.vx < 0 ? -1 : 1);
  yarn.vx *= 0.965; yarn.vy *= 0.965;
  if (tick % 2 === 0) yarn.trail.push({ x: yarn.x, y: yarn.y, a: 0 });
}

/* caixa de areia: agacha, faz o cocozinho e cobre com areia */
function startPotty(c) {
  c.potty = { t: 0, m: null }; c.moving = false; c.mode = 'idle'; c.timer = 200; c.lying = false;
  c.x = Math.min(BOX.x + BOX.w - 8, Math.max(BOX.x + 8, c.x)); c.y = Math.min(126, Math.max(120, c.y));
}
function endPotty(c) { if (c.potty.m) c.potty.m.st = 'cov'; c.potty = null; c.timer = 60; }
function updatePotty(c) {
  const p = c.potty, t = ++p.t;
  c.moving = false;
  if (t === 45) {                                      // plop
    p.m = { x: Math.round(c.x - c.dir * 6), y: Math.round(c.y), st: 'poo' }; marks.push(p.m); if (marks.length > 8) marks.shift();
    tone('square', 160, 90, 0.1, 0.12); say(c, 'UFA!', 40);
  }
  if (t === 62) c.dir = -c.dir;                        // vira para cobrir
  if (t === 66 || t === 86 || t === 106) c.slap = 18;
  if (c.slap === 9 && t > 66) { claw(); for (let i = 0; i < 4; i++) parts.push({ x: p.m.x + rand(-2, 2), y: p.m.y - 2, vx: rand(-0.6, 0.6), vy: rand(-1, -0.3), g: 0.07, life: 26, w: 1, h: 1, c: Math.random() < 0.5 ? '#ecd596' : '#d9bd78' }); }
  if (t === 128) { p.m.st = 'cov'; jingle(); say(c, 'PRONTO!', 50); c.hop = 8; c.potty = null; c.timer = 80; }
}
/* caixa de papelão: a gatinha entra e só os olhos aparecem */
function enterBox(c) { c.entering = true; c.lying = false; c.idle = 0; c.moving = true; c.mode = 'idle'; c.timer = 200; tone('triangle', 500, 700, 0.08, 0.08); }
function exitBox(c) { c.hide = false; c.entering = false; c.x = CARD_BOX.cx; c.y = CARD_BOX.fy + 6; c.hop = 10; c.idle = 0; c.timer = 80; c.dir = 1; tone('triangle', 700, 500, 0.08, 0.08); }
function updateEnter(c) {
  const dx = CARD_BOX.cx - c.x, dy = CARD_BOX.fy - 2 - c.y, d = Math.hypot(dx, dy);
  if (Math.abs(dx) > 0.5) c.dir = dx > 0 ? 1 : -1;
  if (d < 1.5) { c.entering = false; c.hide = true; c.moving = false; c.x = CARD_BOX.cx; c.y = CARD_BOX.fy - 2; return; }
  c.x += dx / d * 0.8; c.y += dy / d * 0.8; c.moving = true;
}
/* passarinho na cerca: canta de vez em quando e voa embora quando chegam perto */
function scareBird() {
  if (bird.st !== 'perch') return;
  bird.st = 'fly'; bird.dir = Math.random() < 0.5 ? -1 : 1; bird.vx = bird.dir * 1.7; bird.vy = -1.3; bird.t = 0; bird.wait = 420 + ((Math.random() * 300) | 0);
  tone('sine', 2400, 3000, 0.06, 0.05); tone('sine', 3000, 2400, 0.06, 0.05, 0.08);
}
function updateBird() {
  const b = bird; b.t++;
  if (b.st === 'perch') {
    if (--b.chirp <= 0) { b.chirp = 150 + ((Math.random() * 200) | 0); b.say = 40; tone('sine', 2300, 3100, 0.05, 0.05); tone('sine', 3100, 2500, 0.05, 0.05, 0.09); tone('sine', 2500, 3200, 0.05, 0.05, 0.18); }
    if (b.say > 0) b.say--;
    if (cats.some(c => !c.hide && Math.abs(c.x - b.x) < 12 && c.y < 70)) scareBird();
  } else if (b.st === 'fly') {
    b.x += b.vx; b.y += b.vy; b.vy += 0.02;
    if (b.y < 8) b.vy = Math.max(b.vy, 0.2);
    if (b.x < -14 || b.x > W + 14) { b.st = 'away'; }
  } else if (b.st === 'away') {
    if (--b.wait <= 0) {                               // volta de um dos lados e pousa em outra estaca
      let p; do { p = (Math.random() * POSTS.length) | 0; } while (p === b.post);
      b.post = p; b.tx = POSTS[p] + 1; b.ty = 37; b.dir = Math.random() < 0.5 ? -1 : 1;
      b.x = b.dir > 0 ? -10 : W + 10; b.y = 14; b.st = 'land'; b.t = 0;
    }
  } else if (b.st === 'land') {
    const dx = b.tx - b.x, dy = b.ty - b.y, d = Math.hypot(dx, dy), sp = Math.max(0.5, Math.min(1.6, d / 14));
    if (d < 1.2) { b.st = 'perch'; b.x = b.tx; b.y = b.ty; b.dir = b.x < 60 ? 1 : -1; b.chirp = 40; }
    else { b.x += dx / d * sp; b.y += dy / d * sp + Math.sin(b.t / 5) * 0.15; b.dir = dx >= 0 ? 1 : -1; }
  }
}
function drawBird() {
  const b = bird, x = Math.round(b.x), y = Math.round(b.y), d = b.dir, flying = b.st === 'fly' || b.st === 'land';
  const px = (dx, dy, w, h, col) => { sg.fillStyle = col; sg.fillRect(d > 0 ? x + dx : x - dx - w + 1, y + dy, w, h); };
  if (flying) {
    const up = (b.t >> 2) & 1;
    px(-3, -4, 6, 4, '#3d6fc4'); px(-3, -2, 5, 2, '#fff3d0'); px(2, -6, 3, 3, '#3d6fc4'); px(5, -5, 1, 1, '#ffb02e'); px(4, -5, 1, 1, '#1b2a3a');   // corpo, cabeça, bico, olho
    px(-6, -3, 3, 1, '#2d559e');                                       // cauda
    if (up) { px(-2, -9, 4, 5, '#5a8be0'); px(-1, -9, 2, 1, '#8fb4f0'); } else { px(-2, -1, 4, 4, '#5a8be0'); px(-1, 2, 2, 1, '#8fb4f0'); }   // asa
  } else {
    const bob = b.say > 0 ? ((b.t >> 2) & 1) : (((b.t >> 5) % 6) === 0 ? 1 : 0);
    px(-3, -5, 6, 4, '#3d6fc4'); px(-3, -3, 5, 2, '#fff3d0'); px(-2, -5, 4, 1, '#5a8be0'); px(1, -8 + bob, 3, 3, '#3d6fc4'); px(4, -7 + bob, 1, 1, '#ffb02e'); px(3, -7 + bob, 1, 1, '#1b2a3a');
    px(-7, -5 + (((b.t >> 5) % 5) === 0 ? 1 : 0), 4, 1, '#2d559e'); px(-1, -1, 1, 1, '#c9825b'); px(1, -1, 1, 1, '#c9825b');
    if (b.say > 0) [[6, -14 - ((b.t >> 3) & 1)], [10, -11 + ((b.t >> 3) & 1)]].forEach(([dx, dy]) => {      // notinhas musicais
      const nx = d > 0 ? x + dx : x - dx, ny = y + dy;
      sg.fillStyle = '#1b2a3a'; sg.fillRect(nx, ny - 1, 3, 6); sg.fillRect(nx - 1, ny + 3, 4, 3);
      sg.fillStyle = '#ffe066'; sg.fillRect(nx + 1, ny, 1, 4); sg.fillRect(nx, ny + 3, 2, 2);
    });
  }
}
/* arbusto: balança e sai um rato correndo */
function startRat() {
  bushShake = 30; tone('sawtooth', 200, 260, 0.2, 0.05);
  for (let i = 0; i < 6; i++) parts.push({ x: G.BUSH.x + rand(-7, 7), y: G.BUSH.y - rand(2, 8), vx: rand(-0.4, 0.4), vy: rand(0.1, 0.4), g: 0.02, life: 50, w: 2, h: 1, c: Math.random() < 0.5 ? '#63c85e' : '#2f8a3c', sway: rand(0, 6) });
}
function updateRat() {
  if (bushShake > 0 && --bushShake === 0) {
    rat = { x: G.BUSH.x - 2, y: G.BUSH.y + 6, vy: 0.18, t: 0 };
    tone('square', 1500, 2100, 0.05, 0.06);
    cats.forEach(c => { if (!c.fight && !c.scratch && !c.potty && Math.hypot(c.x - rat.x, c.y - rat.y) < 70) { c.dir = rat.x >= c.x ? 1 : -1; c.lying = false; c.idle = 0; say(c, '!', 45); } });
  }
  if (!rat) return;
  rat.t++; rat.x -= 1.5; rat.y += rat.vy * 0.5;
  if (rat.t % 14 === 0) tone('square', 1700, 2000, 0.025, 0.035);
  if (rat.x < -12) rat = null;
}

/* arranhar a árvore */
function startScratch(c) {
  const t = trunk(); c.side = c.x <= t.x ? -1 : 1;
  c.scratch = 78; c.sx = t.x + c.side * 11; c.sy = t.y + 2; c.dir = -c.side; c.moving = false; c.mode = 'idle'; c.timer = 60;
}
function endScratch(c, done) {
  c.scratch = 0;
  if (done) { G.addMark(); for (let i = 0; i < 3; i++) leaf(); }
}
function leaf() {
  parts.push({ x: G.TREE.x + rand(-14, 14), y: G.TREE.y - rand(34, 44), vx: rand(-0.15, 0.15), vy: 0.22, g: 0, life: 150, w: 2, h: 1, c: Math.random() < 0.5 ? '#63c85e' : '#46b04e', sway: rand(0, 6) });
}
function updateScratch(c) {
  c.x += (c.sx - c.x) * 0.2; c.y += (c.sy - c.y) * 0.2;
  if (Math.abs(c.sx - c.x) < 0.6) c.x = c.sx; if (Math.abs(c.sy - c.y) < 0.6) c.y = c.sy;
  if (c.scratch % 7 === 0) {                           // lascas de casca a cada arranhão
    claw();
    const t = trunk();
    for (let i = 0; i < 2; i++) parts.push({ x: t.x + c.side * -3, y: t.y - rand(4, 12), vx: c.side * rand(0.1, 0.7), vy: rand(-0.8, -0.2), g: 0.06, life: 32, w: 1, h: 1, c: Math.random() < 0.5 ? '#8a5a2b' : '#d9a76a' });
  }
  if (c.scratch % 22 === 0) leaf();
  if (--c.scratch <= 0) endScratch(c, true);
}

/* ---------- atualização ---------- */
function update() {
  tick++;
  if (pressed > 0) pressed--;
  if (lockShake > 0) lockShake--;
  if (starting) { starting.t++; if (starting.t === 46) window.location.href = starting.url; return; }
  if (mode === 'pick') {                                // escolhendo a fase: esquerda/direita troca o cartão
    const v = inputVec(), d = v.x > 0.5 ? 1 : v.x < -0.5 ? -1 : 0;
    if (d && d !== lastDir) { pk = (pk + d + 3) % 3; tone('square', 660, 660, 0.04, 0.08); }
    lastDir = d; return;
  }
  const v = inputVec();
  cats.forEach((c, i) => {
    if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
    if (c.slap > 0) { c.slap--; if (c.slap === 9 && c.pending === 'yarn') { batYarn(c); c.pending = null; } if (c.slap === 9 && c.pending === 'bush') { startRat(); c.pending = null; } }
    if (c.recoil > 0 && --c.recoil === 0) c.ox = 0;
    if (c.hop > 0) c.hop--;
    if (c.kick) { step(c, c.kick.vx, 0, 1); if (--c.kick.t <= 0) c.kick = null; }
    if (c.fight) { c.moving = false; return; }
    if (c.entering) { updateEnter(c); return; }
    if (c.hide) { c.moving = false; if (i === sel && v.m > 0.3) exitBox(c); return; }
    if (c.potty) {
      if (i === sel && v.m > 0.3) endPotty(c); else { updatePotty(c); return; }
    }
    if (c.scratch > 0) {
      if (i === sel && v.m > 0.3) endScratch(c, false); else { updateScratch(c); return; }
    }
    if (i === sel) {
      if (v.m > 0.15) {
        wake(c);
        step(c, v.x / v.m, v.y / v.m, 0.35 + 0.55 * v.m);   // analógico: quanto mais longe, mais rápido
        if (Math.abs(v.x) > 0.25) c.dir = v.x > 0 ? 1 : -1;
        c.moving = true; c.mode = 'idle'; c.timer = 40;
      } else {
        c.moving = false;
        if (!c.slap && !c.pending && ++c.idle > IDLE_LIE) c.lying = true;
      }
    } else if (!c.kick && !c.slap) wander(c);
  });
  new Set(cats.map(c => c.fight).filter(Boolean)).forEach(updateFight);
  updateYarn(); updateRat(); updateBird();
  for (let i = fx.length - 1; i >= 0; i--) if (++fx[i].t > 12) fx.splice(i, 1);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life--; p.x += p.vx + (p.sway !== undefined ? Math.sin(tick / 9 + p.sway) * 0.25 : 0); p.vy += p.g; p.y += p.vy;
    if (p.life <= 0) parts.splice(i, 1);
  }
}

/* ---------- desenho ---------- */
function drawBubble(text, cx, y) {
  const w = G.textWidth(text) + 6, x = Math.round(cx - w / 2);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(x, y, w, 11); sg.fillRect(x + 1, y - 1, w - 2, 13);
  sg.fillStyle = '#fff'; sg.fillRect(x + 1, y + 1, w - 2, 9); sg.fillRect(x + 2, y, w - 4, 11);
  sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 1, y + 12, 3, 1); sg.fillStyle = '#fff'; sg.fillRect(cx - 1, y + 11, 3, 1); sg.fillRect(cx, y + 12, 1, 1);
  G.drawText(sg, text, x + 3, y + 3, '#1b2a3a');
}
function drawABadge(x, y) {                            // dica: "aperte A"
  G.disc(sg, x, y, 5, '#1b2a3a'); G.disc(sg, x, y, 4, '#d4665a'); G.drawText(sg, 'A', x - 1, y - 2, '#fff');
}
function drawCat(c, i) {
  const walk = (tick >> 3) % 2 ? 'w1' : 'w2', tail = ((tick / 22) | 0) % 2 ? 'A' : 'B';
  const scratching = c.scratch > 0;
  const pose = scratching ? 'up' + (((tick / 7) | 0) % 2) : c.lying ? 'lie' : c.moving ? walk : 'stand';
  const squat = c.potty && c.potty.t < 45;
  const px = Math.round(c.x + c.ox + (squat ? ((tick >> 2) & 1) : 0)), py = Math.round(c.y);
  const hop = c.hop > 0 ? Math.round(Math.sin(c.hop / 10 * Math.PI) * 4) : (squat ? -1 : 0);
  sg.fillStyle = 'rgba(15,40,15,0.28)';
  const sh = c.lying ? 8 : hop > 2 ? 4 : 6; sg.fillRect(px - sh, py - 1, sh * 2, 1); sg.fillRect(px - sh - 1, py, sh * 2 + 2, 1);
  const img = G.catSprite(c, pose, tail), dy = py - 16 - hop;
  if (c.dir < 0) { sg.save(); sg.translate(px, 0); sg.scale(-1, 1); sg.drawImage(img, -8, dy); sg.restore(); } else sg.drawImage(img, px - 8, dy);
  if (c.slap > 0) {                                    // tapinha / patada: pata esticada à frente
    const p = 1 - c.slap / 18, e = Math.round(Math.sin(p * Math.PI) * 5);
    const x0 = c.dir > 0 ? px + 5 + e : px - 8 - e, yy = py - 9 - hop;
    sg.fillStyle = c.pal.k; sg.fillRect(x0, yy, 4, 4);
    sg.fillStyle = c.pal.o; sg.fillRect(x0 + 1, yy + 1, 2, 2);
    sg.fillStyle = c.pal.w; sg.fillRect(c.dir > 0 ? x0 + 2 : x0 + 1, yy + 1, 1, 1);
  }
  if (c.lying) {                                       // zzz
    const zt = (tick >> 4) % 3;
    G.drawTextOutlined(sg, 'Z', px + c.dir * 8, py - 15 - zt, '#fff', '#1b2a3a');
    if (zt > 0) G.drawTextOutlined(sg, 'Z', px + c.dir * 12, py - 21 - zt, '#fff', '#1b2a3a');
  }
  if (i === sel && !starting) {                        // indicador da gatinha controlada
    const bob = (tick >> 4) % 2, ax = px, ay = py - 22 - bob - hop;
    sg.fillStyle = '#1b2a3a'; sg.fillRect(ax - 3, ay - 1, 7, 1); sg.fillRect(ax - 2, ay, 5, 1); sg.fillRect(ax - 1, ay + 1, 3, 1); sg.fillRect(ax, ay + 2, 1, 1);
    sg.fillStyle = '#fff'; sg.fillRect(ax - 2, ay - 1, 5, 1); sg.fillRect(ax - 1, ay, 3, 1); sg.fillRect(ax, ay + 1, 1, 1);
    if (!c.bubble) { const tw = G.textWidth(c.nome); G.drawTextOutlined(sg, c.nome, Math.round(px - tw / 2), ay - 9, '#fff', '#1b2a3a'); }
    if (!c.bubble && !c.scratch && !c.fight && !c.slap && !c.lying && !c.potty && canInteract(c)) drawABadge(px + 13, py - 26 - bob);
  }
  if (c.bubble) {                                      // em briga, o balão sai para longe do oponente
    const away = c.fight ? -(c.dir) * (G.textWidth(c.bubble.text) / 2 + 4) : 0;
    drawBubble(c.bubble.text, Math.round(px + away), py - 36 - hop);
  }
}

function drawButton(B) {
  const isPressed = pressed > 0 && pressedId === B.id, sunk = isPressed ? 2 : cats.some(c => plateAt(c) === B) ? 1 : 0, ready = plateAt(cats[sel]) === B, pulse = ((tick / 20) | 0) % 2;
  const x = B.x, y = B.y + sunk, w = B.w, h = B.h;
  sg.fillStyle = 'rgba(15,40,15,0.30)'; sg.fillRect(x + 2, B.y + h + 1, w, 2);
  if (sunk < 2) { sg.fillStyle = '#6b3f1c'; sg.fillRect(x, y + 3 - sunk, w, h); }      // lateral de madeira (3D)
  sg.fillStyle = '#3b2314'; sg.fillRect(x - 1, y - 1, w + 2, h + 2);                   // contorno
  sg.fillStyle = ready ? '#d9984f' : '#c98a4a'; sg.fillRect(x, y, w, h);               // tampo
  sg.fillStyle = '#b5763a'; sg.fillRect(x, y + 6, w, 1); sg.fillRect(x, y + 12, w, 1); // veios das tábuas
  sg.fillStyle = '#e8b676'; sg.fillRect(x, y, w, 1); sg.fillRect(x, y, 1, h);
  sg.fillStyle = '#9a6430'; sg.fillRect(x + w - 1, y, 1, h);
  [[3, 3], [w - 5, 3], [3, h - 5], [w - 5, h - 5]].forEach(([nx, ny]) => { sg.fillStyle = '#ffd98a'; sg.fillRect(x + nx, y + ny, 2, 2); sg.fillStyle = '#6b3f1c'; sg.fillRect(x + nx + 1, y + ny + 1, 1, 1); });
  if ((pulse || ready) && !starting) { sg.fillStyle = '#fff3c4'; sg.fillRect(x - 2, y + 4, 1, h - 8); sg.fillRect(x + w + 1, y + 4, 1, h - 8); }
  const tw = G.textWidth(B.label), tx = x + 12 + (((w - 24) - tw) >> 1), ty = y + 6;
  G.drawText(sg, B.label, tx, ty + 1, '#5a3418'); G.drawText(sg, B.label, tx, ty, '#fff6d8');
  const icon = B.id === 'new' ? [[3, 7, 2, 2], [6, 6, 2, 2], [9, 7, 2, 2], [5, 9, 5, 3]] : [[4, 5, 2, 8], [6, 6, 2, 6], [8, 7, 2, 4], [10, 8, 1, 2]];   // pata / "play"
  sg.fillStyle = '#5a3418'; icon.forEach(([a, b, c2, d]) => sg.fillRect(x + a, y + b + 1, c2, d));
  sg.fillStyle = '#fff6d8'; icon.forEach(([a, b, c2, d]) => sg.fillRect(x + a, y + b, c2, d));
  if (B.id === 'cont' && PROGRESS() === 0) { sg.fillStyle = 'rgba(60,40,20,0.35)'; sg.fillRect(x, y, w, h); }
  const ax = x + w - 9 + ((tick >> 4) % 2);
  G.drawText(sg, '>', ax, y + 7, '#5a3418'); G.drawText(sg, '>', ax, y + 6, '#fff6d8');
}

/* tela de escolher a fase (CONTINUAR) */
const PICK = [{ n: 1, nome: 'MIA' }, { n: 2, nome: 'TINA' }, { n: 3, nome: 'LUNA' }];
const PROGRESS = () => (window.PROG ? PROG.get() : 0), isOpen = n => (window.PROG ? PROG.unlocked(n) : n === 1);
const CARD = { w: 44, h: 86, y: 22, gap: 6, x0: 8 };
function drawLock(cx, cy) {
  sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 6, cy - 4, 12, 10); sg.fillRect(cx - 4, cy - 10, 8, 7);
  sg.fillStyle = '#9aa5ae'; sg.fillRect(cx - 3, cy - 9, 6, 6); sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 1, cy - 8, 2, 5);
  sg.fillStyle = '#ffd84a'; sg.fillRect(cx - 5, cy - 3, 10, 8); sg.fillStyle = '#b9871c'; sg.fillRect(cx - 5, cy + 3, 10, 2); sg.fillStyle = '#1b2a3a'; sg.fillRect(cx - 1, cy, 2, 3);
}
function drawPick() {
  sg.fillStyle = 'rgba(12,20,34,0.86)'; sg.fillRect(0, 0, W, H);
  const t = 'ESCOLHA A FASE'; G.drawTextOutlined(sg, t, Math.round((W - G.textWidth(t)) / 2), 7, '#ffe9a8', '#1d4e89');
  const done = PROGRESS(), tail = ((tick / 22) | 0) % 2 ? 'A' : 'B';
  PICK.forEach((p, i) => {
    const x = CARD.x0 + i * (CARD.w + CARD.gap), y = CARD.y + (i === pk ? -((tick >> 4) & 1) : 0), open = isOpen(p.n), sel2 = i === pk, cat = cats[i];
    const shake = sel2 && lockShake > 0 ? ((lockShake >> 1) & 1 ? 2 : -2) : 0, X = x + shake;
    sg.fillStyle = sel2 ? '#ffd84a' : open ? cat.pal.o : '#4a5563'; sg.fillRect(X - 2, y - 2, CARD.w + 4, CARD.h + 4);
    sg.fillStyle = '#0f1722'; sg.fillRect(X - 1, y - 1, CARD.w + 2, CARD.h + 2);
    sg.fillStyle = open ? '#233a5c' : '#222a35'; sg.fillRect(X, y, CARD.w, CARD.h);
    sg.fillStyle = open ? '#2f4d78' : '#2a323e'; sg.fillRect(X, y, CARD.w, 24);
    G.drawText(sg, 'FASE ' + p.n, X + Math.round((CARD.w - G.textWidth('FASE ' + p.n)) / 2), y + 9, open ? '#fff' : '#7d8794');
    const img = G.catSprite(cat, 'stand', tail);
    sg.globalAlpha = open ? 1 : 0.28; sg.drawImage(img, X + (CARD.w - 32) / 2, y + 28, 32, 32); sg.globalAlpha = 1;
    if (!open) drawLock(X + CARD.w / 2, y + 42);
    G.drawText(sg, p.nome, X + Math.round((CARD.w - G.textWidth(p.nome)) / 2), y + 66, open ? '#ffe9a8' : '#7d8794');
    const st = !open ? 'BLOQUEADA' : done >= p.n ? 'COMPLETA' : 'JOGAR', col = !open ? '#7d8794' : done >= p.n ? '#8fe07a' : '#ffd84a';
    G.drawText(sg, st, X + Math.round((CARD.w - G.textWidth(st)) / 2), y + 77, col);
    if (sel2) { const ax = X + CARD.w / 2, ay = y - 8 - ((tick >> 4) & 1); sg.fillStyle = '#ffd84a'; sg.fillRect(ax - 3, ay, 7, 1); sg.fillRect(ax - 2, ay + 1, 5, 1); sg.fillRect(ax - 1, ay + 2, 3, 1); sg.fillRect(ax, ay + 3, 1, 1); }
  });
  const h = 'A: JOGAR   B: VOLTAR'; G.drawText(sg, h, Math.round((W - G.textWidth(h)) / 2), 128, '#c8d4e6');
}
function openPick() { mode = 'pick'; pk = Math.min(2, PROGRESS()); lastDir = 0; lockShake = 0; }
function pickGo() {
  const p = PICK[pk];
  if (!isOpen(p.n)) { lockShake = 14; tone('square', 180, 110, 0.12, 0.12); return; }
  go(window.ROTAS['f' + p.n], { x: CARD.x0 + pk * (CARD.w + CARD.gap) + CARD.w / 2, y: CARD.y + 40 });
}

function drawThread() {                                // fio do novelo
  const t = yarn.trail;
  for (let k = 1; k < t.length; k++) {
    const a = t[k - 1], b = t[k]; if (Math.hypot(a.x - b.x, a.y - b.y) > 10) continue;
    sg.globalAlpha = Math.max(0.15, 1 - b.a / 220); sg.fillStyle = '#ff7aa8';
    const n = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y), 1);
    for (let s = 0; s <= n; s++) sg.fillRect(Math.round(a.x + (b.x - a.x) * s / n), Math.round(a.y + (b.y - a.y) * s / n), 1, 1);
  }
  sg.globalAlpha = 1;
}

function drawTitle() {
  const cx = 73, l1 = 'A LENDA DAS', l2 = 'TRÊS PATINHAS', l3 = 'MISSÃO ROMROM';
  G.drawTextOutlined(sg, l1, Math.round(cx - G.textWidth(l1) / 2), 3, '#ffe9a8', '#1d4e89');
  G.drawTextOutlined(sg, l2, Math.round(cx - G.textWidth(l2, 2) / 2), 16, '#ffffff', '#1d4e89', 2);
  G.drawTextOutlined(sg, l3, Math.round(cx - G.textWidth(l3) / 2), 31, '#ffb066', '#1d4e89');
}

function trap(y0, y1, l0, r0, l1, r1, col) {            // trapézio preenchido linha a linha (topo y0 mais estreito, base y1 mais larga)
  sg.fillStyle = col;
  for (let y = y0; y < y1; y++) { const t = (y - y0) / Math.max(1, y1 - y0 - 1), l = Math.round(l0 + (l1 - l0) * t), r = Math.round(r0 + (r1 - r0) * t); sg.fillRect(l, y, r - l, 1); }
}
function drawSandbox() {                                // caixa de areia em perspectiva: fundo estreito, frente larga, com a parede da frente aparecendo
  sg.fillStyle = 'rgba(15,40,15,0.28)'; sg.fillRect(BOX.x + 3, 135, 38, 2); sg.fillRect(BOX.x + 5, 137, 34, 1);
  trap(110, 131, 10, 38, 3, 45, '#3b2314');             // contorno
  trap(111, 130, 11, 37, 4, 44, '#b5763a');             // borda de cima (madeira)
  trap(111, 112, 11, 37, 11, 37, '#d9984f');
  trap(114, 127, 14, 34, 8, 40, '#8a5a2b');             // parede de trás vista por dentro
  trap(116, 127, 14, 34, 8, 40, '#c9b06a');             // areia (sombra da parede)
  trap(117, 127, 15, 33, 9, 39, '#ecd596');
  for (let i = 0; i < 12; i++) {                        // grãos e marcas de rastelo
    const y = 118 + ((i * 5) % 9), t = (y - 117) / 10, l = 15 - 6 * t, r = 33 + 6 * t;
    sg.fillStyle = i % 3 ? '#f6e6b0' : '#d9bd78'; sg.fillRect(Math.round(l + 2 + ((i * 7) % Math.max(4, r - l - 4))), y, i % 3 ? 2 : 1, 1);
  }
  [120, 123, 126].forEach((y, k) => { const t = (y - 117) / 10; sg.fillStyle = '#d9bd78'; sg.fillRect(Math.round(15 - 6 * t) + 3, y, Math.round(18 + 12 * t) - 6, 1); });
  sg.fillStyle = '#3b2314'; sg.fillRect(2, 130, 44, 1);                     // frente: parede externa
  sg.fillStyle = '#8a5a2b'; sg.fillRect(3, 131, 42, 4); sg.fillStyle = '#a56b3a'; sg.fillRect(3, 131, 42, 1); sg.fillStyle = '#6b4220'; sg.fillRect(3, 134, 42, 1);
  sg.fillStyle = '#6b4220'; sg.fillRect(15, 132, 1, 2); sg.fillRect(30, 132, 1, 2);
  sg.fillStyle = '#3b2314'; sg.fillRect(2, 131, 1, 4); sg.fillRect(45, 131, 1, 4); sg.fillRect(3, 135, 42, 1);
}
function drawMarks() {
  marks.forEach(m => {
    if (m.st === 'poo') { sg.fillStyle = '#3b2314'; sg.fillRect(m.x - 2, m.y - 2, 5, 3); sg.fillStyle = '#6b3f1c'; sg.fillRect(m.x - 1, m.y - 3, 3, 1); sg.fillRect(m.x - 1, m.y - 2, 3, 2); sg.fillStyle = '#8a5a2b'; sg.fillRect(m.x - 1, m.y - 3, 1, 1); }
    else { sg.fillStyle = '#9a8340'; sg.fillRect(m.x - 3, m.y - 1, 7, 1); sg.fillStyle = '#c9ad5c'; sg.fillRect(m.x - 2, m.y - 2, 5, 1); sg.fillStyle = '#e8d08a'; sg.fillRect(m.x - 1, m.y - 3, 3, 1); sg.fillStyle = '#fff3c4'; sg.fillRect(m.x - 1, m.y - 3, 1, 1); }
  });
}
function drawRat(r) {
  const x = Math.round(r.x), y = Math.round(r.y), f = (r.t >> 1) & 1;
  sg.fillStyle = 'rgba(15,40,15,0.28)'; sg.fillRect(x - 4, y, 9, 1);
  sg.fillStyle = '#e8a0a8'; sg.fillRect(x + 4, y - 2 - f, 3, 1); sg.fillRect(x + 6, y - 3 - f, 2, 1);              // rabo (corre para a esquerda, rabo à direita)
  sg.fillStyle = '#6f7180'; sg.fillRect(x - 3, y - 4, 8, 3); sg.fillStyle = '#8d8f9c'; sg.fillRect(x - 3, y - 4, 8, 1);
  sg.fillStyle = '#6f7180'; sg.fillRect(x - 5, y - 4, 3, 3); sg.fillStyle = '#e8a0a8'; sg.fillRect(x - 6, y - 3, 1, 1);        // focinho
  sg.fillStyle = '#e8a0a8'; sg.fillRect(x - 3, y - 6, 2, 2); sg.fillStyle = '#1b2a3a'; sg.fillRect(x - 4, y - 4, 1, 1);        // orelha e olho
  sg.fillStyle = '#4a4c58'; sg.fillRect(x - 3 + f * 2, y - 1, 2, 1); sg.fillRect(x + 2 - f * 2, y - 1, 2, 1);                // patinhas
}
function drawCardboard() {                              // caixa de papelão aberta, com abas, vista em 3/4; alça vazada na frente
  const x0 = 28, x1 = 46, yb = CARD_BOX.fy, yt = yb - 13, K = '#7a5630';
  sg.fillStyle = 'rgba(15,40,15,0.28)'; sg.fillRect(x0 + 1, yb, 24, 2); sg.fillRect(x0 + 4, yb + 2, 18, 1);
  // aba de trás, em pé
  sg.fillStyle = K; sg.fillRect(x0 + 3, yt - 9, 17, 10); sg.fillStyle = '#d8b27a'; sg.fillRect(x0 + 4, yt - 8, 15, 9); sg.fillStyle = '#e4c28e'; sg.fillRect(x0 + 4, yt - 8, 15, 1);
  sg.fillStyle = '#c9a06a'; for (let y = yt - 6; y < yt; y += 2) sg.fillRect(x0 + 5, y, 13, 1);           // ondulado do papelão
  // abertura (interior) em perspectiva
  trap(yt - 3, yt + 1, x0 + 4, x1 + 4, x0, x1, K); trap(yt - 2, yt + 1, x0 + 5, x1 + 3, x0 + 1, x1 - 1, '#8a5a2b');
  // lado direito (parede em perspectiva)
  for (let x = x1; x < x1 + 5; x++) { const dy = Math.round((x - x1) * 3 / 4); sg.fillStyle = x === x1 + 4 ? K : '#b08650'; sg.fillRect(x, yt - dy, 1, yb - yt); }
  // abas laterais abertas para fora
  trap(yt - 3, yt + 1, x1 + 4, x1 + 11, x1 + 4, x1 + 8, K); trap(yt - 2, yt + 1, x1 + 5, x1 + 10, x1 + 5, x1 + 7, '#e0b676');
  trap(yt, yt + 2, x0 - 5, x0 + 1, x0 - 4, x0, K); trap(yt, yt + 1, x0 - 4, x0, x0 - 3, x0, '#e0b676');
  // frente: aba da frente dobrada para baixo + parede
  sg.fillStyle = K; sg.fillRect(x0 - 1, yt, x1 - x0 + 2, yb - yt + 1); sg.fillStyle = '#c9a06a'; sg.fillRect(x0, yt + 1, x1 - x0, yb - yt - 1);
  sg.fillStyle = '#dcb67e'; sg.fillRect(x0, yt + 1, x1 - x0, 3); sg.fillStyle = '#a98250'; sg.fillRect(x0, yt + 4, x1 - x0, 1);             // aba dobrada
  sg.fillStyle = '#e8cc9c'; sg.fillRect(x0, yt + 1, x1 - x0, 1);
  sg.fillStyle = '#a98250'; sg.fillRect(x0 + 1, yb - 3, 1, 2); sg.fillRect(x1 - 2, yt + 6, 1, 2);                                          // marcas de fita / vinco
  // alça vazada (rasgo horizontal arredondado)
  const sx = 34, sy = yt + 6;
  sg.fillStyle = '#6b4a28'; sg.fillRect(sx - 1, sy, 10, 4); sg.fillRect(sx, sy - 1, 8, 6); sg.fillStyle = '#120b06'; sg.fillRect(sx, sy, 8, 4); sg.fillRect(sx + 1, sy - 0, 6, 4);
  sg.fillStyle = '#e8cc9c'; sg.fillRect(sx, sy + 5, 8, 1);
  cats.forEach(c => {                                  // olhinhos de quem está lá dentro, aparecendo pelo rasgo
    if (!c.hide) return;
    const blink = ((tick + (c.x | 0) * 7) % 150) < 6, look = ((tick >> 6) % 3) - 1;
    if (blink) return;
    sg.fillStyle = c.pal.e; sg.fillRect(sx + 2 + look, sy + 1, 1, 2); sg.fillRect(sx + 5 + look, sy + 1, 1, 2);
    sg.fillStyle = '#fff'; sg.fillRect(sx + 2 + look, sy + 1, 1, 1); sg.fillRect(sx + 5 + look, sy + 1, 1, 1);
  });
}
function drawHiddenTag(c, i) {                          // seta e nome acima da caixa quando a gatinha controlada está escondida
  if (i !== sel || starting) return;
  const bob = (tick >> 4) % 2, ax = CARD_BOX.cx, ay = 44 - bob;
  sg.fillStyle = '#1b2a3a'; sg.fillRect(ax - 3, ay - 1, 7, 1); sg.fillRect(ax - 2, ay, 5, 1); sg.fillRect(ax - 1, ay + 1, 3, 1); sg.fillRect(ax, ay + 2, 1, 1);
  sg.fillStyle = '#fff'; sg.fillRect(ax - 2, ay - 1, 5, 1); sg.fillRect(ax - 1, ay, 3, 1); sg.fillRect(ax, ay + 1, 1, 1);
  G.drawTextOutlined(sg, c.nome, Math.round(ax - G.textWidth(c.nome) / 2), ay - 9, '#fff', '#1b2a3a');
  drawABadge(ax + 20, ay + 2 - bob);
}
function render() {
  G.drawBack(sg); G.drawClouds(sg, tick); G.drawFront(sg);
  drawSandbox(); drawMarks();
  if (bushShake > 0) G.drawBush(sg, G.BUSH.x + (((tick >> 1) & 1) ? 1 : -1), G.BUSH.y, G.BUSH.br);
  G.BUTTONS.forEach(drawButton); drawThread();
  const items = cats.map((c, i) => ({ y: c.hide ? 300 : c.y, draw: () => c.hide ? drawHiddenTag(c, i) : drawCat(c, i) }));
  items.push({ y: CARD_BOX.fy, draw: drawCardboard });
  const shake = cats.some(c => c.scratch > 0) ? ((tick >> 2) & 1) : 0;
  if (rat) items.push({ y: rat.y, draw: () => drawRat(rat) });
  items.push({ y: G.TREE.y, draw: () => G.drawTree(sg, shake) }, { y: yarn.y, draw: () => G.drawYarn(sg, yarn) });
  items.sort((a, b) => a.y - b.y).forEach(it => it.draw());
  drawBird(); G.drawLeaves(sg, tick); G.drawButterflies(sg, tick);
  parts.forEach(p => { sg.globalAlpha = Math.min(1, p.life / 20); sg.fillStyle = p.c; sg.fillRect(Math.round(p.x), Math.round(p.y), p.w, p.h); }); sg.globalAlpha = 1;
  fx.forEach(e => {                                    // estrelinha do tapinha
    const s = e.t < 6 ? 2 : 1, x = Math.round(e.x), y = Math.round(e.y);
    sg.fillStyle = '#ffe066'; sg.fillRect(x - s - 1, y, 2 * s + 3, 1); sg.fillRect(x, y - s - 1, 1, 2 * s + 3);
    sg.fillStyle = '#fff'; sg.fillRect(x - 1, y - 1, 3, 3);
  });
  drawTitle();
  if (mode === 'pick') drawPick();
  if (starting) {                                      // transição: círculo preto que fecha a partir da placa
    const r = Math.max(0, 230 - starting.t * 6);
    sg.save(); sg.beginPath(); sg.rect(0, 0, W, H); sg.arc(starting.cx, starting.cy, r, 0, Math.PI * 2, true);
    sg.fillStyle = '#0f1722'; sg.fill('evenodd'); sg.restore();
  }
}

/* ---------- entrada ---------- */
function go(url, B) {                                  // B: placa (x,y,w,h) ou ponto (x,y) de onde o círculo preto fecha
  if (beginning) return; beginning = true;
  audio(); pressed = 12; pressedId = B.id || ''; jingle();
  const cx = B.w ? B.x + B.w / 2 : B.x, cy = B.h ? B.y + B.h / 2 : B.y;
  setTimeout(() => { starting = { t: 0, url, cx, cy }; }, 220);
}
addEventListener('pageshow', e => { if (e.persisted) { starting = null; beginning = false; mode = 'menu'; } });   // voltou pelo botão "voltar" do navegador
stage.addEventListener('pointerdown', e => {          // tocar numa gatinha seleciona
  e.preventDefault(); audio();
  const r = stage.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  let best = -1, bd = 14;
  cats.forEach((c, i) => { const d = Math.hypot(x - c.x, y - (c.y - 6)); if (d < bd) { bd = d; best = i; } });
  if (mode === 'pick') {                              // toque num cartão: seleciona; toque no cartão já selecionado: joga
    if (starting) return;
    PICK.forEach((p, i) => { const cx = CARD.x0 + i * (CARD.w + CARD.gap); if (x >= cx && x <= cx + CARD.w && y >= CARD.y && y <= CARD.y + CARD.h) { if (pk === i) pickGo(); else pk = i; } });
    if (y > 120) mode = 'menu';
    return;
  }
  if (best >= 0) select(best);
});

/* analógico: a roda gira para onde você toca e o pino segue o dedo */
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

function bindTap(id, fn) {
  const el = document.getElementById(id);
  el.addEventListener('pointerdown', e => { e.preventDefault(); el.classList.add('down'); fn(); });
  const up = () => el.classList.remove('down');
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => el.addEventListener(ev, up));
}
bindTap('btnA', actionA);
const back = () => { if (mode === 'pick') { if (!starting) mode = 'menu'; } else select((sel + 1) % cats.length); };
bindTap('btnB', back);
const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
addEventListener('keydown', e => {
  if (KEYS[e.key]) { held.add(KEYS[e.key]); e.preventDefault(); }
  else if (e.key === ' ' || e.key === 'Enter') { actionA(); e.preventDefault(); }
  else if (e.key === 'Tab' || e.key === 'b' || e.key === 'Escape') { back(); e.preventDefault(); }
});
addEventListener('keyup', e => { if (KEYS[e.key]) held.delete(KEYS[e.key]); });
['gesturestart', 'contextmenu'].forEach(ev => document.addEventListener(ev, e => e.preventDefault()));

G.debug = { bird, enterBox, exitBox, scareBird, get rat() { return rat; }, marks, BOX, cats, yarn, parts, actionA, select, go, openPick, get mode() { return mode; }, get pk() { return pk; }, set pk(v) { pk = v; }, axis, get sel() { return sel; }, get tick() { return tick; } };

/* ---------- loop ---------- */
let last = 0, acc = 0;
function frame(t) {
  acc += Math.min(100, t - last); last = t;
  while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; }
  render(); requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
