/* jogo.js - fase 1: intro, plataforma, inimigos, interações, fim. Depende de sprites, fase1 e jogo-arte */
(function () {
'use strict';
const G = window.G, F = G.FASE1, A = G.Arte, W = 160, H = 144, FY = F.FY, CT = F.CT;
const stage = document.getElementById('stage'), sg = stage.getContext('2d');
sg.imageSmoothingEnabled = false;
const NEXT_PAGE = window.ROTAS.f2;
const GRAV = 0.28, MAXFALL = 5.2, JUMP = -4.7, RUN = 1.25, HW = 5, HH = 11;
const INTRO = 'Mamãe e papai foram passear e as meninas estão à solta, contudo, esse universo felino é mais complexo que imaginávamos, vamos observar de perto o que estão fazendo, e de quebra ajudar a Mia encontrar suas irmãs.';
const MSG_CHICO = 'Você foi sugado pelo Chico, tente novamente';
const MSG_PANELA = 'Uma panela pendurada te acertou, olhe pra cima da próxima vez';
const MSG_PIPOCA = 'O micro-ondas estourou pipoca na sua cara, tente novamente';
const MSG_JOAO = 'O João esqueceu o fogão ligado de novo, mais cuidado na próxima vez';
const MIA = G.CATS[0], TINA = G.CATS[1], TOTAL = F.treats.length + 3;

let mode = 'intro', tick = 0, S = null, fade = 0, introN = 0, deadT = 0, wipeT = 0;
const axis = { x: 0, y: 0 }, keys = new Set();
let jumpHeld = false;

/* ---------- áudio ---------- */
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
  jump: () => tone('square', 320, 640, 0.11, 0.1), boing: () => tone('sine', 260, 760, 0.22, 0.22),
  meow: () => { tone('triangle', 600, 1020, 0.14, 0.2); tone('triangle', 1020, 480, 0.28, 0.18, 0.13); },
  treat: n => tone('triangle', 880 + (n % 6) * 90, 1320 + (n % 6) * 90, 0.09, 0.15),
  hurt: () => tone('sawtooth', 380, 70, 0.28, 0.2), whoosh: () => tone('sawtooth', 90, 200, 0.35, 0.05),
  chomp: k => tone('square', 200, 110, 0.07, 0.14, k * 0.12), tap: () => tone('sine', 900, 500, 0.12, 0.15),
  fanfare: () => [523, 659, 784, 1047].forEach((f, k) => tone('triangle', f, f, 0.14, 0.2, k * 0.11)),
  clink: () => { tone('triangle', 1900, 2700, 0.07, 0.12); tone('triangle', 2500, 1500, 0.1, 0.1, 0.05); tone('square', 3100, 2200, 0.05, 0.04, 0.09); },
  blip: () => tone('square', 700, 700, 0.03, 0.05), sad: () => [392, 330, 262].forEach((f, k) => tone('triangle', f, f * 0.96, 0.22, 0.18, k * 0.2))
};

/* ---------- partida ---------- */
function newRun() {
  S = {
    cat: { x: F.start.x, y: F.start.y, vx: 0, vy: 0, dir: 1, ground: false, onOne: false, coy: 0, inv: 0, lives: 3, eat: 0, lock: 0, drop: 0, bubble: null, step: 0 },
    robots: F.robots.map((r, i) => ({ ...r, x: r.x1 + (r.x2 - r.x1) * (0.2 + 0.3 * (i % 2)), dir: i % 2 ? -1 : 1 })),
    treats: F.treats.map(([x, y]) => ({ x, y, got: false })), got: 0, combo: 0,
    tapOpen: true, sponge: { st: 'hidden', t: 0, sq: 0 }, fridgeOpen: false, ateHam: false, boxOpen: false, tina: null,
    glasses: F.glasses.map(([x, y]) => ({ x, y, y0: y, st: 'idle', t: 0, vy: 0 })), cam: 0, shake: 0, parts: [], floats: [], jbuf: 0, hint: false, deadBy: null,
    pops: [], slip: false
  };
}
function startRun() { newRun(); mode = 'play'; fade = 30; }

/* ---------- física ---------- */
const hit = (c, r, w, h) => c.x + HW > r.x && c.x - HW < r.x + (w || r.w) && c.y > r.y && c.y - HH < r.y + (h || r.h);
const SP = () => ({ k: 'sponge', x: F.sponge.x, y: CT - 6, w: F.sponge.w, h: 6, bounce: true });
const solidsNow = () => S.sponge.st === 'ready' ? F.solids.concat([SP()]) : F.solids;
function moveCat(c) {
  const SOL = solidsNow();
  c.x += c.vx;
  for (const r of SOL) if (hit(c, r)) { if (c.vx > 0) c.x = r.x - HW; else if (c.vx < 0) c.x = r.x + r.w + HW; c.vx = 0; }
  c.x = Math.min(F.W - HW - 2, Math.max(HW + 2, c.x));
  c.vy = Math.min(MAXFALL, c.vy + GRAV); const prev = c.y; c.y += c.vy; c.ground = false; c.onOne = false;
  for (const r of SOL) if (hit(c, r)) {
    if (c.vy > 0 && prev <= r.y + 0.01) { c.y = r.y; if (r.bounce) { c.vy = -6.4; c.jt = -60; sfx.boing(); if (r.k === 'sponge') S.sponge.sq = 3; } else { c.vy = 0; c.ground = true; } }
    else if (c.vy < 0) { c.y = r.y + r.h + HH; c.vy = 0.3; }
  }
  if (c.drop > 0) c.drop--;
  else for (const r of F.oneway) if (c.vy >= 0 && prev <= r.y + 0.01 && c.y >= r.y && c.x + HW > r.x && c.x - HW < r.x + r.w) { c.y = r.y; c.vy = 0; c.ground = true; c.onOne = true; }
}
function input() {
  let ax = axis.x; const kx = (keys.has('right') ? 1 : 0) - (keys.has('left') ? 1 : 0); if (kx) ax = kx;
  return Math.abs(ax) < 0.18 ? 0 : ax;
}
function updateCat() {
  const c = S.cat, ax = (c.lock > 0 || c.eat > 0) ? 0 : input();
  const wet = c.ground && !c.onOne && c.y >= FY - 0.5 && (F.puddles || []).some(p => c.x > p.x0 && c.x < p.x1); S.slip = wet;
  c.vx += (ax * RUN - c.vx) * (c.ground ? (wet ? 0.05 : 0.3) : 0.16); if (!ax && c.ground && !wet) c.vx *= 0.7; else if (!ax && wet) c.vx *= 0.985;
  if (ax) c.dir = ax > 0 ? 1 : -1;
  c.coy = c.ground ? 6 : Math.max(0, c.coy - 1); if (S.jbuf > 0) S.jbuf--;
  if (S.jbuf > 0 && c.lock <= 0 && c.eat <= 0) {
    if (c.onOne && (axis.y > 0.65 || keys.has('down'))) { c.drop = 14; c.y += 1; S.jbuf = 0; }       // para baixo + pular = desce da plataforma
    else if (c.coy > 0) { c.vy = JUMP; c.jt = 0; c.coy = 0; S.jbuf = 0; c.ground = false; sfx.jump(); }
  }
  c.jt = (c.jt || 0) + 1;
  if (!jumpHeld && c.vy < -2 && c.jt >= 5) c.vy = -2;                                              // soltou o botão: pulo mais curto (mínimo ~27 px, mesmo num toque rápido)
  moveCat(c);
  if (c.ground) c.step += Math.abs(c.vx);
  if (c.inv > 0) c.inv--; if (c.lock > 0) c.lock--;
  if (c.eat > 0) { c.eat--; if (c.eat === 25) { S.ateHam = true; sfx.chomp(0); sfx.chomp(1); sfx.chomp(2); c.bubble = { text: 'NHAM!', t: 50 }; } }
  if (c.bubble && --c.bubble.t <= 0) c.bubble = null;
  // petiscos
  S.treats.forEach(t => { if (!t.got && Math.abs(c.x - t.x) < 8 && Math.abs(c.y - 6 - t.y) < 10) { t.got = true; S.got++; sfx.treat(S.combo++); for (let i = 0; i < 4; i++) spark(t.x, t.y, '#fff3a0'); } });
  if (c.ground) S.combo = 0;
  S.hint = nearInteract(c) !== null;
}
function hurt(srcX, why) {
  const c = S.cat; if (c.inv > 0) return;
  c.lives--; c.inv = 110; c.vy = -3.2; c.vx = (c.x < srcX ? -1 : 1) * 2.2; S.shake = 8; sfx.hurt(); S.deadBy = why;
  for (let i = 0; i < 6; i++) spark(c.x, c.y - 6, '#ff6b5a');
  if (c.lives <= 0) { mode = 'dead'; deadT = 0; sfx.sad(); }
}
const potPos = (p, t) => { const a = p.A * Math.sin(t * p.sp + p.ph); return { x: p.x0 + Math.sin(a) * p.L, y: 6 + Math.cos(a) * p.L }; };
const flameState = (f, t) => { const u = (t + f.phase) % 200; if (u < 90) return ['idle', 0]; if (u < 130) return ['warn', 0]; const e = u - 130; return ['erupt', Math.round(34 * Math.min(1, e / 8) * (e > 60 ? (70 - e) / 10 : 1))]; };
function updateWorld() {
  S.robots.forEach(r => { r.x += r.dir * r.sp; if (r.x > r.x2) { r.x = r.x2; r.dir = -1; } if (r.x < r.x1) { r.x = r.x1; r.dir = 1; } });
  F.flames.forEach(f => { if ((tick + f.phase) % 200 === 130 && Math.abs(f.x - (S.cam + 80)) < 110) sfx.whoosh(); });
  if (S.shake > 0) S.shake--;
  updateGlasses(); updateMicro(); updateSponge();
  S.parts.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.t--; }); S.parts = S.parts.filter(p => p.t > 0);
  S.floats.forEach(f => { f.y -= 0.3; f.t--; }); S.floats = S.floats.filter(f => f.t > 0);
  const t = S.tina;
  if (t) { t.t++; if (!t.landed) { t.vy += GRAV; t.y += t.vy; t.x += t.vx; if (t.y >= CT && t.vy > 0) { t.y = CT; t.landed = true; t.vx = 0; sfx.meow(); t.bubble = { text: 'MIAU!', t: 80 }; } } else if (t.bubble && --t.bubble.t <= 0) t.bubble = null; }
}
const microState = t => { const u = t % F.micro.cycle; return u < 150 ? 'idle' : u < 190 ? 'warn' : u < 235 ? 'pop' : 'idle'; };
function updateMicro() {
  const m = F.micro, st = microState(tick), u = tick % m.cycle;
  if (Math.abs(m.x - (S.cam + 80)) < 110) { if (u === 150 || u === 164 || u === 178) sfx.blip(); if (st === 'pop' && u % 5 === 0) sfx.chomp(0); }
  if (st === 'pop' && u % 4 === 0) S.pops.push({ x: m.x + 10 + Math.random() * 20, y: m.y, vx: (Math.random() - 0.5) * 2.4, vy: -2.6 - Math.random() * 1.8, k: S.pops.length });
  S.pops.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += 0.16; });
  S.pops = S.pops.filter(p => p.y < FY && !(p.vy > 0 && p.y >= CT && p.x > 990 && p.x < 1190 && !(p.x > m.x && p.x < m.x + m.w && p.y < CT)));
}
function updateSponge() {
  const p = S.sponge;
  if (p.sq > 0) p.sq -= 0.25;
  if (p.st === 'jump') {
    p.t++; const u = Math.min(1, p.t / 46), x0 = F.sponge.from, x1 = F.sponge.x;
    p.x = x0 + (x1 - x0) * u; p.y = CT - 6 - Math.sin(u * Math.PI) * 34;
    if (p.t >= 46) { p.st = 'ready'; sfx.boing(); float(F.sponge.x + F.sponge.w / 2, CT - 44, 'ESPONJA!'); for (let i = 0; i < 6; i++) spark(F.sponge.x + 12, CT - 6, '#bfe3f7'); }
  }
}
function updateGlasses() {
  const c = S.cat;
  S.glasses.forEach(g => {
    if (g.st === 'idle') { if (Math.abs(c.x - g.x) < 24 && Math.abs(c.y - g.y0) < 26) { g.st = 'wobble'; g.t = 0; } }
    else if (g.st === 'wobble') { if (++g.t > 22) { g.st = 'fall'; g.vy = 0; } }
    else if (g.st === 'fall') {
      g.x += 0.6; g.vy += 0.3; g.y += g.vy;
      if (g.y >= CT) { g.y = CT; g.st = 'gone'; sfx.clink(); for (let i = 0; i < 8; i++) spark(g.x, CT - 2, i % 2 ? '#d6f1fb' : '#7fb4cc'); }
    }
  });
}
function checkHazards() {
  const c = S.cat;
  F.pots.forEach(p => { const q = potPos(p, tick); if (hit(c, { x: q.x - 8, y: q.y - 12 }, 16, 14)) hurt(q.x, 'panela'); });
  S.pops.forEach(p => { if (Math.abs(c.x - p.x) < 7 && p.y > c.y - HH && p.y < c.y + 2) hurt(p.x, 'pipoca'); });
  S.robots.forEach(r => { if (hit(c, { x: r.x - 10, y: FY - 8 }, 20, 8)) hurt(r.x, 'robo'); });
  F.flames.forEach(f => { const [st, h] = flameState(f, tick); if (st === 'erupt' && h > 6 && hit(c, { x: f.x - 4, y: CT - h }, 9, h)) hurt(f.x, 'fogo'); });
}
function spark(x, y, col) { S.parts.push({ x, y, vx: (Math.random() - 0.5) * 1.6, vy: -Math.random() * 1.4, t: 22, col }); }

