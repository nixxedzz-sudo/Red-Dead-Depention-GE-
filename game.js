// ==========================================
// RED DEAD DEPENTION - VERSÃO 0.1
// ==========================================

const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const playBtn = document.getElementById('play-btn');
const menuReturnBtn = document.getElementById('menu-return-btn');
const statusBadge = document.getElementById('status-badge');

const menuCanvas = document.getElementById('menu-bg');
const menuCtx = menuCanvas.getContext('2d');

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

let currentScreen = 'menu';
let lastTime = 0;

// ==========================================
// FUNDO ANIMADO DO MENU PRINCIPAL
// ==========================================
const menuParticles = Array.from({ length: 34 }, () => ({
  x: Math.random() * 1600,
  y: Math.random() * 900,
  r: 2 + Math.random() * 3.8,
  speed: 20 + Math.random() * 30,
  alpha: 0.25 + Math.random() * 0.45
}));

const menuClouds = [
  { x: 0.14, y: 0.22, scale: 1.0, speed: 0.008 },
  { x: 0.56, y: 0.16, scale: 1.25, speed: 0.005 },
  { x: 0.85, y: 0.27, scale: 0.85, speed: 0.01 }
];

function resizeCanvases() {
  menuCanvas.width = window.innerWidth;
  menuCanvas.height = window.innerHeight;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvases);
resizeCanvases();

function drawMenuCloud(x, y, scale) {
  menuCtx.save();
  menuCtx.translate(x, y);
  menuCtx.scale(scale, scale);
  menuCtx.fillStyle = 'rgba(255, 224, 178, 0.34)';
  menuCtx.beginPath();
  menuCtx.arc(-34, 6, 20, 0, Math.PI * 2);
  menuCtx.arc(-10, -6, 28, 0, Math.PI * 2);
  menuCtx.arc(18, -2, 23, 0, Math.PI * 2);
  menuCtx.arc(40, 8, 17, 0, Math.PI * 2);
  menuCtx.roundRect(-45, 4, 96, 20, 10);
  menuCtx.fill();
  menuCtx.restore();
}

function drawMenuBackground(dt, time = 0) {
  const w = menuCanvas.width;
  const h = menuCanvas.height;
  const sunX = w * 0.5;
  const sunY = h * 0.54;
  const sunR = Math.min(w, h) * 0.16;

  const sky = menuCtx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3b1525');
  sky.addColorStop(0.38, '#bf432b');
  sky.addColorStop(0.72, '#f09638');
  sky.addColorStop(1, '#fad178');
  menuCtx.fillStyle = sky;
  menuCtx.fillRect(0, 0, w, h);

  const glow = menuCtx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.6);
  glow.addColorStop(0, 'rgba(255, 245, 198, 0.55)');
  glow.addColorStop(0.5, 'rgba(255, 177, 74, 0.18)');
  glow.addColorStop(1, 'rgba(255, 177, 74, 0)');
  menuCtx.fillStyle = glow;
  menuCtx.beginPath();
  menuCtx.arc(sunX, sunY, sunR * 2.6, 0, Math.PI * 2);
  menuCtx.fill();

  menuClouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > 1.18) c.x = -0.18;
    drawMenuCloud(c.x * w, c.y * h, c.scale);
  });

  menuCtx.fillStyle = '#fff3c4';
  menuCtx.beginPath();
  menuCtx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  menuCtx.fill();

  menuCtx.fillStyle = '#7d291d';
  menuCtx.beginPath();
  menuCtx.moveTo(0, h * 0.72);
  menuCtx.lineTo(w * 0.14, h * 0.72);
  menuCtx.lineTo(w * 0.18, h * 0.58);
  menuCtx.lineTo(w * 0.34, h * 0.58);
  menuCtx.lineTo(w * 0.39, h * 0.72);
  menuCtx.lineTo(w * 0.65, h * 0.72);
  menuCtx.lineTo(w * 0.7, h * 0.55);
  menuCtx.lineTo(w * 0.88, h * 0.55);
  menuCtx.lineTo(w * 0.93, h * 0.72);
  menuCtx.lineTo(w, h * 0.72);
  menuCtx.lineTo(w, h);
  menuCtx.lineTo(0, h);
  menuCtx.closePath();
  menuCtx.fill();

  menuCtx.strokeStyle = 'rgba(255, 198, 107, 0.55)';
  menuCtx.lineWidth = 4;
  menuCtx.beginPath();
  menuCtx.moveTo(w * 0.18, h * 0.58);
  menuCtx.lineTo(w * 0.34, h * 0.58);
  menuCtx.moveTo(w * 0.7, h * 0.55);
  menuCtx.lineTo(w * 0.88, h * 0.55);
  menuCtx.stroke();

  menuCtx.fillStyle = '#36140c';
  menuCtx.fillRect(0, h * 0.76, w, h * 0.24);

  drawMenuCactus(w * 0.16, h * 0.78, 1.0);
  drawMenuCactus(w * 0.84, h * 0.79, 1.2);
  drawMenuCactus(w * 0.74, h * 0.77, 0.75);

  menuParticles.forEach((p) => {
    p.x += p.speed * dt;
    const waveY = p.y + Math.sin(time * 0.002 + p.x * 0.01) * 6;
    if (p.x > w + 10) {
      p.x = -10;
      p.y = Math.random() * h;
    }
    menuCtx.fillStyle = `rgba(255, 232, 179, ${p.alpha})`;
    menuCtx.beginPath();
    menuCtx.arc(p.x, waveY, p.r, 0, Math.PI * 2);
    menuCtx.fill();
  });
}

function drawMenuCactus(x, y, scale) {
  menuCtx.save();
  menuCtx.translate(x, y);
  menuCtx.scale(scale, scale);
  menuCtx.fillStyle = '#240b06';
  menuCtx.beginPath();
  menuCtx.roundRect(-8, -75, 16, 80, 8);
  menuCtx.roundRect(-26, -54, 18, 11, 5);
  menuCtx.roundRect(-26, -68, 11, 24, 5);
  menuCtx.roundRect(8, -46, 18, 11, 5);
  menuCtx.roundRect(15, -62, 11, 26, 5);
  menuCtx.fill();
  menuCtx.restore();
}

