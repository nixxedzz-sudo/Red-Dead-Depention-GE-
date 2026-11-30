// ==========================================
// DADOS DO MUNDO E DIVERSIDADE - V0.2
// ==========================================

const WORLD = {
  width: 2400,
  height: 1700
};

// A casinha marrom original continua sendo a residência do jogador
const playerCabin = {
  x: 632,
  y: 452,
  w: 164,
  h: 116,
  isPlayerHome: true,
  wallTop: '#9e6234',
  wallBot: '#7a4620',
  roofTop: '#8a4824',
  roofBot: '#542811',
  trim: '#4a2510',
  hasChimney: true,
  doorX: 632 + 164 / 2,
  doorY: 452 + 116 + 14
};

// Outras casinhas dos moradores (sem NPCs nesta versão)
const neighborCabins = [
  {
    x: 1460,
    y: 330,
    w: 168,
    h: 118,
    isPlayerHome: false,
    wallTop: '#b59467',
    wallBot: '#8f7047',
    roofTop: '#5c6b73',
    roofBot: '#3b464d',
    trim: '#3f2c1a',
    hasChimney: true
  },
  {
    x: 340,
    y: 1140,
    w: 156,
    h: 112,
    isPlayerHome: false,
    wallTop: '#a36c46',
    wallBot: '#7a4b2b',
    roofTop: '#7d4b2a',
    roofBot: '#522e17',
    trim: '#3a2010',
    hasChimney: false
  },
  {
    x: 1760,
    y: 1080,
    w: 174,
    h: 122,
    isPlayerHome: false,
    wallTop: '#c2a47c',
    wallBot: '#997b54',
    roofTop: '#8c522b',
    roofBot: '#5e3317',
    trim: '#422814',
    hasChimney: true
  },
  {
    x: 1130,
    y: 1240,
    w: 152,
    h: 108,
    isPlayerHome: false,
    wallTop: '#8c5a38',
    wallBot: '#663e23',
    roofTop: '#6b5b4b',
    roofBot: '#453a2f',
    trim: '#331d0e',
    hasChimney: true
  }
];

const allCabins = [playerCabin, ...neighborCabins];

const pond = {
  x: 1240,
  y: 860,
  rx: 146,
  ry: 98
};

const campfire = {
  x: 840,
  y: 555
};

// Variedade de pedras e cactos em posições diversas do mapa
const rockDefinitions = [
  { x: 420, y: 380, r: 30, variant: 'jagged', seed: 11 },
  { x: 1120, y: 410, r: 26, variant: 'flat', seed: 23 },
  { x: 1360, y: 650, r: 34, variant: 'twin', seed: 37 },
  { x: 520, y: 920, r: 28, variant: 'spire', seed: 53 },
  { x: 960, y: 790, r: 24, variant: 'flat', seed: 61 },
  { x: 1690, y: 620, r: 32, variant: 'jagged', seed: 71 },
  { x: 760, y: 1320, r: 30, variant: 'twin', seed: 83 },
  { x: 2050, y: 820, r: 29, variant: 'spire', seed: 97 }
];

const cactusDefinitions = [
  { x: 350, y: 620, r: 16, variant: 'saguaro', seed: 101 },
  { x: 560, y: 310, r: 15, variant: 'barrel', seed: 107 },
  { x: 1050, y: 290, r: 17, variant: 'branched', seed: 113 },
  { x: 1470, y: 460, r: 15, variant: 'barrel', seed: 127 },
  { x: 1490, y: 980, r: 17, variant: 'saguaro', seed: 131 },
  { x: 760, y: 1020, r: 15, variant: 'branched', seed: 137 },
  { x: 340, y: 1040, r: 16, variant: 'saguaro', seed: 149 },
  { x: 1290, y: 240, r: 14, variant: 'barrel', seed: 157 },
  { x: 1920, y: 420, r: 17, variant: 'saguaro', seed: 163 },
  { x: 2140, y: 1260, r: 15, variant: 'barrel', seed: 173 },
  { x: 1540, y: 1380, r: 17, variant: 'branched', seed: 179 },
  { x: 220, y: 1420, r: 16, variant: 'saguaro', seed: 181 },
  { x: 930, y: 1110, r: 14, variant: 'barrel', seed: 191 },
  { x: 1840, y: 860, r: 16, variant: 'branched', seed: 193 }
];

const obstacles = [
  ...allCabins.map((c) => ({
    type: 'box',
    x: c.x + 10,
    y: c.y + 44,
    w: c.w - 20,
    h: c.h - 40
  })),
  ...rockDefinitions.map((rk) => ({
    type: 'circle',
    kind: 'rock',
    x: rk.x,
    y: rk.y,
    r: rk.r * 0.88,
    variant: rk.variant,
    seed: rk.seed
  })),
  ...cactusDefinitions.map((ct) => ({
    type: 'circle',
    kind: 'cactus',
    x: ct.x,
    y: ct.y,
    r: ct.r * 0.92,
    variant: ct.variant,
    seed: ct.seed
  }))
];

const groundDetails = Array.from({ length: 185 }, (_, i) => {
  const mod = i % 5;
  const type =
    mod === 0 ? 'pebble' :
    mod === 1 ? 'sanddot' :
    mod === 2 ? 'tuft' :
    mod === 3 ? 'bone' : 'crack';
  return {
    x: 75 + ((i * 313) % (WORLD.width - 150)),
    y: 75 + ((i * 227) % (WORLD.height - 150)),
    type,
    rot: ((i * 37) % 360) * (Math.PI / 180)
  };
});
