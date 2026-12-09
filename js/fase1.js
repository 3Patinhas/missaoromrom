/* fase1.js - dados da fase 1 (cozinha). Mundo de 2200 x 144, chão em y=128.
   Alturas de pulo: a Mia sobe ~38 px e cobre ~40 px na horizontal, então nenhum degrau passa de 32 px.
   Zonas: 1) chão e geladeira · 2) pia e fogão · 3) bancada do micro-ondas e panelas penduradas · 4) chão molhado e rolos · 5) mesa final */
(function () {
'use strict';
const G = window.G;

const FY = 128, CT = 92;                       // chão e topo da bancada
const D = 880;                                 // deslocamento da zona final (mesa) depois de ampliar a fase
const plates = [[484, 9], [512, 18], [540, 27], [568, 12]];   // [x, altura] das pilhas de pratos

G.FASE1 = {
  W: 2200, FY, CT,
  start: { x: 36, y: FY },
  stage2: [440, 850],                          // faixa do x onde vale a mensagem do fogão

  // sólidos: bloqueiam dos 4 lados
  solids: [
    { k: 'floor',   x: 0,   y: FY,      w: 2200, h: 16 },
    { k: 'box',     x: 214, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 372, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 388, y: FY - 32, w: 16,  h: 32 },
    { k: 'stool',   x: 424, y: FY - 16, w: 18,  h: 16 },
    { k: 'counter', x: 448, y: CT,      w: 380, h: FY - CT },
    ...plates.map(([x, h]) => ({ k: 'plates', x, y: CT - h, w: 14, h })),
    // zona 3: segunda bancada com micro-ondas e torradeira (trampolim)
    { k: 'stool',   x: 972, y: FY - 16, w: 18,  h: 16 },
    { k: 'counter2', x: 990, y: CT,     w: 200, h: FY - CT },
    { k: 'micro',   x: 1054, y: CT - 26, w: 42, h: 26 },
    { k: 'toaster', x: 1166, y: CT - 10, w: 20, h: 10, bounce: true },
    // zona 4
    { k: 'box',     x: 1672, y: FY - 16, w: 16, h: 16 },
    { k: 'box',     x: 1688, y: FY - 32, w: 16, h: 32 },
    // zona 5 (mesa)
    { k: 'box',     x: 972 + D, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 988 + D, y: FY - 32, w: 16,  h: 32 },
    { k: 'box',     x: 1112 + D, y: FY - 16, w: 16, h: 16 }
  ],
  // plataformas de mão única: dá para subir por baixo e pousar em cima
  oneway: [
    { k: 'chair', x: 150,  y: 106, w: 20 },
    { k: 'chair', x: 236,  y: 106, w: 20 },
    { k: 'shelf', x: 262,  y: 84,  w: 44 },
    { k: 'shelf', x: 312,  y: 70,  w: 36 },
    { k: 'hood',  x: 632,  y: 20,  w: 180 },         // topo da coifa: alcançado pelo pulo da esponja
    { k: 'hcab',  x: 1140, y: 28,  w: 84 },          // topo do armário alto: alcançado pelo pulo da torradeira
    { k: 'chair', x: 1420, y: 106, w: 20 },
    { k: 'shelf', x: 1446, y: 84,  w: 44 },
    { k: 'shelf', x: 1496, y: 70,  w: 36 },
    { k: 'shelf', x: 1010 + D, y: 84,  w: 44 },
    { k: 'chair', x: 1068 + D, y: 106, w: 20 },
    { k: 'chair', x: 1136 + D, y: 106, w: 20 },
    { k: 'table', x: 1170 + D, y: CT,  w: 150 }
  ],
  // robôs aspiradores (Chico): vão e voltam entre x1 e x2
  robots: [
    { x1: 60,  x2: 140,  sp: 0.45 },
    { x1: 222, x2: 332,  sp: 0.5 },
    { x1: 1300, x2: 1392, sp: 0.5 },
    { x1: 862 + D, x2: 950 + D,   sp: 0.5 },
    { x1: 1012 + D, x2: 1104 + D, sp: 0.55 },
    { x1: 1182 + D, x2: 1296 + D, sp: 0.4, under: true }    // fica embaixo da mesa
  ],
  // geysers de fogo no fogão (fase = defasagem no ciclo de 200 quadros)
  flames: [650, 702, 754, 806].map((x, i) => ({ x, phase: [0, 70, 140, 35][i] })),

  // zona 3: panelas penduradas balançando sobre o chão (pêndulos)
  pots: [{ x0: 900, L: 116, A: 0.4, sp: 0.045, ph: 0 }],
  // zona 3: micro-ondas que apita e solta pipoca (ciclo de 260 quadros)
  micro: { x: 1054, y: CT - 26, w: 42, h: 26, cycle: 260 },
  // zona 4: poças escorregadias
  puddles: [{ x0: 1212, x1: 1282 }, { x0: 1568, x1: 1648 }],

  // esponja: fica escondida na pia; ao fechar a torneira ela pula para cá e vira trampolim
  sponge: { x: 598, w: 24, from: 560 },
  tap:    { x: 590, y: CT },                    // torneira (B fecha)
  fridge: { x: 176, w: 30 },                    // geladeira (B abre: petiscos)
  ham:    { x: 1206 + D, y: CT },
  crate:  { x: 1264 + D, y: CT },

  // copos empilhados na pia: [x, y do topo da pilha]; caem quando a Mia passa perto
  glasses: plates.map(([x, h]) => [x + 11, CT - h]),

  // petiscos espalhados pela fase (30) + 3 da geladeira
  treats: [
    [92, 112], [186, 96], [270, 78], [326, 64], [396, 84],
    [508, 68],  [664, 14], [696, 14], [728, 14], [760, 14], [792, 14], [754, 52], [816, 80],
    [912, 116], [976, 100], [1022, 80], [1075, 52], [1154, 22], [1176, 22], [1198, 22], [1214, 22],
    [1246, 108], [1346, 106], [1470, 78], [1514, 64], [1600, 96], [1664, 98], [1706, 84],
    [1790, 110], [1856, 96], [1900, 78], [1950, 92], [2026, 90], [2110, 78]
  ]
};
})();
