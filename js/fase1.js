/* fase1.js - dados da fase 1 (cozinha). Mundo de 1320 x 144, chão em y=128.
   Alturas de pulo: a Mia sobe ~38 px e cobre ~40 px na horizontal, então nenhum degrau passa de 32 px. */
(function () {
'use strict';
const G = window.G;
const arc = (x0, x1, y, h, n) => Array.from({ length: n }, (_, i) => { const t = n === 1 ? 0.5 : i / (n - 1); return [Math.round(x0 + (x1 - x0) * t), Math.round(y - Math.sin(t * Math.PI) * h)]; });
const row = (x0, dx, y, n) => Array.from({ length: n }, (_, i) => [x0 + i * dx, y]);

const FY = 128, CT = 92;                       // chão e topo da bancada
const plates = [[484, 9], [512, 18], [540, 27], [568, 12]];   // [x, altura] das pilhas de pratos

G.FASE1 = {
  W: 1320, FY, CT,
  start: { x: 36, y: FY },
  stages: [
    { x: 0,   name: 'ETAPA 1: O CHÃO DA COZINHA' },
    { x: 430, name: 'ETAPA 2: A PIA E O FOGÃO' },
    { x: 850, name: 'ETAPA 3: A MESA' }
  ],
  stage2: [440, 850],                          // faixa do x onde vale a mensagem do fogão

  // sólidos: bloqueiam dos 4 lados
  solids: [
    { k: 'floor',   x: 0,   y: FY,      w: 1320, h: 16 },
    { k: 'box',     x: 196, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 372, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 388, y: FY - 32, w: 16,  h: 32 },
    { k: 'stool',   x: 424, y: FY - 16, w: 18,  h: 16 },
    { k: 'counter', x: 448, y: CT,      w: 380, h: FY - CT },
    ...plates.map(([x, h]) => ({ k: 'plates', x, y: CT - h, w: 14, h })),
    { k: 'sponge',  x: 606, y: CT - 6,  w: 12,  h: 6, bounce: true },
    { k: 'box',     x: 972, y: FY - 16, w: 16,  h: 16 },
    { k: 'box',     x: 988, y: FY - 32, w: 16,  h: 32 },
    { k: 'box',     x: 1112, y: FY - 16, w: 16, h: 16 }
  ],
  // plataformas de mão única: dá para subir por baixo e pousar em cima
  oneway: [
    { k: 'chair', x: 150,  y: 106, w: 20 },
    { k: 'chair', x: 236,  y: 106, w: 20 },
    { k: 'shelf', x: 262,  y: 84,  w: 44 },
    { k: 'shelf', x: 312,  y: 70,  w: 36 },
    { k: 'shelf', x: 598,  y: 60,  w: 46 },          // alcançada pelo pulo da esponja
    { k: 'shelf', x: 1010, y: 84,  w: 44 },
    { k: 'chair', x: 1068, y: 106, w: 20 },
    { k: 'chair', x: 1136, y: 106, w: 20 },
    { k: 'table', x: 1170, y: CT,  w: 150 }
  ],
  // robôs aspiradores (Chico): vão e voltam entre x1 e x2
  robots: [
    { x1: 60,  x2: 140,  sp: 0.45 },
    { x1: 222, x2: 332,  sp: 0.5 },
    { x1: 862, x2: 950,  sp: 0.5 },
    { x1: 1012, x2: 1104, sp: 0.55 },
    { x1: 1182, x2: 1296, sp: 0.4, under: true }    // fica embaixo da mesa
  ],
  // geysers de fogo no fogão (fase = defasagem no ciclo de 200 quadros)
  flames: [650, 702, 754, 806].map((x, i) => ({ x, phase: [0, 70, 140, 35][i] })),

  tap:    { x: 590, y: CT },                    // torneira (A fecha)
  fridge: { x: 4, w: 30 },                      // geladeira (A abre: petiscos)
  ham:    { x: 1206, y: CT },
  crate:  { x: 1264, y: CT },

  // copos empilhados na pia: [x, y do topo da pilha]; caem quando a Mia passa perto
  glasses: plates.map(([x, h]) => [x + 11, CT - h]),

  // 17 no cenário + 3 da geladeira = 20
  treats: [].concat(
    arc(96, 132, 112, 22, 3), row(270, 14, 78, 2), [[330, 64]],
    [[505, 66], [533, 56]], row(606, 12, 54, 3), [[754, 52]],
    arc(880, 930, 112, 22, 3), row(1020, 14, 78, 2)
  )
};
})();