// ==========================================
// TEXTURA PROCEDURAL DE SOLO DE DESERTO
// ==========================================
function createDesertGroundPattern() {
  const tile = document.createElement('canvas');
  tile.width = 256;
  tile.height = 256;
  const tctx = tile.getContext('2d');

  const grad = tctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#c69255');
  grad.addColorStop(0.5, '#bc8649');
  grad.addColorStop(1, '#ae783c');
  tctx.fillStyle = grad;
  tctx.fillRect(0, 0, 256, 256);

  // Camadas de sedimento e ondulações de vento
  for (let i = 0; i < 18; i++) {
    const y = (i * 15) % 256;
    tctx.strokeStyle = i % 2 === 0 ? 'rgba(238, 198, 140, 0.13)' : 'rgba(98, 60, 26, 0.14)';
    tctx.lineWidth = 5;
    tctx.beginPath();
    tctx.moveTo(0, y);
    tctx.bezierCurveTo(72, y - 8, 180, y + 8, 256, y - 3);
    tctx.stroke();
  }

  let seed = 7919;
  function rand() {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  }

  // Grãos de areia, cascalho e manchas minerais
  for (let i = 0; i < 2800; i++) {
    const gx = rand() * 256;
    const gy = rand() * 256;
    const pick = rand();
    if (pick < 0.42) {
      tctx.fillStyle = 'rgba(245, 212, 160, 0.24)';
    } else if (pick < 0.82) {
      tctx.fillStyle = 'rgba(84, 50, 20, 0.25)';
    } else {
      tctx.fillStyle = 'rgba(148, 100, 50, 0.28)';
    }
    const sz = rand() < 0.78 ? 1.4 : 2.8;
    tctx.fillRect(gx, gy, sz, sz);
  }

  // Pequenos seixos/pedrinhas espalhadas na textura
  for (let p = 0; p < 24; p++) {
    const px = rand() * 256;
    const py = rand() * 256;
    const pr = 1.4 + rand() * 2.2;
    tctx.fillStyle = rand() < 0.5 ? 'rgba(72, 44, 20, 0.35)' : 'rgba(176, 134, 86, 0.32)';
    tctx.beginPath();
    tctx.ellipse(px, py, pr * 1.3, pr * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    tctx.fill();
  }

  // Fissuras secas no solo
  tctx.strokeStyle = 'rgba(78, 46, 18, 0.25)';
  tctx.lineWidth = 1.25;
  for (let c = 0; c < 24; c++) {
    let cx = rand() * 256;
    let cy = rand() * 256;
    tctx.beginPath();
    tctx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (rand() - 0.5) * 15;
      cy += (rand() - 0.5) * 13;
      tctx.lineTo(cx, cy);
    }
    tctx.stroke();
  }

  return ctx.createPattern(tile, 'repeat');
}

const desertPattern = createDesertGroundPattern();

// ==========================================
// DADOS DO MUNDO (CÂMERA 2.5D INCLINADA)
// ==========================================
const WORLD = {
  width: 1800,
  height: 1300
};

function dirFromVector(vx, vy, prevDir = 'right') {
  if (Math.hypot(vx, vy) < 0.05) return prevDir;
  if (Math.abs(vx) >= Math.abs(vy)) {
    return vx >= 0 ? 'right' : 'left';
  }
  return vy >= 0 ? 'down' : 'up';
}

const player = {
  x: 820,
  y: 660,
  radius: 18,
  speed: 195,
  angle: 0,
  facingX: 1,
  facingY: 0,
  dir: 'right',
  mounted: false,
  walkCycle: 0,
  moving: false,
  wadeOffset: 0
};

const horse = {
  x: 910,
  y: 675,
  radius: 24,
  speed: 350,
  angle: Math.PI,
  facingX: -1,
  facingY: 0,
  dir: 'left',
  whistled: false,
  walkCycle: 0,
  moving: false,
  wadeOffset: 0
};

// Obstáculos e cenário
const cabin = { x: 632, y: 452, w: 164, h: 116 };
const pond = { x: 1240, y: 860, rx: 134, ry: 90 };
const campfire = { x: 840, y: 555 };

const obstacles = [
  { type: 'box', x: cabin.x + 8, y: cabin.y + 42, w: cabin.w - 16, h: cabin.h - 40 },
  { type: 'circle', kind: 'rock', x: 420, y: 380, r: 29, seed: 11 },
  { type: 'circle', kind: 'rock', x: 1120, y: 410, r: 25, seed: 23 },
  { type: 'circle', kind: 'rock', x: 1360, y: 650, r: 33, seed: 37 },
  { type: 'circle', kind: 'rock', x: 520, y: 920, r: 27, seed: 53 },
  { type: 'circle', kind: 'cactus', x: 350, y: 620, r: 16, seed: 101 },
  { type: 'circle', kind: 'cactus', x: 560, y: 310, r: 16, seed: 107 },
  { type: 'circle', kind: 'cactus', x: 1050, y: 290, r: 16, seed: 113 },
  { type: 'circle', kind: 'cactus', x: 1470, y: 460, r: 16, seed: 127 },
  { type: 'circle', kind: 'cactus', x: 1490, y: 980, r: 16, seed: 131 },
  { type: 'circle', kind: 'cactus', x: 760, y: 1020, r: 16, seed: 137 },
  { type: 'circle', kind: 'cactus', x: 340, y: 1040, r: 16, seed: 149 }
];

const groundDetails = Array.from({ length: 95 }, (_, i) => ({
  x: 75 + ((i * 257) % (WORLD.width - 150)),
  y: 75 + ((i * 193) % (WORLD.height - 150)),
  type: i % 4 === 0 ? 'pebble' : i % 4 === 1 ? 'sanddot' : 'tuft'
}));

const fireSparks = Array.from({ length: 12 }, (_, i) => ({
  offset: i * 0.32,
  drift: Math.sin(i * 2.1) * 11
}));

const chimneySmoke = Array.from({ length: 8 }, (_, i) => ({
  offset: i * 0.65,
  drift: Math.sin(i * 1.9) * 15
}));

const dustParticles = [];
const waterRipples = [];
let whistleRipple = null;

function isInPond(x, y) {
  const dx = (x - pond.x) / pond.rx;
  const dy = (y - pond.y) / pond.ry;
  return dx * dx + dy * dy <= 0.98;
}

// ==========================================
// CONTROLES (TECLADO E TOUCH)
// ==========================================
const keys = {};
const joyInput = { x: 0, y: 0 };

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (currentScreen !== 'game') return;

  if (e.code === 'Space' || key === 'e') {
    e.preventDefault();
    toggleMount();
  } else if (key === 'f') {
    whistleHorse();
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.key.toLowerCase()] = false;
});

const joyZone = document.getElementById('joystick-zone');
const joyStick = document.getElementById('joystick-stick');
let joyActive = false;

joyZone.addEventListener('touchstart', (e) => {
  joyActive = true;
  updateJoystick(e.touches[0]);
}, { passive: true });

joyZone.addEventListener('touchmove', (e) => {
  if (!joyActive) return;
  updateJoystick(e.touches[0]);
}, { passive: true });

joyZone.addEventListener('touchend', () => {
  joyActive = false;
  joyInput.x = 0;
  joyInput.y = 0;
  joyStick.style.transform = 'translate(0px, 0px)';
});

function updateJoystick(touch) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  const maxDist = rect.width * 0.35;

  let dx = touch.clientX - cx;
  let dy = touch.clientY - cy;
  const dist = Math.hypot(dx, dy);

  if (dist > maxDist) {
    dx = (dx / dist) * maxDist;
    dy = (dy / dist) * maxDist;
  }

  joyStick.style.transform = `translate(${dx}px, ${dy}px)`;
  joyInput.x = dx / maxDist;
  joyInput.y = dy / maxDist;
}

document.getElementById('btn-mount').addEventListener('click', toggleMount);
document.getElementById('btn-whistle').addEventListener('click', whistleHorse);

// ==========================================
// MECÂNICAS PRINCIPAIS (V0.1)
// ==========================================
function toggleMount() {
  if (player.mounted) {
    player.mounted = false;
    const sideAngle = horse.angle - Math.PI / 2;
    player.x = horse.x + Math.cos(sideAngle) * 38;
    player.y = horse.y + Math.sin(sideAngle) * 38;
    player.angle = horse.angle;
    player.facingX = Math.cos(player.angle);
    player.facingY = Math.sin(player.angle);
    player.dir = horse.dir;
    updateHudStatus();
  } else {
    const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
    if (dist <= 65) {
      player.mounted = true;
      horse.whistled = false;
      player.x = horse.x;
      player.y = horse.y;
      player.angle = horse.angle;
      player.facingX = horse.facingX;
      player.facingY = horse.facingY;
      player.dir = horse.dir;
      updateHudStatus();
    }
  }
}

function whistleHorse() {
  whistleRipple = { x: player.x, y: player.y + 8, r: 10, alpha: 1 };
  if (!player.mounted) {
    horse.whistled = true;
  }
}