/* ---------- interações (botão A) ---------- */
const near = (c, x, y, r) => Math.abs(c.x - x) < r && Math.abs(c.y - y) < 22;
function nearInteract(c) {
  if (!S.ateHam && near(c, F.ham.x, F.ham.y, 22)) return 'ham';
  if (!S.boxOpen && near(c, F.crate.x, F.crate.y, 22)) return 'crate';
  if (S.tapOpen && near(c, F.tap.x, F.tap.y, 24)) return 'tap';
  if (!S.fridgeOpen && near(c, F.fridge.x + 15, FY, 26)) return 'fridge';
  return null;
}
function float(x, y, text) { S.floats.push({ x, y, text, t: 55 }); }
function goNext() { if (NEXT_PAGE) window.location.href = NEXT_PAGE; }
function advance() {                                      // A ou B nas telas de texto
  audio();
  if (mode === 'intro') { if (introN < INTRO.length) introN = INTRO.length; else { startRun(); if (window.Musica) Musica.start(); } }
  else if (mode === 'dead') { if (deadT > 40) startRun(); }
  else if (mode === 'end') goNext();
}
function interact() {                                     // botão B
  audio();
  if (mode !== 'play') { advance(); return; }
  const c = S.cat; if (c.lock > 0 || c.eat > 0) return;
  const what = nearInteract(c);
  if (what === 'ham') { c.eat = 50; c.lock = 50; c.dir = F.ham.x >= c.x ? 1 : -1; }
  else if (what === 'crate') {
    if (!S.ateHam) { c.bubble = { text: 'FOME...', t: 60 }; sfx.meow(); }
    else { S.boxOpen = true; c.lock = 100; c.dir = F.crate.x >= c.x ? 1 : -1; sfx.fanfare(); S.tina = { x: F.crate.x, y: CT - 14, vx: -0.9, vy: -3.6, landed: false, t: 0, bubble: null }; for (let i = 0; i < 12; i++) spark(F.crate.x, CT - 16, '#ffd84a'); }
  }
  else if (what === 'tap') { S.tapOpen = false; sfx.tap(); if (S.sponge.st === 'hidden') { S.sponge.st = 'jump'; S.sponge.t = 0; sfx.whoosh(); } if (c.lives < 3) { c.lives++; float(F.tap.x, CT - 40, '+1 VIDA'); } else { S.got += 5; float(F.tap.x, CT - 40, '+5'); } }
  else if (what === 'fridge') { S.fridgeOpen = true; sfx.tap(); [[12, 114], [21, 107], [30, 114]].forEach(([dx, y]) => S.treats.push({ x: F.fridge.x + dx, y, got: false })); float(F.fridge.x + 20, 60, 'BRRR!'); }
  else { c.bubble = { text: 'MIAU!', t: 50 }; sfx.meow(); }
}
function jumpPress() { audio(); jumpHeld = true; if (mode === 'play') S.jbuf = 7; else advance(); }   // botão A