function updateHudStatus() {
  if (player.mounted) {
    statusBadge.textContent = '🐎 Montado no Cavalo';
    document.getElementById('btn-mount').textContent = 'Desmontar';
  } else {
    statusBadge.textContent = '🤠 A pé';
    document.getElementById('btn-mount').textContent = 'Montar';
  }
}

// ==========================================
// FÍSICA E COLISÕES SIMPLES
// ==========================================
function resolveWorldBounds(entity) {
  const margin = 52;
  entity.x = Math.max(margin, Math.min(WORLD.width - margin, entity.x));
  entity.y = Math.max(margin, Math.min(WORLD.height - margin, entity.y));
}

function resolveObstacles(entity) {
  for (const obs of obstacles) {
    if (obs.type === 'circle') {
      const dx = entity.x - obs.x;
      const dy = entity.y - obs.y;
      const dist = Math.hypot(dx, dy);
      const minDist = entity.radius + obs.r;
      if (dist < minDist && dist > 0.001) {
        const overlap = minDist - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    } else if (obs.type === 'box') {
      const closestX = Math.max(obs.x, Math.min(entity.x, obs.x + obs.w));
      const closestY = Math.max(obs.y, Math.min(entity.y, obs.y + obs.h));
      const dx = entity.x - closestX;
      const dy = entity.y - closestY;
      const dist = Math.hypot(dx, dy);
      if (dist < entity.radius && dist > 0.001) {
        const overlap = entity.radius - dist;
        entity.x += (dx / dist) * overlap;
        entity.y += (dy / dist) * overlap;
      }
    }
  }
}

function spawnDustOrSplash(x, y, footYOffset, heavy = false) {
  const fy = y + footYOffset;
  if (isInPond(x, fy)) {
    waterRipples.push({
      x: x + (Math.random() - 0.5) * 10,
      y: fy,
      r: heavy ? 5 : 3.5,
      maxR: heavy ? 28 : 20,
      alpha: 0.75
    });
  } else {
    dustParticles.push({
      x: x + (Math.random() - 0.5) * 10,
      y: fy,
      r: heavy ? 5 : 3.5 + Math.random() * 3.5,
      alpha: heavy ? 0.52 : 0.42
    });
  }
}

// ==========================================
// UPDATE DO JOGO
// ==========================================
function updateGame(dt) {
  let moveX = joyInput.x;
  let moveY = joyInput.y;

  if (keys['w'] || keys['arrowup']) moveY -= 1;
  if (keys['s'] || keys['arrowdown']) moveY += 1;
  if (keys['a'] || keys['arrowleft']) moveX -= 1;
  if (keys['d'] || keys['arrowright']) moveX += 1;

  const len = Math.hypot(moveX, moveY);
  if (len > 1) {
    moveX /= len;
    moveY /= len;
  }

  if (player.mounted) {
    horse.moving = len > 0.05;
    player.moving = horse.moving;

    if (horse.moving) {
      horse.x += moveX * horse.speed * dt;
      horse.y += moveY * horse.speed * dt;
      horse.angle = Math.atan2(moveY, moveX);
      horse.facingX = moveX;
      horse.facingY = moveY;
      horse.dir = dirFromVector(moveX, moveY, horse.dir);
      horse.walkCycle += dt * 15;
      if (Math.random() < 0.48) spawnDustOrSplash(horse.x, horse.y, 12, true);
    } else {
      horse.walkCycle = 0;
    }

    resolveObstacles(horse);
    resolveWorldBounds(horse);

    // Descer suavemente quando o cavalo entra na água rasa (sem afundar)
    const horseTargetWade = isInPond(horse.x, horse.y + 10) ? 7 : 0;
    horse.wadeOffset += (horseTargetWade - horse.wadeOffset) * Math.min(1, dt * 10);

    player.x = horse.x;
    player.y = horse.y;
    player.angle = horse.angle;
    player.facingX = horse.facingX;
    player.facingY = horse.facingY;
    player.dir = horse.dir;
    player.walkCycle = horse.walkCycle;
    player.wadeOffset = horse.wadeOffset;
  } else {
    player.moving = len > 0.05;

    if (player.moving) {
      player.x += moveX * player.speed * dt;
      player.y += moveY * player.speed * dt;
      player.angle = Math.atan2(moveY, moveX);
      player.facingX = moveX;
      player.facingY = moveY;
      player.dir = dirFromVector(moveX, moveY, player.dir);
      player.walkCycle += dt * 12;
      if (Math.random() < 0.28) spawnDustOrSplash(player.x, player.y, 14, false);
    } else {
      player.walkCycle = 0;
    }

    resolveObstacles(player);
    resolveWorldBounds(player);

    // Descer suavemente quando o personagem entra na água rasa (sem afundar)
    const playerTargetWade = isInPond(player.x, player.y + 12) ? 6.5 : 0;
    player.wadeOffset += (playerTargetWade - player.wadeOffset) * Math.min(1, dt * 10);

    if (horse.whistled) {
      const dx = player.x - horse.x;
      const dy = player.y - horse.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 58) {
        horse.moving = true;
        const nx = dx / dist;
        const ny = dy / dist;
        horse.x += nx * (horse.speed * 0.85) * dt;
        horse.y += ny * (horse.speed * 0.85) * dt;
        horse.angle = Math.atan2(dy, dx);
        horse.facingX = nx;
        horse.facingY = ny;
        horse.dir = dirFromVector(nx, ny, horse.dir);
        horse.walkCycle += dt * 14;
        if (Math.random() < 0.38) spawnDustOrSplash(horse.x, horse.y, 12, true);
        resolveObstacles(horse);
      } else {
        horse.whistled = false;
        horse.moving = false;
        horse.walkCycle = 0;
      }
    } else {
      horse.moving = false;
      horse.walkCycle = 0;
    }

    const horseTargetWade = isInPond(horse.x, horse.y + 10) ? 7 : 0;
    horse.wadeOffset += (horseTargetWade - horse.wadeOffset) * Math.min(1, dt * 10);
  }

  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.r += dt * 10;
    p.alpha -= dt * 1.1;
    if (p.alpha <= 0) dustParticles.splice(i, 1);
  }

  for (let i = waterRipples.length - 1; i >= 0; i--) {
    const rw = waterRipples[i];
    rw.r += dt * 28;
    rw.alpha -= dt * 1.25;
    if (rw.alpha <= 0 || rw.r >= rw.maxR) waterRipples.splice(i, 1);
  }

  if (whistleRipple) {
    whistleRipple.r += dt * 180;
    whistleRipple.alpha -= dt * 1.4;
    if (whistleRipple.alpha <= 0) whistleRipple = null;
  }
}

// ==========================================
// RENDERIZAÇÃO 2.5D CARTUNESCA E REALISTA
// ==========================================
function drawOutlinedCircle(x, y, r, fill, stroke = '#2b160c', lineWidth = 3) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawGame(time) {
  const w = canvas.width;
  const h = canvas.height;

  const camX = Math.max(0, Math.min(WORLD.width - w, player.x - w / 2));
  const camY = Math.max(0, Math.min(WORLD.height - h, player.y - h / 2));

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(-camX, -camY);

  // 1. Solo do deserto com textura procedural detalhada
  ctx.fillStyle = desertPattern || '#c28e52';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = 'rgba(122, 76, 36, 0.16)';
  ctx.beginPath();
  ctx.ellipse(540, 560, 360, 230, 0.2, 0, Math.PI * 2);
  ctx.ellipse(1260, 820, 330, 240, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(238, 200, 144, 0.14)';
  ctx.beginPath();
  ctx.ellipse(980, 360, 270, 145, -0.1, 0, Math.PI * 2);
  ctx.ellipse(420, 960, 250, 155, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 2. Estrada de terra batida
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = 'rgba(84, 50, 20, 0.42)';
  ctx.lineWidth = 78;
  ctx.beginPath();
  ctx.moveTo(140, 720);
  ctx.quadraticCurveTo(540, 680, 840, 660);
  ctx.quadraticCurveTo(1140, 640, 1650, 520);
  ctx.stroke();

  ctx.strokeStyle = '#9c6832';
  ctx.lineWidth = 68;
  ctx.stroke();

  ctx.strokeStyle = '#b57d42';
  ctx.lineWidth = 48;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(110, 68, 30, 0.34)';
  ctx.lineWidth = 8;
  ctx.setLineDash([16, 18]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Detalhes do chão
  groundDetails.forEach((d, idx) => {
    if (d.type === 'pebble') {
      ctx.fillStyle = '#754a22';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 5, 3.2, (idx % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'sanddot') {
      ctx.fillStyle = 'rgba(72, 44, 18, 0.34)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sway = Math.sin(time * 0.002 + idx) * 1.5;
      ctx.strokeStyle = '#7d6630';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x - 4 + sway, d.y - 8);
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + 1 + sway, d.y - 11);
      ctx.moveTo(d.x, d.y);
      ctx.lineTo(d.x + 5 + sway, d.y - 7);
      ctx.stroke();
    }
  });

  // 4. Lago/Água realista
  drawRealisticPond(time);

  // 5. Poeira e marolas na água
  dustParticles.forEach((p) => {
    ctx.fillStyle = `rgba(222, 186, 134, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  waterRipples.forEach((rw) => {
    ctx.strokeStyle = `rgba(225, 250, 255, ${rw.alpha})`;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(rw.x, rw.y, rw.r * 1.25, rw.r * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 6. Onda visual do assobio
  if (whistleRipple) {
    ctx.strokeStyle = `rgba(255, 248, 220, ${whistleRipple.alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(whistleRipple.x, whistleRipple.y, whistleRipple.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 7. Entidades ordenadas por profundidade (Y-sort 2.5D)
  const renderables = [];

  renderables.push({
    sortY: cabin.y + cabin.h,
    draw: () => drawWesternCabin(time)
  });

  renderables.push({
    sortY: campfire.y + 8,
    draw: () => drawCampfire(time)
  });

  obstacles.forEach((obs) => {
    if (obs.kind === 'rock') {
      renderables.push({
        sortY: obs.y + obs.r * 0.6,
        draw: () => drawAngularRock(obs.x, obs.y, obs.r, obs.seed)
      });
    } else if (obs.kind === 'cactus') {
      renderables.push({
        sortY: obs.y + obs.r * 0.85,
        draw: () => drawTexturedCactus(obs.x, obs.y, obs.r, obs.seed)
      });
    }
  });

  renderables.push({
    sortY: horse.y + 14,
    draw: () => drawHorse25D(time)
  });

  if (!player.mounted) {
    renderables.push({
      sortY: player.y + 16,
      draw: () => {
        drawPlayer25D(
          player.x,
          player.y + player.wadeOffset,
          player.dir,
          player.walkCycle,
          player.moving,
          false
        );
        drawMountPrompt();
      }
    });
  }

  renderables.sort((a, b) => a.sortY - b.sortY);
  renderables.forEach((item) => item.draw());

  // 8. Cerca de madeira nas bordas do mapa
  drawWorldBorderFence();

  ctx.restore();
}

function drawRealisticPond(time) {
  // Margem úmida escurecida na areia
  ctx.fillStyle = 'rgba(84, 55, 28, 0.56)';
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y + 2, pond.rx + 20, pond.ry + 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Faixa de limo/vegetação rasa na borda
  ctx.fillStyle = 'rgba(72, 98, 44, 0.52)';
  ctx.beginPath();
  ctx.ellipse(pond.x - 3, pond.y + 4, pond.rx + 9, pond.ry + 6, 0.03, 0, Math.PI * 2);
  ctx.fill();

  // Gradiente natural de profundidade (água mais escura no centro, clara e translúcida nas bordas)
  const waterGrad = ctx.createRadialGradient(
    pond.x - 16,
    pond.y - 12,
    10,
    pond.x,
    pond.y,
    pond.rx
  );
  waterGrad.addColorStop(0, '#266878');
  waterGrad.addColorStop(0.5, '#358594');
  waterGrad.addColorStop(0.82, '#53a6b0');
  waterGrad.addColorStop(1, '#79bfbe');

  ctx.fillStyle = waterGrad;
  ctx.strokeStyle = '#254247';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Ondulações e reflexos suaves na superfície
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx - 4, pond.ry - 4, 0, 0, Math.PI * 2);
  ctx.clip();

  for (let i = 0; i < 7; i++) {
    const waveShift = Math.sin(time * 0.0018 + i * 1.25) * 8;
    const wy = pond.y - 48 + i * 16;
    const wx = pond.x - 58 + ((i * 21) % 82) + waveShift;
    ctx.strokeStyle = 'rgba(222, 250, 252, 0.24)';
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.moveTo(wx - 24, wy);
    ctx.quadraticCurveTo(wx, wy - 3.5 + waveShift * 0.25, wx + 24, wy);
    ctx.stroke();
  }

  // Brilho difuso do céu na água
  ctx.fillStyle = 'rgba(232, 252, 255, 0.14)';
  ctx.beginPath();
  ctx.ellipse(pond.x - 30, pond.y - 28, 46, 15, -0.18, 0, Math.PI * 2);
  ctx.fill();

  // Se houver alguém dentro da água, desenha um anel sutil ao redor dos pés/cascos
  const entities = [
    { x: player.x, y: player.y + 12, active: !player.mounted },
    { x: horse.x, y: horse.y + 10, active: true }
  ];
  entities.forEach((ent) => {
    if (ent.active && isInPond(ent.x, ent.y)) {
      const pulse = Math.sin(time * 0.008) * 2.5;
      ctx.strokeStyle = 'rgba(228, 252, 255, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(ent.x, ent.y, 18 + pulse, 8 + pulse * 0.45, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  });

  ctx.restore();
}

// Casa base do Velho Oeste com varanda, madeira envelhecida, telhado e chaminé realista
function drawWesternCabin(time) {
  const { x, y, w, h } = cabin;

  // Sombra projetada no chão
  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 18, w, h - 4, 10);
  ctx.fill();

  // Varanda frontal de madeira com degraus
  const porchY = y + h - 8;
  ctx.fillStyle = '#5c3118';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x + 12, porchY, w - 24, 16, 4);
  ctx.fill();
  ctx.stroke();

  // Ripas da varanda
  ctx.strokeStyle = '#3d1f0e';
  ctx.lineWidth = 1.4;
  for (let px = x + 22; px < x + w - 18; px += 12) {
    ctx.beginPath();
    ctx.moveTo(px, porchY + 1);
    ctx.lineTo(px, porchY + 15);
    ctx.stroke();
  }

  // Parede principal em madeira de Velho Oeste
  const wallY = y + 44;
  const wallH = h - 46;
  const wallGrad = ctx.createLinearGradient(x, wallY, x, wallY + wallH);
  wallGrad.addColorStop(0, '#9e6234');
  wallGrad.addColorStop(1, '#7a4620');
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, wallY, w - 20, wallH, 5);
  ctx.fill();
  ctx.stroke();

  // Tábuas horizontais/verticais da parede
  ctx.strokeStyle = 'rgba(43, 22, 12, 0.45)';
  ctx.lineWidth = 1.5;
  for (let wx = x + 22; wx < x + w - 16; wx += 14) {
    ctx.beginPath();
    ctx.moveTo(wx, wallY + 2);
    ctx.lineTo(wx, wallY + wallH - 2);
    ctx.stroke();
  }

  // Porta de madeira reforçada com moldura
  const doorW = 28;
  const doorH = 36;
  const doorX = x + w / 2 - doorW / 2;
  const doorY = wallY + wallH - doorH;

  ctx.fillStyle = '#4f2812';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(doorX - 3, doorY - 2, doorW + 6, doorH + 2, [5, 5, 0, 0]);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#69371b';
  ctx.beginPath();
  ctx.roundRect(doorX, doorY, doorW, doorH, [4, 4, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Detalhes de tábuas da porta e maçaneta de latão
  ctx.strokeStyle = '#3b1d0d';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(doorX + doorW / 2, doorY + 4);
  ctx.lineTo(doorX + doorW / 2, doorY + doorH - 2);
  ctx.stroke();

  ctx.fillStyle = '#e0b14d';
  ctx.beginPath();
  ctx.arc(doorX + doorW - 6, doorY + 21, 2.4, 0, Math.PI * 2);
  ctx.fill();

  // Janelas com caixilho de madeira e vidro amarelado suave
  const winPositions = [x + 24, x + w - 46];
  winPositions.forEach((winX) => {
    const winY = wallY + 9;
    const winW = 22;
    const winH = 18;

    ctx.fillStyle = '#4a2510';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(winX - 2, winY - 2, winW + 4, winH + 4, 3);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f2d388';
    ctx.beginPath();
    ctx.roundRect(winX, winY, winW, winH, 2);
    ctx.fill();

    ctx.strokeStyle = '#4a2510';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();
  });

  // Telhado inclinado com ripas e beiral
  const roofGrad = ctx.createLinearGradient(x, y, x, y + 52);
  roofGrad.addColorStop(0, '#8a4824');
  roofGrad.addColorStop(0.75, '#6e371a');
  roofGrad.addColorStop(1, '#542811');
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 50, 7);
  ctx.fill();
  ctx.stroke();

  // Ripas horizontais e verticais do telhado
  ctx.strokeStyle = 'rgba(38, 18, 9, 0.42)';
  ctx.lineWidth = 1.6;
  for (let ry = y + 10; ry < y + 46; ry += 10) {
    ctx.beginPath();
    ctx.moveTo(x + 4, ry);
    ctx.lineTo(x + w - 4, ry);
    ctx.stroke();
  }
  for (let rx = x + 18; rx < x + w - 10; rx += 18) {
    ctx.beginPath();
    ctx.moveTo(rx, y + 3);
    ctx.lineTo(rx, y + 47);
    ctx.stroke();
  }

  // Chaminé de tijolos/pedra rústica + fumaça mais realista
  const chimX = x + w - 34;
  const chimY = y - 10;
  const chimW = 22;
  const chimH = 26;

  ctx.fillStyle = '#7d6c60';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(chimX - chimW / 2, chimY, chimW, chimH, 3);
  ctx.fill();
  ctx.stroke();

  // Borda superior/coroa da chaminé e tijolos
  ctx.fillStyle = '#5e5046';
  ctx.beginPath();
  ctx.roundRect(chimX - chimW / 2 - 2, chimY - 2, chimW + 4, 6, 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(43, 22, 12, 0.45)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(chimX - chimW / 2 + 2, chimY + 11);
  ctx.lineTo(chimX + chimW / 2 - 2, chimY + 11);
  ctx.moveTo(chimX - chimW / 2 + 2, chimY + 18);
  ctx.lineTo(chimX + chimW / 2 - 2, chimY + 18);
  ctx.stroke();

  // Fumaça realista saindo da chaminé (múltiplos puffs difusos)
  chimneySmoke.forEach((s) => {
    const progress = ((time * 0.00038 + s.offset) % 1);
    const sx = chimX + s.drift * progress + Math.sin(time * 0.0018 + s.offset * 2) * 6;
    const sy = chimY - 6 - progress * 54;
    const sr = 5.5 + progress * 13;
    const alpha = Math.sin(progress * Math.PI) * 0.24;

    const smokeGrad = ctx.createRadialGradient(sx, sy, sr * 0.15, sx, sy, sr);
    smokeGrad.addColorStop(0, `rgba(235, 228, 218, ${alpha})`);
    smokeGrad.addColorStop(0.65, `rgba(195, 186, 174, ${alpha * 0.65})`);
    smokeGrad.addColorStop(1, 'rgba(195, 186, 174, 0)');
    ctx.fillStyle = smokeGrad;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCampfire(time) {
  const { x, y } = campfire;
  const t = time * 0.012;
  const sway = Math.sin(t) * 2.8;
  const pulse = Math.cos(t * 1.4) * 2.2;

  const warmth = ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 62);
  warmth.addColorStop(0, 'rgba(255, 145, 36, 0.42)');
  warmth.addColorStop(0.55, 'rgba(255, 94, 20, 0.16)');
  warmth.addColorStop(1, 'rgba(255, 94, 20, 0)');
  ctx.fillStyle = warmth;
  ctx.beginPath();
  ctx.arc(x, y + 4, 62, 0, Math.PI * 2);
  ctx.fill();

  const logs = [
    { x1: x - 15, y1: y + 10, x2: x + 15, y2: y + 3 },
    { x1: x - 14, y1: y + 2, x2: x + 14, y2: y + 11 },
    { x1: x - 3, y1: y + 13, x2: x + 4, y2: y + 1 }
  ];

  logs.forEach((lg) => {
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(lg.x1, lg.y1);
    ctx.lineTo(lg.x2, lg.y2);
    ctx.stroke();

    ctx.strokeStyle = '#6b3517';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(lg.x1, lg.y1);
    ctx.lineTo(lg.x2, lg.y2);
    ctx.stroke();
  });

  ctx.fillStyle = '#a82810';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, 12, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ff6d1a';
  ctx.beginPath();
  ctx.ellipse(x + 2, y + 5, 6, 2.6, 0.2, 0, Math.PI * 2);
  ctx.ellipse(x - 4, y + 7, 4, 2, -0.2, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = x + Math.cos(a) * 18;
    const py = y + 6 + Math.sin(a) * 11;
    drawOutlinedCircle(px, py, 4.3, '#82776c', '#2b160c', 2);
  }

  ctx.fillStyle = '#e83e14';
  ctx.beginPath();
  ctx.moveTo(x - 12, y + 4);
  ctx.quadraticCurveTo(x - 14, y - 10 - pulse, x - 4 + sway * 0.5, y - 22 - pulse);
  ctx.quadraticCurveTo(x, y - 13, x + 2 + sway * 0.7, y - 26 - pulse);
  ctx.quadraticCurveTo(x + 13, y - 11 - pulse, x + 12, y + 4);
  ctx.quadraticCurveTo(x, y + 8, x - 12, y + 4);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ff8c1a';
  ctx.beginPath();
  ctx.moveTo(x - 8.5, y + 3);
  ctx.quadraticCurveTo(x - 9, y - 8 - pulse * 0.6, x + sway * 0.6, y - 19 - pulse * 0.7);
  ctx.quadraticCurveTo(x + 9, y - 8 - pulse * 0.6, x + 8.5, y + 3);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 2);
  ctx.quadraticCurveTo(x - 4, y - 5, x + sway * 0.35, y - 11 - pulse * 0.4);
  ctx.quadraticCurveTo(x + 4, y - 5, x + 5, y + 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff9d6';
  ctx.beginPath();
  ctx.ellipse(x + sway * 0.2, y - 1, 2.8, 4.2, 0, 0, Math.PI * 2);
  ctx.fill();

  fireSparks.forEach((sp) => {
    const progress = ((time * 0.0011 + sp.offset) % 1);
    const fx = x + sp.drift * progress + Math.sin(time * 0.009 + sp.offset * 3) * 3.5;
    const fy = y - 8 - progress * 34;
    const alpha = (1 - progress) * 0.9;
    const radius = Math.max(0.8, 2.3 * (1 - progress * 0.6));
    ctx.fillStyle = progress < 0.4 ? `rgba(255, 226, 112, ${alpha})` : `rgba(255, 118, 28, ${alpha})`;
    ctx.beginPath();
    ctx.arc(fx, fy, radius, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawAngularRock(x, y, r, seed = 1) {
  const j = Math.sin(seed) * 0.14;
  const pts = [
    [x - r * (0.95 + j), y + r * 0.32],
    [x - r * 0.72, y - r * 0.55],
    [x - r * 0.08, y - r * (0.92 - j)],
    [x + r * 0.68, y - r * 0.62],
    [x + r * (1.02 - j), y + r * 0.14],
    [x + r * 0.58, y + r * 0.72],
    [x - r * 0.25, y + r * 0.78]
  ];

  ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
  ctx.beginPath();
  pts.forEach(([px, py], idx) => {
    const sx = px + 6;
    const sy = py + 7;
    if (idx === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#8b7f74';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  pts.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#aba095';
  ctx.beginPath();
  ctx.moveTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.lineTo(x + r * 0.05, y - r * 0.05);
  ctx.lineTo(x - r * 0.45, y + r * 0.12);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#695f56';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.05, y - r * 0.05);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.lineTo(pts[4][0], pts[4][1]);
  ctx.lineTo(pts[5][0], pts[5][1]);
  ctx.lineTo(pts[6][0], pts[6][1]);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  pts.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(43, 22, 12, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(pts[2][0], pts[2][1]);
  ctx.lineTo(x + r * 0.05, y - r * 0.05);
  ctx.lineTo(pts[4][0], pts[4][1]);
  ctx.moveTo(x + r * 0.05, y - r * 0.05);
  ctx.lineTo(pts[6][0], pts[6][1]);
  ctx.stroke();
}

// Cacto assentado no chão com base enraizada, sulcos e textura natural de deserto
function drawTexturedCactus(x, y, r, seed = 1) {
  const groundY = y + r * 0.55;

  // Sombra de contato bem colada na areia
  ctx.fillStyle = 'rgba(38, 18, 9, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 2, groundY + 1, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Pequena elevação de terra/areia na base para dar sensação de enraizamento
  ctx.fillStyle = 'rgba(112, 74, 38, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, groundY, r * 0.78, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  const armShift = (seed % 2 === 0 ? 1 : -1) * 1.5;
  const trunkTopY = groundY - r * 1.52;

  // Braços laterais saindo de forma natural
  ctx.strokeStyle = '#24381e';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.92, groundY - r * 0.85);
  ctx.lineTo(x - r * 0.92, groundY - r * 0.42);
  ctx.lineTo(x - r * 0.2, groundY - r * 0.42);
  ctx.moveTo(x + r * 0.92, groundY - r * 1.02 + armShift);
  ctx.lineTo(x + r * 0.92, groundY - r * 0.55);
  ctx.lineTo(x + r * 0.2, groundY - r * 0.55);
  ctx.stroke();

  const armGrad = ctx.createLinearGradient(x - r, trunkTopY, x + r, groundY);
  armGrad.addColorStop(0, '#5a8f49');
  armGrad.addColorStop(1, '#3b662f');
  ctx.strokeStyle = armGrad;
  ctx.lineWidth = 5.8;
  ctx.stroke();

  // Tronco principal assentado na linha do solo
  const trunkGrad = ctx.createLinearGradient(x - r * 0.6, trunkTopY, x + r * 0.6, groundY);
  trunkGrad.addColorStop(0, '#679e54');
  trunkGrad.addColorStop(0.65, '#4b7a3c');
  trunkGrad.addColorStop(1, '#375c2c');

  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#24381e';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x - r * 0.56, trunkTopY, r * 1.12, groundY - trunkTopY + 1, [r * 0.55, r * 0.55, 3, 3]);
  ctx.fill();
  ctx.stroke();

  // Costelas / sulcos verticais realistas
  ctx.strokeStyle = 'rgba(28, 48, 22, 0.45)';
  ctx.lineWidth = 1.5;
  [-0.28, 0, 0.28].forEach((offset) => {
    ctx.beginPath();
    ctx.moveTo(x + r * offset, trunkTopY + 5);
    ctx.lineTo(x + r * offset, groundY - 2);
    ctx.stroke();
  });

  // Realce solar na crista esquerda
  ctx.strokeStyle = 'rgba(206, 235, 184, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.36, trunkTopY + 6);
  ctx.lineTo(x - r * 0.36, groundY - 3);
  ctx.stroke();

  // Espinhos finos distribuídos
  ctx.strokeStyle = '#efe2c6';
  ctx.lineWidth = 1.3;
  const spines = [
    [x - r * 0.56, trunkTopY + 10, x - r * 0.76, trunkTopY + 8],
    [x + r * 0.56, trunkTopY + 13, x + r * 0.76, trunkTopY + 11],
    [x - r * 0.56, groundY - r * 0.65, x - r * 0.75, groundY - r * 0.7],
    [x + r * 0.56, groundY - r * 0.45, x + r * 0.75, groundY - r * 0.5]
  ];
  spines.forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  });

  // Pequena flor de deserto no topo
  drawOutlinedCircle(x, trunkTopY - 1, 3.8, '#e85d75', '#24381e', 1.4);
}

// ==========================================
// CAVALO 2.5D DETALHADO (4 DIREÇÕES + ÁGUA RASA)
// ==========================================
function drawHorse25D(time) {
  const dir = horse.dir;
  const bob = horse.moving ? Math.abs(Math.sin(horse.walkCycle)) * 3.8 : Math.sin(time * 0.003) * 0.9;
  const legSwing = horse.moving ? Math.sin(horse.walkCycle) * 7.8 : 0;
  const wade = horse.wadeOffset;

  ctx.save();
  ctx.translate(horse.x, horse.y + wade);

  // Sombra elíptica no chão
  ctx.fillStyle = 'rgba(38, 18, 9, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 14 - wade * 0.4, dir === 'left' || dir === 'right' ? 29 : 19, 10.5, 0, 0, Math.PI * 2);
  ctx.fill();

  if (dir === 'left' || dir === 'right') {
    const sign = dir === 'right' ? 1 : -1;
    ctx.scale(sign, 1);

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, 2 - bob);
    ctx.lineTo(-10 + legSwing * 0.7, 13);
    ctx.moveTo(14, 2 - bob);
    ctx.lineTo(12 - legSwing * 0.7, 13);
    ctx.stroke();

    ctx.strokeStyle = '#662d13';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-12, 2 - bob);
    ctx.lineTo(-10 + legSwing * 0.7, 12);
    ctx.moveTo(14, 2 - bob);
    ctx.lineTo(12 - legSwing * 0.7, 12);
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-22, -5 - bob);
    ctx.quadraticCurveTo(-34, -3 - bob, -32, 9 + Math.sin(horse.walkCycle) * 3.8);
    ctx.stroke();

    ctx.strokeStyle = '#4a210d';
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-22, -5 - bob);
    ctx.quadraticCurveTo(-33, -3 - bob, -31, 8 + Math.sin(horse.walkCycle) * 3.8);
    ctx.stroke();

    const bodyGrad = ctx.createLinearGradient(0, -15 - bob, 0, 8 - bob);
    bodyGrad.addColorStop(0, '#ad5b2e');
    bodyGrad.addColorStop(0.65, '#8c4520');
    bodyGrad.addColorStop(1, '#693014');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-23, -14 - bob, 46, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(242, 168, 107, 0.24)';
    ctx.beginPath();
    ctx.ellipse(-6, -10 - bob, 13, 4.5, -0.05, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.6;
    ctx.beginPath();
    ctx.moveTo(-15, 3 - bob);
    ctx.lineTo(-17 - legSwing, 14);
    ctx.moveTo(11, 3 - bob);
    ctx.lineTo(13 + legSwing, 14);
    ctx.stroke();

    ctx.strokeStyle = '#964b24';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-15, 3 - bob);
    ctx.lineTo(-17 - legSwing, 13);
    ctx.moveTo(11, 3 - bob);
    ctx.lineTo(13 + legSwing, 13);
    ctx.stroke();

    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(-17 - legSwing, 14, 3.2, 0, Math.PI * 2);
    ctx.arc(13 + legSwing, 14, 3.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#4e7a85';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-10, -13 - bob, 19, 11, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e39442';
    ctx.beginPath();
    ctx.roundRect(-8, -17 - bob, 15, 10, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#8c4520';
    ctx.beginPath();
    ctx.roundRect(11, -27 - bob, 15, 22, 7.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#9e5128';
    ctx.beginPath();
    ctx.roundRect(13, -29 - bob, 22, 12.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#572710';
    ctx.beginPath();
    ctx.arc(31.5, -22.5 - bob, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3b1c0c';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(29, -18 - bob);
    ctx.lineTo(14, -12 - bob);
    ctx.stroke();

    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(25, -24.5 - bob, 2.1, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(25.6, -25.1 - bob, 0.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#693014';
    ctx.beginPath();
    ctx.ellipse(17, -31 - bob, 3.3, 5.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#3b1a0a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -27 - bob);
    ctx.quadraticCurveTo(9, -19 - bob, 8, -9 - bob);
    ctx.stroke();

    if (player.mounted) {
      drawMountedRiderInHorseSpace(-1, -13 - bob, 'right', horse.walkCycle * 0.5, horse.moving);
    }
  } else if (dir === 'down') {
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-8.5, 4 - bob);
    ctx.lineTo(-9.5 - legSwing * 0.6, 14);
    ctx.moveTo(8.5, 4 - bob);
    ctx.lineTo(9.5 + legSwing * 0.6, 14);
    ctx.stroke();

    const bodyGrad = ctx.createLinearGradient(-15, 0, 15, 0);
    bodyGrad.addColorStop(0, '#783817');
    bodyGrad.addColorStop(0.5, '#9e5128');
    bodyGrad.addColorStop(1, '#783817');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-15, -13 - bob, 30, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e39442';
    ctx.beginPath();
    ctx.roundRect(-11.5, -15 - bob, 23, 10.5, 4);
    ctx.fill();
    ctx.stroke();

    if (player.mounted) {
      drawPlayer25D(0, -13 - bob, 'down', horse.walkCycle * 0.5, horse.moving, true);
    }

    ctx.fillStyle = '#8c4520';
    ctx.beginPath();
    ctx.roundRect(-7.5, -5 - bob, 15, 16, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#a8592e';
    ctx.beginPath();
    ctx.roundRect(-5.5, 3 - bob, 11, 8, 4.5);
    ctx.fill();

    ctx.fillStyle = '#693014';
    ctx.beginPath();
    ctx.ellipse(-7.5, -7 - bob, 3.2, 5.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(7.5, -7 - bob, 3.2, 5.5, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(-4, 3 - bob, 1.8, 0, Math.PI * 2);
    ctx.arc(4, 3 - bob, 1.8, 0, Math.PI * 2);
    ctx.arc(-2.2, 8 - bob, 1.3, 0, Math.PI * 2);
    ctx.arc(2.2, 8 - bob, 1.3, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.strokeStyle = '#3b1a0a';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 4 - bob);
    ctx.lineTo(Math.sin(horse.walkCycle) * 5.5, 15);
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-8.5, 3 - bob);
    ctx.lineTo(-9.5 + legSwing * 0.6, 13);
    ctx.moveTo(8.5, 3 - bob);
    ctx.lineTo(9.5 - legSwing * 0.6, 13);
    ctx.stroke();

    ctx.fillStyle = '#85401d';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-15, -13 - bob, 30, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#783817';
    ctx.beginPath();
    ctx.roundRect(-7.5, -26 - bob, 15, 14.5, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#3b1a0a';
    ctx.beginPath();
    ctx.roundRect(-4.2, -27 - bob, 8.4, 13, 4);
    ctx.fill();

    ctx.fillStyle = '#693014';
    ctx.beginPath();
    ctx.ellipse(-6.5, -27 - bob, 3, 5.2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(6.5, -27 - bob, 3, 5.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#e39442';
    ctx.beginPath();
    ctx.roundRect(-11.5, -13 - bob, 23, 10.5, 4);
    ctx.fill();
    ctx.stroke();

    if (player.mounted) {
      drawPlayer25D(0, -12 - bob, 'up', horse.walkCycle * 0.5, horse.moving, true);
    }
  }

  ctx.restore();
}

function drawMountedRiderInHorseSpace(x, y, localDir, walkCycle, isMoving) {
  const bob = isMoving ? Math.abs(Math.sin(walkCycle)) * 2.2 : 0;
  const stride = isMoving ? Math.sin(walkCycle) * 4.5 : 0;

  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 3 - bob);
  ctx.lineTo(3 - stride * 0.4, 9 - bob);
  ctx.stroke();

  ctx.strokeStyle = '#394f70';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, 3 - bob);
  ctx.lineTo(2.5 - stride * 0.4, 8 - bob);
  ctx.stroke();

  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.moveTo(2, -4 - bob);
  ctx.lineTo(10, -1 - bob + stride * 0.35);
  ctx.stroke();

  const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 6 - bob);
  ponchoGrad.addColorStop(0, '#4c769c');
  ponchoGrad.addColorStop(1, '#2f4b66');
  ctx.fillStyle = ponchoGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-10.5, -7.5 - bob, 21, 14, 6);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#e8c484';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, 3.5 - bob);
  ctx.lineTo(8, 3.5 - bob);
  ctx.stroke();

  ctx.fillStyle = '#db3d30';
  ctx.beginPath();
  ctx.roundRect(-7.5, -9.5 - bob, 15, 5, 2.5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f5c495';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0.5, -14.5 - bob, 8.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(156, 96, 52, 0.25)';
  ctx.beginPath();
  ctx.arc(-2.5, -14.5 - bob, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b160c';
  ctx.beginPath();
  ctx.arc(5.3, -15 - bob, 1.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#593319';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(3, -11 - bob);
  ctx.lineTo(8.2, -11.3 - bob);
  ctx.stroke();

  ctx.fillStyle = '#cf8542';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(1, -20.5 - bob, 16, 5.8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ad6829';
  ctx.beginPath();
  ctx.roundRect(-8, -29 - bob, 16.5, 9.5, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4a250c';
  ctx.fillRect(-7.5, -22.5 - bob, 15.5, 2.4);

  ctx.restore();
}

function drawPlayer25D(x, y, dir, walkCycle, isMoving, isMounted) {
  const bob = isMoving ? Math.abs(Math.sin(walkCycle)) * 2.6 : 0;
  const stride = isMoving ? Math.sin(walkCycle) * 5.8 : 0;

  ctx.save();
  ctx.translate(x, y);

  if (!isMounted) {
    ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 15.5, 6.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4.5, 5 - bob);
    ctx.lineTo(-4.5 - stride, 15);
    ctx.moveTo(4.5, 5 - bob);
    ctx.lineTo(4.5 + stride, 15);
    ctx.stroke();

    ctx.strokeStyle = '#394f70';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-4.5, 5 - bob);
    ctx.lineTo(-4.5 - stride * 0.75, 12);
    ctx.moveTo(4.5, 5 - bob);
    ctx.lineTo(4.5 + stride * 0.75, 12);
    ctx.stroke();

    ctx.fillStyle = '#5c2e14';
    ctx.beginPath();
    ctx.arc(-4.5 - stride, 14.5, 3, 0, Math.PI * 2);
    ctx.arc(4.5 + stride, 14.5, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  if (dir === 'left' || dir === 'right') {
    const sign = dir === 'right' ? 1 : -1;
    ctx.scale(sign, 1);

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-2, -4 - bob);
    ctx.lineTo(-2 + stride * 0.65, 3 - bob);
    ctx.stroke();

    const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 7 - bob);
    ponchoGrad.addColorStop(0, '#4c769c');
    ponchoGrad.addColorStop(1, '#2f4b66');
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-10.5, -7.5 - bob, 21, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e8c484';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-8, 4 - bob);
    ctx.lineTo(8, 4 - bob);
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(2, -4 - bob);
    ctx.lineTo(2 - stride * 0.65, 3 - bob);
    ctx.stroke();

    ctx.fillStyle = '#db3d30';
    ctx.beginPath();
    ctx.roundRect(-7.5, -9.5 - bob, 15, 5, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5c495';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0.5, -14.5 - bob, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(156, 96, 52, 0.25)';
    ctx.beginPath();
    ctx.arc(-2.5, -14.5 - bob, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(5.2, -15 - bob, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#593319';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(3, -11 - bob);
    ctx.lineTo(8, -11.3 - bob);
    ctx.stroke();

    ctx.fillStyle = '#cf8542';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(1, -20.5 - bob, 16, 5.8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ad6829';
    ctx.beginPath();
    ctx.roundRect(-8, -29 - bob, 16.5, 9.5, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a250c';
    ctx.fillRect(-7.5, -22.5 - bob, 15.5, 2.4);
  } else if (dir === 'down') {
    const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 7 - bob);
    ponchoGrad.addColorStop(0, '#4c769c');
    ponchoGrad.addColorStop(1, '#2f4b66');
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-11.5, -7.5 - bob, 23, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e8c484';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, 4 - bob);
    ctx.lineTo(9, 4 - bob);
    ctx.moveTo(0, -5 - bob);
    ctx.lineTo(0, 6 - bob);
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-11.5, -4 - bob);
    ctx.lineTo(-12.5, 3 - bob + stride * 0.45);
    ctx.moveTo(11.5, -4 - bob);
    ctx.lineTo(12.5, 3 - bob - stride * 0.45);
    ctx.stroke();

    ctx.fillStyle = '#db3d30';
    ctx.beginPath();
    ctx.roundRect(-8, -9.5 - bob, 16, 5, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#f5c495';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -14.5 - bob, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(-3.4, -15 - bob, 1.8, 0, Math.PI * 2);
    ctx.arc(3.4, -15 - bob, 1.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#593319';
    ctx.lineWidth = 2.1;
    ctx.beginPath();
    ctx.moveTo(-4.8, -11 - bob);
    ctx.quadraticCurveTo(0, -13 - bob, 4.8, -11 - bob);
    ctx.stroke();

    ctx.fillStyle = '#cf8542';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -20.5 - bob, 16, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ad6829';
    ctx.beginPath();
    ctx.roundRect(-8, -29 - bob, 16, 9.5, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a250c';
    ctx.fillRect(-7.5, -22.5 - bob, 15, 2.4);
  } else {
    const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 7 - bob);
    ponchoGrad.addColorStop(0, '#456b8c');
    ponchoGrad.addColorStop(1, '#294259');
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-11.5, -7.5 - bob, 23, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#e8c484';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-9, 4 - bob);
    ctx.lineTo(9, 4 - bob);
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-11.5, -4 - bob);
    ctx.lineTo(-12.5, 3 - bob - stride * 0.45);
    ctx.moveTo(11.5, -4 - bob);
    ctx.lineTo(12.5, 3 - bob + stride * 0.45);
    ctx.stroke();

    ctx.fillStyle = '#db3d30';
    ctx.beginPath();
    ctx.roundRect(-8, -9.5 - bob, 16, 5, 2.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#d49d6a';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.arc(0, -14.5 - bob, 8.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#cf8542';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -20.5 - bob, 16, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ad6829';
    ctx.beginPath();
    ctx.roundRect(-8, -29 - bob, 16, 9.5, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a250c';
    ctx.fillRect(-7.5, -22.5 - bob, 15, 2.4);
  }

  ctx.restore();
}

function drawMountPrompt() {
  const dist = Math.hypot(player.x - horse.x, player.y - horse.y);
  if (dist <= 65) {
    ctx.save();
    ctx.font = 'bold 13px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    const text = '[Espaço / E] Montar';
    const tw = ctx.measureText(text).width + 18;

    ctx.fillStyle = 'rgba(43, 22, 12, 0.88)';
    ctx.beginPath();
    ctx.roundRect(horse.x - tw / 2, horse.y - 54, tw, 24, 8);
    ctx.fill();

    ctx.fillStyle = '#ffe5b4';
    ctx.fillText(text, horse.x, horse.y - 38);
    ctx.restore();
  }
}

function drawWorldBorderFence() {
  const pad = 26;
  ctx.strokeStyle = '#6b3819';
  ctx.lineWidth = 6;
  ctx.strokeRect(pad, pad, WORLD.width - pad * 2, WORLD.height - pad * 2);

  ctx.fillStyle = '#4a240e';
  for (let x = pad; x <= WORLD.width - pad; x += 60) {
    ctx.fillRect(x - 4, pad - 4, 8, 8);
    ctx.fillRect(x - 4, WORLD.height - pad - 4, 8, 8);
  }
  for (let y = pad; y <= WORLD.height - pad; y += 60) {
    ctx.fillRect(pad - 4, y - 4, 8, 8);
    ctx.fillRect(WORLD.width - pad - 4, y - 4, 8, 8);
  }
}

// ==========================================
// TRANSIÇÃO MENU <-> JOGO E LOOP PRINCIPAL
// ==========================================
playBtn.addEventListener('click', () => {
  currentScreen = 'game';
  menuScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  updateHudStatus();
});

menuReturnBtn.addEventListener('click', () => {
  currentScreen = 'menu';
  gameScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
});

function gameLoop(timestamp) {
  const dt = Math.min(0.05, (timestamp - lastTime) / 1000 || 0.016);
  lastTime = timestamp;

  if (currentScreen === 'menu') {
    drawMenuBackground(dt, timestamp);
  } else {
    updateGame(dt);
    drawGame(timestamp);
  }

  requestAnimationFrame(gameLoop);
}

requestAnimationFrame(gameLoop);