/* ---------- atualização ---------- */
function update() {
  tick++;
  if (fade > 0) fade--;
  if (mode === 'intro') { if (introN < INTRO.length && tick % 2 === 0) { introN++; if (introN % 3 === 0) sfx.blip(); } return; }
  if (mode === 'dead') { deadT++; return; }
  if (mode === 'end') return;
  if (mode === 'play') {
    updateCat(); updateWorld(); checkHazards();
    if (S.tina && S.tina.landed && S.tina.t > 150) { mode = 'wipe'; wipeT = 0; }
  } else if (mode === 'wipe') { updateWorld(); if (++wipeT > 70) { mode = 'end'; PROG.done(1); } }
  const target = Math.min(F.W - W, Math.max(0, S.cat.x - 64));
  S.cam += (target - S.cam) * 0.12;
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
  const cam = Math.round(S.cam), sx = S.shake > 0 ? ((tick & 1) ? 1 : -1) : 0, c = S.cat, tail = ((tick / 22) | 0) % 2 ? 'A' : 'B';
  sg.drawImage(A.wall, -Math.round(S.cam * 0.5), 0);
  sg.save(); sg.translate(-cam + sx, 0); sg.drawImage(A.world, 0, 0);
  if (S.fridgeOpen) { const fx = F.fridge.x; sg.fillStyle = '#6b7480'; sg.fillRect(fx, 42, 27, 31); sg.fillStyle = '#e8f6ff'; sg.fillRect(fx + 2, 44, 23, 27); sg.fillStyle = '#b9d7e3'; sg.fillRect(fx + 2, 56, 23, 1); sg.fillRect(fx + 2, 66, 23, 1); sg.fillStyle = '#dde5ea'; sg.fillRect(fx + 24, 42, 6, 31); }
  if (S.tapOpen) {                                         // fio de água da torneira
    for (let y = CT - 24; y < CT - 1; y += 2) { sg.fillStyle = ((y + (tick >> 1)) >> 2) & 1 ? '#8fd8ff' : '#c8ecff'; sg.fillRect(582, y, 2, 2); }
    sg.fillStyle = '#c8ecff'; sg.fillRect(579 + ((tick >> 3) & 1), CT - 2, 8, 1);
  }
  if (S.sponge.st === 'jump') A.drawSponge(sg, S.sponge.x, S.sponge.y + 6, F.sponge.w, 0); else if (S.sponge.st === 'ready') A.drawSponge(sg, F.sponge.x, CT, F.sponge.w, Math.max(0, S.sponge.sq | 0));
  A.drawMicro(sg, F.micro, microState(tick), tick);
  if (Math.abs(c.x - (F.micro.x + 21)) < 70) A.drawTag(sg, F.micro.x + 21, F.micro.y - 40, 'MICRO-ONDAS', (tick >> 5) & 1);
  F.puddles.forEach(p => { if (c.x > p.x0 - 60 && c.x < p.x1 + 10 && Math.abs(c.x - (p.x0 - 7)) < 70) A.drawTag(sg, p.x0 - 7, FY - 34, 'ESCORREGA', (tick >> 5) & 1); });
  F.pots.forEach(p => { const q = potPos(p, tick); A.drawPot(sg, p.x0, q.x, q.y); });
  S.pops.forEach(p => A.drawPopcorn(sg, p.x, p.y, p.k));
  S.treats.forEach(t => { if (!t.got) A.drawTreat(sg, t.x, t.y, tick); });
  F.flames.forEach(f => { const [st, h] = flameState(f, tick); A.drawFlame(sg, f.x, CT - 3, st, h, tick); });
  S.glasses.forEach(g => { if (g.st !== 'gone') A.drawGlass(sg, g.x, g.y, g.st, g.t || tick); });
  A.drawPlatter(sg, F.ham.x, F.ham.y, !S.ateHam || c.eat > 25);
  if (!S.ateHam && mode === 'play' && near(c, F.ham.x, F.ham.y, 34)) A.drawTag(sg, F.ham.x, F.ham.y - 36, 'PRESUNTO', (tick >> 5) & 1);
  const t = S.tina;
  if (!S.boxOpen || !t) {                                  // caixa balança de leve de tempos em tempos (mais rápido depois do presunto)
    const per = S.ateHam ? 70 : 120, u = tick % per, amp = u < 26 ? 1 - u / 26 : 0;
    A.drawCrate(sg, F.crate.x, F.crate.y, Math.round(Math.sin(u * 0.8) * amp * 1.2), false);
  } else A.drawCrate(sg, F.crate.x, F.crate.y, 0, true);
  S.robots.forEach((r, ri) => { A.drawRobot(sg, r.x, FY, r.dir, tick); if (ri === 0 && Math.abs(r.x - c.x) < 70) G.drawTextOutlined(sg, 'CHICO', Math.round(r.x - 10), FY - 17, '#ffd0c8', '#3b2314'); });
  if (t) { drawCatSprite(TINA, t.x, t.y, -1, t.landed ? 'stand' : 'w1', tail); if (t.bubble) bubble(t.bubble.text, Math.round(t.x), Math.round(t.y) - 36); }
  const air = !c.ground, pose = mode === 'dead' ? 'lie' : air ? (c.vy < 0 ? 'w1' : 'w2') : Math.abs(c.vx) > 0.2 ? ((c.step / 5 | 0) % 2 ? 'w1' : 'w2') : 'stand';
  const bob = c.eat > 0 ? ((tick >> 2) & 1) : 0;
  if (!(c.inv > 0 && (tick >> 2) & 1)) drawCatSprite(MIA, c.x, c.y + bob, c.dir, pose, tail);
  if (c.bubble) bubble(c.bubble.text, Math.round(c.x), Math.round(c.y) - 38);
  else if (S.hint && c.lock <= 0 && c.eat <= 0 && mode === 'play') drawBBadge(Math.round(c.x) + 12, Math.round(c.y) - 24 - ((tick >> 4) & 1));
  S.parts.forEach(p => { sg.fillStyle = p.col; sg.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); });
  S.floats.forEach(f => G.drawTextOutlined(sg, f.text, Math.round(f.x - G.textWidth(f.text) / 2), Math.round(f.y), '#fff', '#1b2a3a'));
  sg.restore();
  // HUD
  for (let i = 0; i < 3; i++) A.drawHeart(sg, 5 + i * 9, 5, i < c.lives);
  A.drawTreat(sg, W - 34, 8, 0); G.drawTextOutlined(sg, 'x' + String(S.got).padStart(2, '0'), W - 26, 5, '#fff', '#1b2a3a');
}
function button(x, y, w, label, hot) {
  sg.fillStyle = '#3b2314'; sg.fillRect(x - 1, y - 1, w + 2, 16); sg.fillStyle = hot ? '#d9984f' : '#c98a4a'; sg.fillRect(x, y, w, 14); sg.fillStyle = '#e8b676'; sg.fillRect(x, y, w, 1);
  sg.fillStyle = '#6b3f1c'; sg.fillRect(x, y + 13, w, 1); G.drawText(sg, label, x + Math.round((w - G.textWidth(label)) / 2), y + 5, '#fff6d8');
}
const BTN = { restart: { x: 14, y: 108, w: 62 }, dmenu: { x: 84, y: 108, w: 62 }, next: { x: 24, y: 98, w: 112 }, again: { x: 14, y: 118, w: 62 }, menu: { x: 84, y: 118, w: 62 } };
function drawIntro() {
  sg.fillStyle = '#000'; sg.fillRect(0, 0, W, H);
  const lines = G.wrapText(INTRO.slice(0, introN).toUpperCase() + (introN < INTRO.length ? '' : ''), 33), full = G.wrapText(INTRO.toUpperCase(), 33);
  // quebra de linha estável: usa o texto completo para decidir onde quebrar
  let used = 0; full.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, introN - used)); used += ln.length + 1; if (part) G.drawText(sg, part, 14, 24 + i * 9, '#f4ecd8'); });
  if (introN >= INTRO.length && (tick >> 5) % 2 === 0) center('APERTE A OU B PARA COMEÇAR', 126, '#ffd84a');
}
function drawDead() {
  drawPlay(); const a = Math.min(0.78, deadT / 30 * 0.78); sg.fillStyle = 'rgba(8,10,16,' + a + ')'; sg.fillRect(0, 0, W, H);
  if (deadT < 20) return;
  const by = S.deadBy, msg = by === 'panela' ? MSG_PANELA : by === 'pipoca' ? MSG_PIPOCA : (S.cat.x > F.stage2[0] && S.cat.x < F.stage2[1] && by === 'fogo') ? MSG_JOAO : MSG_CHICO;
  G.wrapText(msg.toUpperCase(), 30).forEach((ln, i) => center(ln, 40 + i * 10, '#ffe9a8'));
  if (deadT > 40) { button(BTN.restart.x, BTN.restart.y, BTN.restart.w, 'REINICIAR', (tick >> 4) & 1); button(BTN.dmenu.x, BTN.dmenu.y, BTN.dmenu.w, 'MENU', 0); }
}
function drawEnd() {
  sg.fillStyle = '#0f1722'; sg.fillRect(0, 0, W, H);
  center('FASE 1', 8, '#ffd84a', 2, '#6b3f1c'); center('COMPLETA!', 24, '#fff', 2, '#6b3f1c');
  drawCatSprite(TINA, 66, 62, 1, 'stand', 'A'); drawCatSprite(MIA, 94, 62, -1, 'stand', 'A');
  center('A TINA FOI LIBERTADA!', 70, '#ffe9a8'); center('PETISCOS ' + S.got + '/' + TOTAL, 81, '#fff');
  button(BTN.next.x, BTN.next.y, BTN.next.w, 'PRÓXIMA FASE', (tick >> 4) & 1);
  button(BTN.again.x, BTN.again.y, BTN.again.w, 'JOGAR DE NOVO', 0); button(BTN.menu.x, BTN.menu.y, BTN.menu.w, 'MENU', 0);
}
function render() {
  if (mode === 'intro') drawIntro();
  else if (mode === 'end') drawEnd();
  else if (mode === 'dead') drawDead();
  else {
    drawPlay();
    if (mode === 'wipe') {                                    // fecha em círculo em volta da Tina
      const t = S.tina, r = Math.max(0, 140 - wipeT * 2.1), cx = Math.round(t.x - S.cam), cy = Math.round(t.y - 8);
      sg.save(); sg.beginPath(); sg.rect(0, 0, W, H); sg.arc(cx, cy, r, 0, Math.PI * 2, true); sg.fillStyle = '#000'; sg.fill('evenodd'); sg.restore();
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
G.game = { axis, keys, get S() { return S; }, get mode() { return mode; }, set mode(v) { mode = v; }, get tick() { return tick; }, update, actionA: interact, interact, jumpPress, release: () => { jumpHeld = false; }, startRun, newRun, setIntro: n => { introN = n; }, F };

let last = 0, acc = 0;
function frame(t) { acc += Math.min(100, t - last); last = t; while (acc >= 1000 / 60) { update(); acc -= 1000 / 60; } render(); requestAnimationFrame(frame); }
requestAnimationFrame(frame);
})();
