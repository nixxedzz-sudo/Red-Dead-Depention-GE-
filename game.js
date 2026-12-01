// ==========================================
// RED DEAD DEPENTION - VERSÃO 0.2
// ==========================================

const menuScreen = document.getElementById('menu-screen');
const gameScreen = document.getElementById('game-screen');
const playBtn = document.getElementById('play-btn');
const controlsBtn = document.getElementById('controls-btn');
const closeControlsBtn = document.getElementById('close-controls-btn');
const controlsPanel = document.getElementById('controls-panel');
const statusBadge = document.getElementById('status-badge');

const hpBarFill = document.getElementById('hp-bar-fill');
const hpText = document.getElementById('hp-text');
const staminaBarFill = document.getElementById('stamina-bar-fill');
const staminaText = document.getElementById('stamina-text');

const deathOverlay = document.getElementById('death-overlay');
const deathBanner = document.getElementById('death-banner');

const menuCanvas = document.getElementById('menu-bg');
const menuCtx = menuCanvas.getContext('2d');

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const minimapCanvas = document.getElementById('minimap-canvas');
const minimapCtx = minimapCanvas.getContext('2d');

let currentScreen = 'menu';
let hasStartedSession = false;
let lastTime = 0;

// Estado da fogueira (1 = normal, 0.35 = reduzida por personagem molhado, 0 = apagada)
const fireState = {
  intensity: 1,
  douseCooldown: 0,
  ignitePulse: 0
};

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

  for (let p = 0; p < 24; p++) {
    const px = rand() * 256;
    const py = rand() * 256;
    const pr = 1.4 + rand() * 2.2;
    tctx.fillStyle = rand() < 0.5 ? 'rgba(72, 44, 20, 0.35)' : 'rgba(176, 134, 86, 0.32)';
    tctx.beginPath();
    tctx.ellipse(px, py, pr * 1.3, pr * 0.85, rand() * Math.PI, 0, Math.PI * 2);
    tctx.fill();
  }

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
// UTILITÁRIOS DE COR (ESCURECER QUANDO MOLHADO)
// ==========================================
function lerp(a, b, t) {
  return a + (b - a) * Math.max(0, Math.min(1, t));
}

function darkenHex(hex, wetness) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16);
  const g = parseInt(clean.substring(2, 4), 16);
  const b = parseInt(clean.substring(4, 6), 16);
  // Escurece o tom original sem deixar azulado
  const factor = 1 - wetness * 0.34;
  const nr = Math.round(r * factor);
  const ng = Math.round(g * (factor * 0.98));
  const nb = Math.round(b * (factor * 0.95));
  return `rgb(${nr}, ${ng}, ${nb})`;
}

// ==========================================
// ESTADO DAS ENTIDADES, VIDA, STAMINA E IMERSÃO
// ==========================================
function dirFromVector(vx, vy, prevDir = 'right') {
  if (Math.hypot(vx, vy) < 0.05) return prevDir;
  if (Math.abs(vx) >= Math.abs(vy)) {
    return vx >= 0 ? 'right' : 'left';
  }
  return vy >= 0 ? 'down' : 'up';
}

const player = {
  x: 815,
  y: 645,
  radius: 18,
  walkSpeed: 195,
  sprintSpeed: 315,
  wetWalkMultiplier: 0.72,
  wetSprintMultiplier: 0.78,
  angle: 0,
  facingX: 1,
  facingY: 0,
  dir: 'right',
  mounted: false,
  walkCycle: 0,
  moving: false,
  sprinting: false,
  hp: 100,
  maxHp: 100,
  stamina: 100,
  maxStamina: 100,
  staminaExhausted: false,
  wasInWater: false,
  wetTimer: 0,
  maxWetTime: 5.5,
  dripAccumulator: 0,
  dead: false,
  deathPhase: 'none',
  deathTimer: 0
};

const horse = {
  x: 905,
  y: 660,
  radius: 24,
  walkSpeed: 235,
  sprintSpeed: 420,
  wetWalkMultiplier: 0.74,
  wetSprintMultiplier: 0.78,
  angle: Math.PI,
  facingX: -1,
  facingY: 0,
  dir: 'left',
  whistled: false,
  walkCycle: 0,
  moving: false,
  sprinting: false,
  stamina: 120,
  maxStamina: 120,
  staminaExhausted: false,
  wasInWater: false,
  wetTimer: 0,
  maxWetTime: 9.5,
  dripAccumulator: 0
};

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
const dripDrops = [];
const wetSandSpots = [];
let whistleRipple = null;

function isInPond(x, y) {
  const dx = (x - pond.x) / pond.rx;
  const dy = (y - pond.y) / pond.ry;
  return dx * dx + dy * dy <= 0.98;
}

function isNearCampfire(x, y, radius = 34) {
  return Math.hypot(x - campfire.x, y - (campfire.y + 4)) <= radius;
}

function isFacingCampfire() {
  const dx = campfire.x - player.x;
  const dy = (campfire.y + 4) - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 62) return false;

  if (player.dir === 'up') return dy < 6;
  if (player.dir === 'down') return dy > -6;
  if (player.dir === 'left') return dx < 6;
  if (player.dir === 'right') return dx > -6;
  return true;
}

function tryRelightCampfire() {
  if (player.dead || player.mounted) return;
  if (fireState.intensity >= 0.999) return;
  if (isNearCampfire(player.x, player.y, 58) && isFacingCampfire()) {
    fireState.intensity = 1;
    fireState.ignitePulse = 1;
    spawnDustOrSplash(campfire.x, campfire.y, -4, true);
  }
}

// ==========================================
// MENU E CONTROLES (ESC + BOTÃO CONTROLES)
// ==========================================
function syncMenuLabels() {
  playBtn.textContent = hasStartedSession ? 'Continuar' : 'Jogar';
}

function openMenuScreen() {
  if (player.dead) return;
  currentScreen = 'menu';
  syncMenuLabels();
  gameScreen.classList.add('hidden');
  menuScreen.classList.remove('hidden');
}

function resumeOrStartGame() {
  if (player.dead) return;
  hasStartedSession = true;
  currentScreen = 'game';
  controlsPanel.classList.add('hidden');
  menuScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');
  updateHudStatus();
  updateVitalsHud();
}

playBtn.addEventListener('click', resumeOrStartGame);

controlsBtn.addEventListener('click', () => {
  controlsPanel.classList.toggle('hidden');
});

closeControlsBtn.addEventListener('click', () => {
  controlsPanel.classList.add('hidden');
});

// ==========================================
// CONTROLES (TECLADO E TOUCH)
// ==========================================
const keys = {};
const joyInput = { x: 0, y: 0 };
let touchSprintHeld = false;

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;

  if (e.code === 'Escape') {
    if (player.dead) return;
    if (currentScreen === 'game') {
      openMenuScreen();
    } else if (currentScreen === 'menu' && hasStartedSession) {
      if (!controlsPanel.classList.contains('hidden')) {
        controlsPanel.classList.add('hidden');
      } else {
        resumeOrStartGame();
      }
    }
    return;
  }

  if (currentScreen !== 'game' || player.dead) return;

  if (e.code === 'Space' || key === 'e') {
    e.preventDefault();
    toggleMount();
  } else if (key === 'f') {
    whistleHorse();
  } else if (key === 'y') {
    tryRelightCampfire();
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

const btnSprint = document.getElementById('btn-sprint');
btnSprint.addEventListener('touchstart', (e) => {
  e.preventDefault();
  touchSprintHeld = true;
}, { passive: false });
btnSprint.addEventListener('touchend', () => {
  touchSprintHeld = false;
});
btnSprint.addEventListener('mousedown', () => {
  touchSprintHeld = true;
});
window.addEventListener('mouseup', () => {
  touchSprintHeld = false;
});

document.getElementById('btn-mount').addEventListener('click', toggleMount);
document.getElementById('btn-whistle').addEventListener('click', whistleHorse);

// ==========================================
// MECÂNICAS PRINCIPAIS (V0.2)
// ==========================================
function toggleMount() {
  if (player.dead) return;
  if (player.mounted) {
    player.mounted = false;
    const sideAngle = horse.angle - Math.PI / 2;
    player.x = horse.x + Math.cos(sideAngle) * 38;
    player.y = horse.y + Math.sin(sideAngle) * 38;
    resolveObstacles(player);
    resolveWorldBounds(player);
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
  if (player.dead) return;
  whistleRipple = { x: player.x, y: player.y + 8, r: 10, alpha: 1 };
  if (!player.mounted) {
    horse.whistled = true;
  }
}

function updateHudStatus() {
  if (player.mounted) {
    const wetTag = horse.wetTimer > 0 ? ' • Cavalo Molhado' : '';
    statusBadge.textContent = `🐎 Montado no Cavalo${wetTag}`;
    document.getElementById('btn-mount').textContent = 'Desmontar';
  } else {
    const wetTag = player.wetTimer > 0 ? ' • Roupa Molhada' : '';
    statusBadge.textContent = `🤠 A pé${wetTag}`;
    document.getElementById('btn-mount').textContent = 'Montar';
  }
}

function updateVitalsHud() {
  const hpPct = Math.max(0, Math.min(100, (player.hp / player.maxHp) * 100));
  hpBarFill.style.width = `${hpPct}%`;
  hpText.textContent = `${Math.ceil(player.hp)}`;

  if (player.mounted) {
    const hStamPct = Math.max(0, Math.min(100, (horse.stamina / horse.maxStamina) * 100));
    staminaBarFill.style.width = `${hStamPct}%`;
    staminaText.textContent = `${Math.round(hStamPct)}`;
  } else {
    const pStamPct = Math.max(0, Math.min(100, (player.stamina / player.maxStamina) * 100));
    staminaBarFill.style.width = `${pStamPct}%`;
    staminaText.textContent = `${Math.round(pStamPct)}`;
  }
}

function triggerPlayerDeath() {
  if (player.dead) return;
  player.dead = true;
  player.mounted = false;
  player.moving = false;
  player.sprinting = false;
  player.hp = 0;
  player.deathPhase = 'banner';
  player.deathTimer = 0;
  updateVitalsHud();
  updateHudStatus();

  deathOverlay.classList.remove('hidden');
  requestAnimationFrame(() => {
    deathOverlay.classList.add('visible');
    setTimeout(() => {
      deathBanner.classList.add('show');
    }, 180);
  });
}

function updateDeathSequence(dt) {
  player.deathTimer += dt;

  if (player.deathPhase === 'banner' && player.deathTimer >= 1.2) {
    player.deathPhase = 'blackout';
  } else if (player.deathPhase === 'blackout' && player.deathTimer >= 5.0) {
    player.x = playerCabin.doorX;
    player.y = playerCabin.doorY + 14;
    player.hp = player.maxHp;
    player.stamina = player.maxStamina;
    player.staminaExhausted = false;
    player.wetTimer = 0;
    player.wasInWater = false;
    player.dir = 'down';
    player.walkCycle = 0;

    horse.x = playerCabin.doorX + 68;
    horse.y = playerCabin.doorY + 22;
    horse.stamina = horse.maxStamina;
    horse.staminaExhausted = false;
    horse.whistled = false;
    horse.moving = false;
    horse.wetTimer = 0;
    horse.wasInWater = false;
    horse.dir = 'left';

    updateVitalsHud();
    updateHudStatus();

    deathBanner.classList.remove('show');
    deathOverlay.classList.remove('visible');
    player.deathPhase = 'fading';
  } else if (player.deathPhase === 'fading' && player.deathTimer >= 5.8) {
    deathOverlay.classList.add('hidden');
    player.dead = false;
    player.deathPhase = 'none';
    player.deathTimer = 0;
  }
}

// ==========================================
// FÍSICA E COLISÕES
// ==========================================
function resolveWorldBounds(entity) {
  const margin = 56;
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
      x: x + (Math.random() - 0.5) * 12,
      y: fy,
      r: heavy ? 4 : 2.5,
      maxR: heavy ? 24 : 16,
      alpha: 0.65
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

function spawnDripDrop(originX, originY, spreadX, groundOffsetY) {
  const dropSize = 2.6 + Math.random() * 2.8;
  dripDrops.push({
    x: originX + (Math.random() - 0.5) * spreadX,
    y: originY - 2 + Math.random() * 6,
    groundY: originY + groundOffsetY + (Math.random() - 0.5) * 4,
    vy: 75 + Math.random() * 35,
    size: dropSize
  });
}

// ==========================================
// UPDATE DO JOGO
// ==========================================
function updateGame(dt) {
  if (fireState.douseCooldown > 0) {
    fireState.douseCooldown = Math.max(0, fireState.douseCooldown - dt);
  }
  if (fireState.ignitePulse > 0) {
    fireState.ignitePulse = Math.max(0, fireState.ignitePulse - dt * 2.5);
  }

  if (player.dead) {
    updateDeathSequence(dt);
    updateParticlesAndSpots(dt);
    return;
  }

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

  const wantsSprint = Boolean(keys['shift'] || touchSprintHeld) && len > 0.05;

  if (player.mounted) {
    horse.moving = len > 0.05;
    player.moving = horse.moving;

    if (wantsSprint && !horse.staminaExhausted && horse.stamina > 0) {
      horse.sprinting = true;
      horse.stamina = Math.max(0, horse.stamina - 16 * dt);
      if (horse.stamina <= 0) {
        horse.staminaExhausted = true;
        horse.sprinting = false;
      }
    } else {
      horse.sprinting = false;
      const regenRate = horse.moving ? 8 : 18;
      horse.stamina = Math.min(horse.maxStamina, horse.stamina + regenRate * dt);
      if (horse.staminaExhausted && horse.stamina >= horse.maxStamina * 0.28) {
        horse.staminaExhausted = false;
      }
    }

    player.sprinting = horse.sprinting;

    const horseWet = horse.wetTimer > 0;
    const horseWetMult = horseWet
      ? (horse.sprinting ? horse.wetSprintMultiplier : horse.wetWalkMultiplier)
      : 1;
    const baseHorseSpeed = horse.sprinting ? horse.sprintSpeed : horse.walkSpeed;
    const currentHorseSpeed = baseHorseSpeed * horseWetMult;

    if (horse.moving) {
      horse.x += moveX * currentHorseSpeed * dt;
      horse.y += moveY * currentHorseSpeed * dt;
      horse.angle = Math.atan2(moveY, moveX);
      horse.facingX = moveX;
      horse.facingY = moveY;
      horse.dir = dirFromVector(moveX, moveY, horse.dir);
      horse.walkCycle += dt * (horse.sprinting ? 20 : 12) * horseWetMult;
      if (Math.random() < (horse.sprinting ? 0.6 : 0.35)) {
        spawnDustOrSplash(horse.x, horse.y, 12, horse.sprinting);
      }
    } else {
      horse.walkCycle = 0;
    }

    resolveObstacles(horse);
    resolveWorldBounds(horse);

    const horseInWater = isInPond(horse.x, horse.y + 11);
    if (horseInWater) {
      horse.wasInWater = true;
      horse.wetTimer = horse.maxWetTime;
    } else if (horse.wasInWater) {
      horse.wasInWater = false;
      horse.wetTimer = horse.maxWetTime;
    }

    if (horse.wetTimer > 0) {
      const dryRate = horse.sprinting ? 2.4 : 0.62;
      horse.wetTimer = Math.max(0, horse.wetTimer - dryRate * dt);
      horse.dripAccumulator += dt;
      const dripInterval = horse.sprinting ? 0.16 : 0.25;
      if (horse.dripAccumulator >= dripInterval) {
        horse.dripAccumulator = 0;
        spawnDripDrop(horse.x, horse.y, 24, 13);
      }
    }

    player.x = horse.x;
    player.y = horse.y;
    player.angle = horse.angle;
    player.facingX = horse.facingX;
    player.facingY = horse.facingY;
    player.dir = horse.dir;
    player.walkCycle = horse.walkCycle;
  } else {
    player.moving = len > 0.05;

    if (wantsSprint && !player.staminaExhausted && player.stamina > 0) {
      player.sprinting = true;
      player.stamina = Math.max(0, player.stamina - 28 * dt);
      if (player.stamina <= 0) {
        player.staminaExhausted = true;
        player.sprinting = false;
      }
    } else {
      player.sprinting = false;
      const regenRate = player.moving ? 11 : 24;
      player.stamina = Math.min(player.maxStamina, player.stamina + regenRate * dt);
      if (player.staminaExhausted && player.stamina >= player.maxStamina * 0.25) {
        player.staminaExhausted = false;
      }
    }

    const wetMult = player.wetTimer > 0
      ? (player.sprinting ? player.wetSprintMultiplier : player.wetWalkMultiplier)
      : 1;
    const baseSpeed = player.sprinting ? player.sprintSpeed : player.walkSpeed;
    const currentSpeed = baseSpeed * wetMult;

    if (player.moving) {
      player.x += moveX * currentSpeed * dt;
      player.y += moveY * currentSpeed * dt;
      player.angle = Math.atan2(moveY, moveX);
      player.facingX = moveX;
      player.facingY = moveY;
      player.dir = dirFromVector(moveX, moveY, player.dir);
      player.walkCycle += dt * (player.sprinting ? 17.5 : 11.5) * wetMult;
      if (Math.random() < 0.28) {
        spawnDustOrSplash(player.x, player.y, 14, player.sprinting);
      }
    } else {
      player.walkCycle = 0;
    }

    resolveObstacles(player);
    resolveWorldBounds(player);

    const inWaterNow = isInPond(player.x, player.y + 12);
    if (inWaterNow) {
      player.wasInWater = true;
      player.wetTimer = player.maxWetTime;
    } else if (player.wasInWater) {
      player.wasInWater = false;
      player.wetTimer = player.maxWetTime;
    }

    if (player.wetTimer > 0) {
      player.wetTimer = Math.max(0, player.wetTimer - dt);
      player.dripAccumulator += dt;
      if (player.dripAccumulator >= 0.26) {
        player.dripAccumulator = 0;
        spawnDripDrop(player.x, player.y, 14, 14);
      }
    }

    if (horse.whistled) {
      const dx = player.x - horse.x;
      const dy = player.y - horse.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 58) {
        horse.moving = true;
        const nx = dx / dist;
        const ny = dy / dist;
        const callSpeed = horse.walkSpeed * 1.25 * (horse.wetTimer > 0 ? horse.wetWalkMultiplier : 1);
        horse.x += nx * callSpeed * dt;
        horse.y += ny * callSpeed * dt;
        horse.angle = Math.atan2(dy, dx);
        horse.facingX = nx;
        horse.facingY = ny;
        horse.dir = dirFromVector(nx, ny, horse.dir);
        horse.walkCycle += dt * 15;
        if (Math.random() < 0.35) spawnDustOrSplash(horse.x, horse.y, 12, true);
        resolveObstacles(horse);
      } else {
        horse.whistled = false;
        horse.moving = false;
        horse.walkCycle = 0;
      }
    } else {
      horse.moving = false;
      horse.sprinting = false;
      horse.walkCycle = 0;
      horse.stamina = Math.min(horse.maxStamina, horse.stamina + 18 * dt);
      if (horse.staminaExhausted && horse.stamina >= horse.maxStamina * 0.28) {
        horse.staminaExhausted = false;
      }
    }

    if (horse.wetTimer > 0) {
      const dryRate = horse.moving ? 1.15 : 0.62;
      horse.wetTimer = Math.max(0, horse.wetTimer - dryRate * dt);
      horse.dripAccumulator += dt;
      if (horse.dripAccumulator >= 0.26) {
        horse.dripAccumulator = 0;
        spawnDripDrop(horse.x, horse.y, 24, 13);
      }
    }
  }

  // Interação da fogueira com cavalo ou personagem molhados pingando
  if (fireState.douseCooldown <= 0 && fireState.intensity > 0) {
    if (horse.wetTimer > 0 && isNearCampfire(horse.x, horse.y, 38)) {
      fireState.intensity = 0;
      fireState.douseCooldown = 0.6;
      for (let i = 0; i < 6; i++) {
        spawnDripDrop(campfire.x, campfire.y - 6, 18, 12);
      }
    } else if (!player.mounted && player.wetTimer > 0 && isNearCampfire(player.x, player.y, 36)) {
      if (fireState.intensity > 0.35) {
        fireState.intensity = 0.35;
        fireState.douseCooldown = 0.7;
        for (let i = 0; i < 4; i++) {
          spawnDripDrop(campfire.x, campfire.y - 4, 14, 10);
        }
      }
    }
  }

  const checkX = player.mounted ? horse.x : player.x;
  const checkY = player.mounted ? horse.y : player.y;
  if (fireState.intensity > 0 && isNearCampfire(checkX, checkY, 34)) {
    const burnDps = 24 * fireState.intensity;
    player.hp = Math.max(0, player.hp - burnDps * dt);
    if (player.hp <= 0) {
      triggerPlayerDeath();
    }
  }

  updateHudStatus();
  updateVitalsHud();
  updateParticlesAndSpots(dt);
}

function updateParticlesAndSpots(dt) {
  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.r += dt * 10;
    p.alpha -= dt * 1.1;
    if (p.alpha <= 0) dustParticles.splice(i, 1);
  }

  for (let i = waterRipples.length - 1; i >= 0; i--) {
    const rw = waterRipples[i];
    rw.r += dt * 24;
    rw.alpha -= dt * 1.3;
    if (rw.alpha <= 0 || rw.r >= rw.maxR) waterRipples.splice(i, 1);
  }

  for (let i = dripDrops.length - 1; i >= 0; i--) {
    const d = dripDrops[i];
    d.y += d.vy * dt;
    if (d.y >= d.groundY) {
      if (!isInPond(d.x, d.groundY)) {
        wetSandSpots.push({
          x: d.x,
          y: d.groundY,
          rx: d.size * 1.85,
          ry: d.size * 0.95,
          life: 6.5,
          maxLife: 6.5
        });
      }
      dripDrops.splice(i, 1);
    }
  }

  for (let i = wetSandSpots.length - 1; i >= 0; i--) {
    const spot = wetSandSpots[i];
    spot.life -= dt;
    if (spot.life <= 0) {
      wetSandSpots.splice(i, 1);
    }
  }

  if (whistleRipple) {
    whistleRipple.r += dt * 180;
    whistleRipple.alpha -= dt * 1.4;
    if (whistleRipple.alpha <= 0) whistleRipple = null;
  }
}

// ==========================================
// RENDERIZAÇÃO 2.5D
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

  const focusX = player.mounted ? horse.x : player.x;
  const focusY = player.mounted ? horse.y : player.y;

  const camX = Math.max(0, Math.min(WORLD.width - w, focusX - w / 2));
  const camY = Math.max(0, Math.min(WORLD.height - h, focusY - h / 2));

  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(-camX, -camY);

  // 1. Solo do deserto
  ctx.fillStyle = desertPattern || '#c28e52';
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  ctx.fillStyle = 'rgba(122, 76, 36, 0.16)';
  ctx.beginPath();
  ctx.ellipse(540, 560, 360, 230, 0.2, 0, Math.PI * 2);
  ctx.ellipse(1450, 835, 360, 250, -0.15, 0, Math.PI * 2);
  ctx.ellipse(1850, 950, 390, 250, 0.12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(238, 200, 144, 0.14)';
  ctx.beginPath();
  ctx.ellipse(980, 360, 270, 145, -0.1, 0, Math.PI * 2);
  ctx.ellipse(420, 960, 250, 155, 0.25, 0, Math.PI * 2);
  ctx.ellipse(1620, 1280, 290, 170, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // 2. Malha de ruas e trilhas do Velho Oeste
  drawWesternRoadNetwork();

  // 3. Detalhes variados do chão
  groundDetails.forEach((d, idx) => {
    if (d.type === 'pebble') {
      ctx.fillStyle = '#754a22';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 5, 3.2, d.rot, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'sanddot') {
      ctx.fillStyle = 'rgba(72, 44, 18, 0.34)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'tuft') {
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
    } else if (d.type === 'bone') {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = 'rgba(229, 214, 184, 0.52)';
      ctx.beginPath();
      ctx.roundRect(-5, -1.5, 10, 3, 1.5);
      ctx.arc(-5, -1.5, 2, 0, Math.PI * 2);
      ctx.arc(-5, 1.5, 2, 0, Math.PI * 2);
      ctx.arc(5, -1.5, 2, 0, Math.PI * 2);
      ctx.arc(5, 1.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (d.type === 'crack') {
      ctx.strokeStyle = 'rgba(76, 44, 18, 0.32)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(d.x - 7, d.y - 2);
      ctx.lineTo(d.x - 1, d.y + 1);
      ctx.lineTo(d.x + 6, d.y - 3);
      ctx.stroke();
    }
  });

  // 4. Manchas de areia molhada que vão secando
  wetSandSpots.forEach((spot) => {
    const ratio = spot.life / spot.maxLife;
    const alpha = Math.min(0.58, ratio * 0.62);
    ctx.fillStyle = `rgba(74, 46, 22, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(spot.x, spot.y, spot.rx * (0.85 + ratio * 0.15), spot.ry * (0.85 + ratio * 0.15), 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // 5. Lago com reflexos de céu/nuvens e reflexo invertido das entidades
  drawRealisticPondWithReflections(time);

  // 6. Poeira, ondulações na água e pingos caindo
  dustParticles.forEach((p) => {
    ctx.fillStyle = `rgba(222, 186, 134, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  });

  waterRipples.forEach((rw) => {
    ctx.strokeStyle = `rgba(235, 252, 255, ${rw.alpha})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(rw.x, rw.y, rw.r * 1.25, rw.r * 0.65, 0, 0, Math.PI * 2);
    ctx.stroke();
  });

  dripDrops.forEach((d) => {
    ctx.fillStyle = 'rgba(188, 240, 248, 0.85)';
    ctx.beginPath();
    ctx.ellipse(d.x, d.y, d.size * 0.62, d.size, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  if (whistleRipple) {
    ctx.strokeStyle = `rgba(255, 248, 220, ${whistleRipple.alpha})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(whistleRipple.x, whistleRipple.y, whistleRipple.r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 7. Entidades e construções ordenadas por profundidade (Y-sort 2.5D)
  const renderables = [];

  worldBuildings.forEach((b) => {
    renderables.push({
      sortY: b.y + b.h,
      draw: () => drawUniqueBuilding(b, time)
    });
  });

  westernProps.forEach((prop) => {
    renderables.push({
      sortY: prop.y + (prop.h ? prop.h / 2 : prop.r),
      draw: () => drawWesternProp(prop)
    });
  });

  renderables.push({
    sortY: campfire.y + 8,
    draw: () => drawCampfire(time)
  });

  obstacles.forEach((obs) => {
    if (obs.kind === 'rock') {
      renderables.push({
        sortY: obs.y + obs.r * 0.65,
        draw: () => drawDiverseRock(obs.x, obs.y, obs.r, obs.variant, obs.seed)
      });
    } else if (obs.kind === 'cactus') {
      renderables.push({
        sortY: obs.y + obs.r * 0.85,
        draw: () => drawDiverseCactus(obs.x, obs.y, obs.r, obs.variant, obs.seed, time)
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
        drawPlayer25D(player.x, player.y, player.dir, player.walkCycle, player.moving, false);
        if (!player.dead) {
          drawMountPrompt();
          drawFireRelightPrompt();
        }
      }
    });
  }

  renderables.sort((a, b) => a.sortY - b.sortY);
  renderables.forEach((item) => item.draw());

  // 8. Cercas de madeira rústicas e detalhadas nas bordas do mapa
  drawDetailedWorldFence();

  ctx.restore();

  // 9. Minimapa redondo detalhado
  drawMinimap();
}

// ==========================================
// MALHA DE RUAS DO VELHO OESTE
// ==========================================
function traceAllRoads(targetCtx, scaleX = 1, scaleY = 1) {
  targetCtx.beginPath();
  // Estrada principal Leste-Oeste
  targetCtx.moveTo(110 * scaleX, 725 * scaleY);
  targetCtx.bezierCurveTo(560 * scaleX, 680 * scaleY, 960 * scaleX, 610 * scaleY, 1420 * scaleX, 535 * scaleY);
  targetCtx.bezierCurveTo(1820 * scaleX, 475 * scaleY, 2120 * scaleX, 515 * scaleY, 2320 * scaleX, 470 * scaleY);

  // Ramal Norte para o Saloon e Loja Geral
  targetCtx.moveTo(1065 * scaleX, 595 * scaleY);
  targetCtx.quadraticCurveTo(1280 * scaleX, 465 * scaleY, 1730 * scaleX, 485 * scaleY);

  // Ramal Sul para o Celeiro, Ferraria e Rancho
  targetCtx.moveTo(640 * scaleX, 665 * scaleY);
  targetCtx.quadraticCurveTo(530 * scaleX, 980 * scaleY, 440 * scaleX, 1280 * scaleY);

  targetCtx.moveTo(510 * scaleX, 1185 * scaleY);
  targetCtx.quadraticCurveTo(1140 * scaleX, 1325 * scaleY, 1860 * scaleX, 1265 * scaleY);

  // Trilha até a margem do Oásis
  targetCtx.moveTo(1235 * scaleX, 570 * scaleY);
  targetCtx.quadraticCurveTo(1285 * scaleX, 690 * scaleY, 1320 * scaleX, 765 * scaleY);
}

function drawWesternRoadNetwork() {
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Borda de terra solta e cascalho
  ctx.strokeStyle = 'rgba(74, 43, 16, 0.45)';
  ctx.lineWidth = 82;
  traceAllRoads(ctx);
  ctx.stroke();

  // Faixa de terra compactada
  ctx.strokeStyle = '#96612d';
  ctx.lineWidth = 70;
  traceAllRoads(ctx);
  ctx.stroke();

  // Centro batido da estrada
  ctx.strokeStyle = '#b37a3e';
  ctx.lineWidth = 48;
  traceAllRoads(ctx);
  ctx.stroke();

  // Sulcos paralelos de carroças e cavalos
  ctx.save();
  ctx.translate(0, -10);
  ctx.strokeStyle = 'rgba(89, 53, 21, 0.34)';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([22, 14]);
  traceAllRoads(ctx);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(0, 10);
  ctx.strokeStyle = 'rgba(89, 53, 21, 0.34)';
  ctx.lineWidth = 4.5;
  ctx.setLineDash([18, 16]);
  traceAllRoads(ctx);
  ctx.stroke();
  ctx.restore();
}

// ==========================================
// ÁGUA REALISTA COM REFLEXOS (CÉU, NUVENS E ENTIDADES)
// ==========================================
function drawRealisticPondWithReflections(time) {
  // Margem de areia úmida
  ctx.fillStyle = 'rgba(74, 46, 22, 0.56)';
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y + 3, pond.rx + 22, pond.ry + 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Borda de pedra/terra da margem (inspirada na borda estruturada)
  ctx.fillStyle = '#5e4c3a';
  ctx.strokeStyle = '#2b1c12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx + 6, pond.ry + 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Corpo principal da água com gradiente rico de céu/profundidade
  const waterGrad = ctx.createLinearGradient(
    pond.x,
    pond.y - pond.ry,
    pond.x,
    pond.y + pond.ry
  );
  waterGrad.addColorStop(0, '#72c4e8');
  waterGrad.addColorStop(0.28, '#3ca4d8');
  waterGrad.addColorStop(0.68, '#1f7fb8');
  waterGrad.addColorStop(1, '#155c8a');

  ctx.fillStyle = waterGrad;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx - 1, pond.ry - 1, 0, 0, Math.PI * 2);
  ctx.clip();

  // 1. Reflexo suave de nuvens do céu deslizando sobre a água
  const cloudDrift = ((time * 0.012) % (pond.rx * 2.4)) - pond.rx * 1.2;
  ctx.fillStyle = 'rgba(240, 250, 255, 0.28)';
  ctx.beginPath();
  ctx.ellipse(pond.x - 45 + cloudDrift * 0.4, pond.y - 38, 62, 18, -0.06, 0, Math.PI * 2);
  ctx.ellipse(pond.x + 15 + cloudDrift * 0.4, pond.y - 44, 44, 14, 0.05, 0, Math.PI * 2);
  ctx.ellipse(pond.x + 55 - cloudDrift * 0.25, pond.y + 12, 54, 15, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // 2. Brilho claro de borda d'água (espuma/reflexo de margem)
  ctx.strokeStyle = 'rgba(225, 248, 255, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y + 1, pond.rx - 2, pond.ry - 2, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  // 3. Reflexos invertidos e ondulados de objetos próximos e entidades
  drawWaterEntityReflection(time);

  // 4. Micro-ondulação horizontal de superfície (bem sutil, sem ovais ou traços grossos)
  for (let i = 0; i < 6; i++) {
    const ry = pond.y - 68 + i * 26;
    const rx = pond.x + Math.sin(time * 0.0014 + i * 1.7) * 24;
    const width = 46 + (i % 3) * 18;
    ctx.fillStyle = 'rgba(220, 248, 255, 0.14)';
    ctx.beginPath();
    ctx.ellipse(rx, ry, width, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 5. Ondas suaves ao redor de quem está dentro da água
  const submergers = [
    { x: player.x, y: player.y + 12, rx: 18, ry: 6.5, active: !player.mounted && !player.dead },
    { x: horse.x, y: horse.y + 11, rx: 27, ry: 8.5, active: true }
  ];

  submergers.forEach((sub) => {
    if (sub.active && isInPond(sub.x, sub.y)) {
      for (let ring = 0; ring < 2; ring++) {
        const phase = ((time * 0.002 + ring * 0.5) % 1);
        const expand = phase * 11;
        const alpha = (1 - phase) * 0.42;
        ctx.strokeStyle = `rgba(235, 252, 255, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.ellipse(sub.x, sub.y, sub.rx * 0.72 + expand, sub.ry * 0.62 + expand * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  });

  ctx.restore();

  // Contorno externo nítido do lago
  ctx.strokeStyle = '#1f3640';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
  ctx.stroke();
}

function drawWaterEntityReflection(time) {
  const waveShift = Math.sin(time * 0.004) * 2.2;

  // Reflexo das pedras da margem norte do lago
  const shoreRocks = [
    { x: 1295, y: 748, r: 24 },
    { x: 1612, y: 775, r: 22 }
  ];
  shoreRocks.forEach((sr) => {
    ctx.save();
    ctx.translate(sr.x + waveShift, sr.y + sr.r * 1.45);
    ctx.scale(1, -0.75);
    ctx.fillStyle = 'rgba(22, 54, 74, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 0, sr.r * 0.92, sr.r * 0.68, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  });

  // Reflexo invertido do cavalo quando próximo ou dentro da água
  if (Math.hypot(horse.x - pond.x, horse.y - pond.y) < pond.rx + 45) {
    ctx.save();
    ctx.translate(horse.x + waveShift, horse.y + 24);
    ctx.scale(1, -0.78);
    ctx.fillStyle = 'rgba(20, 46, 66, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2);
    ctx.ellipse(15, -10, 9, 10, 0, 0, Math.PI * 2);
    if (player.mounted) {
      ctx.ellipse(-1, -15, 10, 12, 0, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();
  }

  // Reflexo invertido do jogador a pé quando próximo ou dentro da água
  if (!player.mounted && !player.dead && Math.hypot(player.x - pond.x, player.y - pond.y) < pond.rx + 45) {
    ctx.save();
    ctx.translate(player.x - waveShift, player.y + 22);
    ctx.scale(1, -0.78);
    ctx.fillStyle = 'rgba(20, 46, 66, 0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 14, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -13, 14, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ==========================================
// CONSTRUÇÕES ÚNICAS DO VELHO OESTE
// ==========================================
function drawUniqueBuilding(b, time) {
  if (b.kind === 'cabin') {
    drawPlayerBrownCabin(b, time);
  } else if (b.kind === 'saloon') {
    drawWesternSaloon(b);
  } else if (b.kind === 'store') {
    drawGeneralStore(b);
  } else if (b.kind === 'barn') {
    drawWoodenBarn(b);
  } else if (b.kind === 'blacksmith') {
    drawBlacksmithShop(b, time);
  } else if (b.kind === 'ranch') {
    drawRanchHouse(b);
  }
}

// 1. Casinha marrom original do jogador (mantida idêntica)
function drawPlayerBrownCabin(cab, time) {
  const { x, y, w, h } = cab;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 18, w, h - 4, 10);
  ctx.fill();

  const porchY = y + h - 8;
  ctx.fillStyle = '#5c3118';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x + 12, porchY, w - 24, 16, 4);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#3d1f0e';
  ctx.lineWidth = 1.4;
  for (let px = x + 22; px < x + w - 18; px += 12) {
    ctx.beginPath();
    ctx.moveTo(px, porchY + 1);
    ctx.lineTo(px, porchY + 15);
    ctx.stroke();
  }

  const wallY = y + 44;
  const wallH = h - 46;
  const wallGrad = ctx.createLinearGradient(x, wallY, x, wallY + wallH);
  wallGrad.addColorStop(0, cab.wallTop);
  wallGrad.addColorStop(1, cab.wallBot);
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, wallY, w - 20, wallH, 5);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(43, 22, 12, 0.42)';
  ctx.lineWidth = 1.5;
  for (let wx = x + 22; wx < x + w - 16; wx += 14) {
    ctx.beginPath();
    ctx.moveTo(wx, wallY + 2);
    ctx.lineTo(wx, wallY + wallH - 2);
    ctx.stroke();
  }

  const doorW = 28;
  const doorH = 36;
  const doorX = x + w / 2 - doorW / 2;
  const doorY = wallY + wallH - doorH;

  ctx.fillStyle = cab.trim;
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

  const winPositions = [x + 24, x + w - 46];
  winPositions.forEach((winX) => {
    const winY = wallY + 9;
    const winW = 22;
    const winH = 18;

    ctx.fillStyle = cab.trim;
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

    ctx.strokeStyle = cab.trim;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(winX + winW / 2, winY);
    ctx.lineTo(winX + winW / 2, winY + winH);
    ctx.moveTo(winX, winY + winH / 2);
    ctx.lineTo(winX + winW, winY + winH / 2);
    ctx.stroke();
  });

  const roofGrad = ctx.createLinearGradient(x, y, x, y + 52);
  roofGrad.addColorStop(0, cab.roofTop);
  roofGrad.addColorStop(1, cab.roofBot);
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 50, 7);
  ctx.fill();
  ctx.stroke();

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

  ctx.fillStyle = '#5e5046';
  ctx.beginPath();
  ctx.roundRect(chimX - chimW / 2 - 2, chimY - 2, chimW + 4, 6, 2);
  ctx.fill();
  ctx.stroke();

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

// 2. Saloon de Dois Andares com Fachada Alta e Portas Batentes
function drawWesternSaloon(b) {
  const { x, y, w, h } = b;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.32)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 18, w, h, 10);
  ctx.fill();

  // Deck de madeira frontal
  ctx.fillStyle = '#63371c';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + h - 10, w - 16, 20, 4);
  ctx.fill();
  ctx.stroke();

  // Corpo principal (2 andares)
  const wallGrad = ctx.createLinearGradient(x, y + 24, x, y + h);
  wallGrad.addColorStop(0, '#c28d54');
  wallGrad.addColorStop(1, '#8c5a2b');
  ctx.fillStyle = wallGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 24, w - 20, h - 26, 6);
  ctx.fill();
  ctx.stroke();

  // Fachada falsa escalonada típica de Saloon
  ctx.fillStyle = '#733819';
  ctx.beginPath();
  ctx.moveTo(x + 6, y + 36);
  ctx.lineTo(x + 6, y + 14);
  ctx.lineTo(x + 48, y + 14);
  ctx.lineTo(x + 62, y);
  ctx.lineTo(x + w - 62, y);
  ctx.lineTo(x + w - 48, y + 14);
  ctx.lineTo(x + w - 6, y + 14);
  ctx.lineTo(x + w - 6, y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Letreiro SALOON
  ctx.fillStyle = '#36190a';
  ctx.beginPath();
  ctx.roundRect(x + 54, y + 10, w - 108, 22, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffd17a';
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALOON', x + w / 2, y + 25);

  // Sacada do segundo andar
  ctx.fillStyle = '#542c14';
  ctx.beginPath();
  ctx.roundRect(x + 14, y + 76, w - 28, 10, 3);
  ctx.fill();
  ctx.stroke();

  // Janelas superiores e inferiores
  [x + 30, x + w - 58].forEach((wx) => {
    ctx.fillStyle = '#f5d487';
    ctx.fillRect(wx, y + 44, 28, 24);
    ctx.strokeRect(wx, y + 44, 28, 24);

    ctx.fillStyle = '#f2c96d';
    ctx.fillRect(wx, y + 98, 28, 24);
    ctx.strokeRect(wx, y + 98, 28, 24);
  });

  // Portas batentes duplas
  const dx = x + w / 2 - 18;
  const dy = y + h - 42;
  ctx.fillStyle = '#2b1307';
  ctx.fillRect(dx, dy, 36, 40);
  ctx.fillStyle = '#9e4c21';
  ctx.fillRect(dx + 2, dy + 8, 15, 24);
  ctx.strokeRect(dx + 2, dy + 8, 15, 24);
  ctx.fillRect(dx + 19, dy + 8, 15, 24);
  ctx.strokeRect(dx + 19, dy + 8, 15, 24);
}

// 3. Loja Geral (General Store) com Toldo Listrado
function drawGeneralStore(b) {
  const { x, y, w, h } = b;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 16, w, h, 8);
  ctx.fill();

  // Parede de tábuas claras
  ctx.fillStyle = '#cbb082';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 8, y + 32, w - 16, h - 34, 5);
  ctx.fill();
  ctx.stroke();

  // Frontão reto com placa
  ctx.fillStyle = '#4f6d5a';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 6, w - 8, 34, 5);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fff0cf';
  ctx.font = 'bold 12px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GENERAL STORE', x + w / 2, y + 27);

  // Toldo listrado sobre a vitrine
  const awningY = y + 54;
  const stripes = 8;
  const sw = (w - 20) / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#b83b2b' : '#f2e6cf';
    ctx.fillRect(x + 10 + i * sw, awningY, sw + 0.5, 16);
  }
  ctx.strokeRect(x + 10, awningY, w - 20, 16);

  // Porta central e vitrines grandes
  ctx.fillStyle = '#6b3b1e';
  ctx.fillRect(x + w / 2 - 14, y + h - 38, 28, 36);
  ctx.strokeRect(x + w / 2 - 14, y + h - 38, 28, 36);

  ctx.fillStyle = '#e8d7a8';
  ctx.fillRect(x + 22, y + 82, 38, 26);
  ctx.strokeRect(x + 22, y + 82, 38, 26);
  ctx.fillRect(x + w - 60, y + 82, 38, 26);
  ctx.strokeRect(x + w - 60, y + 82, 38, 26);
}

// 4. Celeiro / Estábulo Vermelho com Telhado de Celeiro e Portão Duplo
function drawWoodenBarn(b) {
  const { x, y, w, h } = b;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 18, w, h, 10);
  ctx.fill();

  // Parede vermelha rústica
  ctx.fillStyle = '#9c3626';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 48, w - 24, h - 50, 5);
  ctx.fill();
  ctx.stroke();

  // Telhado gambrel (formato clássico de celeiro)
  ctx.fillStyle = '#4a3c35';
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 54);
  ctx.lineTo(x + 28, y + 20);
  ctx.lineTo(x + w / 2, y + 4);
  ctx.lineTo(x + w - 28, y + 20);
  ctx.lineTo(x + w - 4, y + 54);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Portão grande de celeiro com X branco/creme
  const gx = x + w / 2 - 30;
  const gy = y + h - 48;
  ctx.fillStyle = '#7a2619';
  ctx.fillRect(gx, gy, 60, 46);
  ctx.strokeRect(gx, gy, 60, 46);

  ctx.strokeStyle = '#e8d8be';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(gx + 3, gy + 3);
  ctx.lineTo(gx + 28, gy + 43);
  ctx.moveTo(gx + 28, gy + 3);
  ctx.lineTo(gx + 3, gy + 43);
  ctx.moveTo(gx + 32, gy + 3);
  ctx.lineTo(gx + 57, gy + 43);
  ctx.moveTo(gx + 57, gy + 3);
  ctx.lineTo(gx + 32, gy + 43);
  ctx.stroke();

  // Janela do sótão de feno
  ctx.fillStyle = '#2b160c';
  ctx.fillRect(x + w / 2 - 12, y + 24, 24, 18);
  ctx.strokeStyle = '#e8d8be';
  ctx.lineWidth = 2;
  ctx.strokeRect(x + w / 2 - 12, y + 24, 24, 18);
}

// 5. Ferraria (Blacksmith) com Alpendre Aberto e Forja
function drawBlacksmithShop(b, time) {
  const { x, y, w, h } = b;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 16, w, h, 8);
  ctx.fill();

  // Oficina fechada à esquerda
  ctx.fillStyle = '#6e6259';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 38, w * 0.56, h - 40, 5);
  ctx.fill();
  ctx.stroke();

  // Cobertura aberta da forja à direita
  ctx.fillStyle = '#3b2416';
  ctx.fillRect(x + w * 0.62, y + 42, 7, h - 44);
  ctx.fillRect(x + w - 18, y + 42, 7, h - 44);

  // Telhado inclinado único
  ctx.fillStyle = '#47362b';
  ctx.beginPath();
  ctx.roundRect(x + 2, y + 12, w - 4, 34, 6);
  ctx.fill();
  ctx.stroke();

  // Fornalha acesa sob o alpendre
  const fx = x + w * 0.78;
  const fy = y + h - 26;
  ctx.fillStyle = '#4d4642';
  ctx.beginPath();
  ctx.roundRect(fx - 18, fy - 14, 36, 28, 4);
  ctx.fill();
  ctx.stroke();

  const glow = 0.75 + Math.sin(time * 0.01) * 0.2;
  ctx.fillStyle = `rgba(255, 115, 24, ${glow})`;
  ctx.beginPath();
  ctx.arc(fx, fy + 2, 8, 0, Math.PI * 2);
  ctx.fill();

  // Porta da oficina
  ctx.fillStyle = '#4a2915';
  ctx.fillRect(x + 34, y + h - 38, 26, 36);
  ctx.strokeRect(x + 34, y + h - 38, 26, 36);
}

// 6. Casa de Rancho em L com Varanda Ampla
function drawRanchHouse(b) {
  const { x, y, w, h } = b;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.3)';
  ctx.beginPath();
  ctx.roundRect(x + 10, y + 16, w, h, 8);
  ctx.fill();

  // Parede de adobe claro
  ctx.fillStyle = '#d4b487';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 42, w - 24, h - 44, 6);
  ctx.fill();
  ctx.stroke();

  // Telhado de telhas terracota
  ctx.fillStyle = '#a84d2a';
  ctx.beginPath();
  ctx.roundRect(x + 4, y + 8, w - 8, 42, 8);
  ctx.fill();
  ctx.stroke();

  // Varanda com colunas
  ctx.fillStyle = '#5c3319';
  ctx.fillRect(x + 16, y + h - 8, w - 32, 12);
  ctx.strokeRect(x + 16, y + h - 8, w - 32, 12);

  // Porta e 3 janelas
  ctx.fillStyle = '#69391c';
  ctx.fillRect(x + 46, y + h - 38, 26, 36);
  ctx.strokeRect(x + 46, y + h - 38, 26, 36);

  [x + 92, x + 132].forEach((wx) => {
    ctx.fillStyle = '#f2d388';
    ctx.fillRect(wx, y + 56, 24, 20);
    ctx.strokeRect(wx, y + 56, 24, 20);
  });
}

// ==========================================
// ESTRUTURAS AUXILIARES DO VELHO OESTE
// ==========================================
function drawWesternProp(p) {
  ctx.save();
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.6;

  if (p.kind === 'watertower') {
    // Pernas de sustentação
    ctx.strokeStyle = '#4f2c14';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(p.x - 16, p.y - 16);
    ctx.lineTo(p.x - 24, p.y + 24);
    ctx.moveTo(p.x + 16, p.y - 16);
    ctx.lineTo(p.x + 24, p.y + 24);
    ctx.moveTo(p.x - 18, p.y + 6);
    ctx.lineTo(p.x + 18, p.y + 6);
    ctx.stroke();

    // Tanque cilíndrico de madeira
    ctx.fillStyle = '#8c552b';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(p.x - 22, p.y - 54, 44, 38, 6);
    ctx.fill();
    ctx.stroke();

    // Telhado cônico
    ctx.fillStyle = '#5c3419';
    ctx.beginPath();
    ctx.moveTo(p.x - 26, p.y - 52);
    ctx.lineTo(p.x, p.y - 72);
    ctx.lineTo(p.x + 26, p.y - 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'well') {
    // Poço de pedra com telhadinho
    ctx.fillStyle = '#7d7369';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, 22, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#265c75';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 2, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#5c3118';
    ctx.fillRect(p.x - 18, p.y - 24, 4, 26);
    ctx.fillRect(p.x + 14, p.y - 24, 4, 26);

    ctx.fillStyle = '#854621';
    ctx.beginPath();
    ctx.moveTo(p.x - 24, p.y - 22);
    ctx.lineTo(p.x, p.y - 38);
    ctx.lineTo(p.x + 24, p.y - 22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'trough') {
    ctx.fillStyle = '#6b3b1c';
    ctx.beginPath();
    ctx.roundRect(p.x - p.w / 2, p.y - p.h / 2, p.w, p.h, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#3c9ec9';
    ctx.fillRect(p.x - p.w / 2 + 4, p.y - p.h / 2 + 4, p.w - 8, p.h - 8);
  } else if (p.kind === 'wagon') {
    ctx.fillStyle = '#7d4622';
    ctx.beginPath();
    ctx.roundRect(p.x - 28, p.y - 14, 56, 22, 4);
    ctx.fill();
    ctx.stroke();
    drawOutlinedCircle(p.x - 16, p.y + 10, 9, '#593016', '#2b160c', 2.4);
    drawOutlinedCircle(p.x + 16, p.y + 10, 9, '#593016', '#2b160c', 2.4);
  } else if (p.kind === 'signpost') {
    ctx.fillStyle = '#593016';
    ctx.fillRect(p.x - 3, p.y - 24, 6, 32);
    ctx.strokeRect(p.x - 3, p.y - 24, 6, 32);
    ctx.fillStyle = '#9c6230';
    ctx.beginPath();
    ctx.roundRect(p.x - 24, p.y - 26, 48, 14, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fff0d0';
    ctx.font = 'bold 9px Trebuchet MS, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.label, p.x, p.y - 16);
  } else if (p.kind === 'hay') {
    ctx.fillStyle = '#d9a738';
    ctx.beginPath();
    ctx.roundRect(p.x - 16, p.y - 12, 32, 22, 5);
    ctx.fill();
    ctx.stroke();
  } else if (p.kind === 'barrels') {
    drawOutlinedCircle(p.x - 8, p.y, 10, '#854c24', '#2b160c', 2.4);
    drawOutlinedCircle(p.x + 9, p.y + 3, 9, '#73401c', '#2b160c', 2.4);
  } else if (p.kind === 'anvil') {
    ctx.fillStyle = '#5e361b';
    ctx.fillRect(p.x - 8, p.y - 2, 16, 12);
    ctx.fillStyle = '#3b3f42';
    ctx.beginPath();
    ctx.roundRect(p.x - 13, p.y - 10, 26, 9, 3);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
}

// ==========================================
// FOGUEIRA, PEDRAS E CACTOS
// ==========================================
function drawCampfire(time) {
  const { x, y } = campfire;
  const k = fireState.intensity;
  const burst = 1 + fireState.ignitePulse * 0.25;
  const t = time * 0.012;
  const sway = Math.sin(t) * 2.8 * Math.max(0.3, k);
  const pulse = Math.cos(t * 1.4) * 2.2 * k;

  if (k > 0) {
    const warmth = ctx.createRadialGradient(x, y + 4, 4, x, y + 4, 62 * k * burst);
    warmth.addColorStop(0, `rgba(255, 145, 36, ${0.42 * k})`);
    warmth.addColorStop(0.55, `rgba(255, 94, 20, ${0.16 * k})`);
    warmth.addColorStop(1, 'rgba(255, 94, 20, 0)');
    ctx.fillStyle = warmth;
    ctx.beginPath();
    ctx.arc(x, y + 4, 62 * k * burst, 0, Math.PI * 2);
    ctx.fill();
  }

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

    ctx.strokeStyle = k > 0 ? '#6b3517' : '#4a2916';
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(lg.x1, lg.y1);
    ctx.lineTo(lg.x2, lg.y2);
    ctx.stroke();
  });

  if (k > 0) {
    ctx.fillStyle = `rgba(168, 40, 16, ${0.4 + 0.6 * k})`;
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 12, 5.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = `rgba(255, 109, 26, ${0.35 + 0.65 * k})`;
    ctx.beginPath();
    ctx.ellipse(x + 2, y + 5, 6 * k + 2, 2.6, 0.2, 0, Math.PI * 2);
    ctx.ellipse(x - 4, y + 7, 4 * k + 1.5, 2, -0.2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = 'rgba(65, 58, 52, 0.72)';
    ctx.beginPath();
    ctx.ellipse(x, y + 6, 11, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const px = x + Math.cos(a) * 18;
    const py = y + 6 + Math.sin(a) * 11;
    drawOutlinedCircle(px, py, 4.3, '#82776c', '#2b160c', 2);
  }

  if (k > 0) {
    const hScale = k * burst;

    ctx.fillStyle = '#e83e14';
    ctx.beginPath();
    ctx.moveTo(x - 12 * Math.max(0.55, k), y + 4);
    ctx.quadraticCurveTo(x - 14 * Math.max(0.55, k), y - (10 + pulse) * hScale, x - 4 + sway * 0.5, y - (22 + pulse) * hScale);
    ctx.quadraticCurveTo(x, y - 13 * hScale, x + 2 + sway * 0.7, y - (26 + pulse) * hScale);
    ctx.quadraticCurveTo(x + 13 * Math.max(0.55, k), y - (11 + pulse) * hScale, x + 12 * Math.max(0.55, k), y + 4);
    ctx.quadraticCurveTo(x, y + 8, x - 12 * Math.max(0.55, k), y + 4);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ff8c1a';
    ctx.beginPath();
    ctx.moveTo(x - 8.5 * Math.max(0.55, k), y + 3);
    ctx.quadraticCurveTo(x - 9 * Math.max(0.55, k), y - (8 + pulse * 0.6) * hScale, x + sway * 0.6, y - (19 + pulse * 0.7) * hScale);
    ctx.quadraticCurveTo(x + 9 * Math.max(0.55, k), y - (8 + pulse * 0.6) * hScale, x + 8.5 * Math.max(0.55, k), y + 3);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.moveTo(x - 5 * Math.max(0.55, k), y + 2);
    ctx.quadraticCurveTo(x - 4 * Math.max(0.55, k), y - 5 * hScale, x + sway * 0.35, y - (11 + pulse * 0.4) * hScale);
    ctx.quadraticCurveTo(x + 4 * Math.max(0.55, k), y - 5 * hScale, x + 5 * Math.max(0.55, k), y + 2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff9d6';
    ctx.beginPath();
    ctx.ellipse(x + sway * 0.2, y - 1, 2.8 * Math.max(0.5, k), 4.2 * hScale, 0, 0, Math.PI * 2);
    ctx.fill();

    fireSparks.forEach((sp) => {
      const progress = ((time * 0.0011 + sp.offset) % 1);
      const fx = x + sp.drift * progress + Math.sin(time * 0.009 + sp.offset * 3) * 3.5;
      const fy = y - 8 - progress * 34 * hScale;
      const alpha = (1 - progress) * 0.9 * k;
      const radius = Math.max(0.8, 2.3 * (1 - progress * 0.6));
      ctx.fillStyle = progress < 0.4 ? `rgba(255, 226, 112, ${alpha})` : `rgba(255, 118, 28, ${alpha})`;
      ctx.beginPath();
      ctx.arc(fx, fy, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    for (let s = 0; s < 3; s++) {
      const p = ((time * 0.0005 + s * 0.34) % 1);
      const sx = x + Math.sin(time * 0.003 + s * 2) * 5;
      const sy = y - 2 - p * 22;
      ctx.fillStyle = `rgba(180, 175, 170, ${(1 - p) * 0.22})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 3.5 + p * 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawDiverseRock(x, y, r, variant = 'jagged', seed = 1) {
  const j = Math.sin(seed) * 0.12;
  let pts;

  if (variant === 'flat') {
    pts = [
      [x - r * 1.15, y + r * 0.35],
      [x - r * 0.95, y - r * 0.28],
      [x - r * 0.25, y - r * 0.45],
      [x + r * 0.65, y - r * 0.38],
      [x + r * 1.18, y + r * 0.22],
      [x + r * 0.72, y + r * 0.62],
      [x - r * 0.45, y + r * 0.65]
    ];
  } else if (variant === 'spire') {
    pts = [
      [x - r * 0.85, y + r * 0.58],
      [x - r * 0.52, y - r * 0.35],
      [x + r * 0.06, y - r * 1.12],
      [x + r * 0.58, y - r * 0.25],
      [x + r * 0.92, y + r * 0.48],
      [x + r * 0.22, y + r * 0.76],
      [x - r * 0.55, y + r * 0.72]
    ];
  } else if (variant === 'twin') {
    drawSingleRockShape(x - r * 0.38, y + r * 0.12, r * 0.72, '#7d7268', '#9e9286', '#5e554d');
    drawSingleRockShape(x + r * 0.42, y + r * 0.04, r * 0.58, '#8b7f74', '#aba095', '#695f56');
    return;
  } else {
    pts = [
      [x - r * (0.95 + j), y + r * 0.32],
      [x - r * 0.72, y - r * 0.55],
      [x - r * 0.08, y - r * (0.92 - j)],
      [x + r * 0.68, y - r * 0.62],
      [x + r * (1.02 - j), y + r * 0.14],
      [x + r * 0.58, y + r * 0.72],
      [x - r * 0.25, y + r * 0.78]
    ];
  }

  drawPolygonRock(x, y, r, pts, '#8b7f74', '#aba095', '#695f56');
}

function drawSingleRockShape(cx, cy, sr, baseCol, lightCol, darkCol) {
  const pts = [
    [cx - sr * 0.9, cy + sr * 0.4],
    [cx - sr * 0.65, cy - sr * 0.55],
    [cx + sr * 0.1, cy - sr * 0.85],
    [cx + sr * 0.85, cy - sr * 0.35],
    [cx + sr * 0.95, cy + sr * 0.45],
    [cx, cy + sr * 0.72]
  ];
  drawPolygonRock(cx, cy, sr, pts, baseCol, lightCol, darkCol);
}

function drawPolygonRock(x, y, r, pts, baseCol, lightCol, darkCol) {
  ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
  ctx.beginPath();
  pts.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px + 5, py + 6);
    else ctx.lineTo(px + 5, py + 6);
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = baseCol;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  pts.forEach(([px, py], idx) => {
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = lightCol;
  ctx.beginPath();
  ctx.moveTo(pts[1][0], pts[1][1]);
  ctx.lineTo(pts[2][0], pts[2][1]);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = darkCol;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(pts[3][0], pts[3][1]);
  ctx.lineTo(pts[4][0], pts[4][1]);
  ctx.lineTo(pts[5][0], pts[5][1]);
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
}

function drawDiverseCactus(x, y, r, variant = 'saguaro', seed = 1, time = 0) {
  const groundY = y + r * 0.55;
  const breeze = Math.sin(time * 0.0015 + seed) * 0.7;

  ctx.fillStyle = 'rgba(38, 18, 9, 0.34)';
  ctx.beginPath();
  ctx.ellipse(x + 2, groundY + 1, r * 1.1, r * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(112, 74, 38, 0.42)';
  ctx.beginPath();
  ctx.ellipse(x, groundY, r * 0.78, r * 0.28, 0, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'barrel') {
    const topY = groundY - r * 0.92;
    const grad = ctx.createLinearGradient(x - r * 0.75, topY, x + r * 0.75, groundY);
    grad.addColorStop(0, '#6fa358');
    grad.addColorStop(1, '#3d632e');

    ctx.fillStyle = grad;
    ctx.strokeStyle = '#24381e';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(x, (topY + groundY) / 2, r * 0.78, r * 0.54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = 'rgba(28, 48, 22, 0.42)';
    ctx.lineWidth = 1.4;
    [-0.4, -0.14, 0.14, 0.4].forEach((m) => {
      ctx.beginPath();
      ctx.moveTo(x + r * m * 1.5, topY + 3);
      ctx.quadraticCurveTo(x + r * m * 1.8, (topY + groundY) / 2, x + r * m * 1.5, groundY - 2);
      ctx.stroke();
    });

    drawOutlinedCircle(x + 2, topY + 2, 3.2, '#f5c242', '#24381e', 1.3);
    return;
  }

  const trunkTopY = groundY - r * (variant === 'branched' ? 1.28 : 1.56);
  const armShift = (seed % 2 === 0 ? 1 : -1) * 1.5;

  ctx.strokeStyle = '#24381e';
  ctx.lineWidth = 9.5;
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
  ctx.lineWidth = 5.4;
  ctx.stroke();

  const trunkGrad = ctx.createLinearGradient(x - r * 0.6, trunkTopY, x + r * 0.6, groundY);
  trunkGrad.addColorStop(0, '#679e54');
  trunkGrad.addColorStop(0.65, '#4b7a3c');
  trunkGrad.addColorStop(1, '#375c2c');

  ctx.fillStyle = trunkGrad;
  ctx.strokeStyle = '#24381e';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(x - r * 0.56 + breeze * 0.3, trunkTopY, r * 1.12, groundY - trunkTopY + 1, [r * 0.55, r * 0.55, 3, 3]);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = 'rgba(28, 48, 22, 0.45)';
  ctx.lineWidth = 1.5;
  [-0.28, 0, 0.28].forEach((offset) => {
    ctx.beginPath();
    ctx.moveTo(x + r * offset + breeze * 0.3, trunkTopY + 5);
    ctx.lineTo(x + r * offset, groundY - 2);
    ctx.stroke();
  });

  if (variant === 'saguaro') {
    drawOutlinedCircle(x + breeze * 0.3, trunkTopY - 1, 3.8, '#e85d75', '#24381e', 1.4);
  }
}

// ==========================================
// CAVALO 2.5D (ESCURECE PELAGEM MARROM QUANDO MOLHADO, SEM FICAR AZUL)
// ==========================================
function drawHorse25D(time) {
  const dir = horse.dir;
  const bob = horse.moving ? Math.abs(Math.sin(horse.walkCycle)) * 3.8 : Math.sin(time * 0.003) * 0.9;
  const legSwing = horse.moving ? Math.sin(horse.walkCycle) * 7.8 : 0;
  const inWater = isInPond(horse.x, horse.y + 11);
  const sink = inWater ? 6 : 0;

  // Fator gradual de umidade (1 = encharcado, 0 = seco)
  const wetRatio = Math.max(0, Math.min(1, horse.wetTimer / horse.maxWetTime));
  const cTop = darkenHex('#ad5b2e', wetRatio);
  const cMid = darkenHex('#8c4520', wetRatio);
  const cBot = darkenHex('#693014', wetRatio);
  const cHead = darkenHex('#9e5128', wetRatio);
  const cLeg = darkenHex('#964b24', wetRatio);

  ctx.save();
  ctx.translate(horse.x, horse.y + sink);

  if (inWater) {
    ctx.beginPath();
    ctx.rect(-50, -60, 100, 74 - sink);
    ctx.clip();
  }

  ctx.fillStyle = 'rgba(38, 18, 9, 0.32)';
  ctx.beginPath();
  ctx.ellipse(0, 14, dir === 'left' || dir === 'right' ? 29 : 19, 10.5, 0, 0, Math.PI * 2);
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

    ctx.strokeStyle = cBot;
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

    ctx.strokeStyle = darkenHex('#4a210d', wetRatio);
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-22, -5 - bob);
    ctx.quadraticCurveTo(-33, -3 - bob, -31, 8 + Math.sin(horse.walkCycle) * 3.8);
    ctx.stroke();

    const bodyGrad = ctx.createLinearGradient(0, -15 - bob, 0, 8 - bob);
    bodyGrad.addColorStop(0, cTop);
    bodyGrad.addColorStop(0.65, cMid);
    bodyGrad.addColorStop(1, cBot);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-23, -14 - bob, 46, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = `rgba(242, 168, 107, ${0.24 * (1 - wetRatio * 0.6)})`;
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

    ctx.strokeStyle = cLeg;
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

    ctx.fillStyle = darkenHex('#4e7a85', wetRatio * 0.6);
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(-10, -13 - bob, 19, 11, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkenHex('#e39442', wetRatio * 0.6);
    ctx.beginPath();
    ctx.roundRect(-8, -17 - bob, 15, 10, 4);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cMid;
    ctx.beginPath();
    ctx.roundRect(11, -27 - bob, 15, 22, 7.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cHead;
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

    ctx.fillStyle = cBot;
    ctx.beginPath();
    ctx.ellipse(17, -31 - bob, 3.3, 5.8, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = darkenHex('#3b1a0a', wetRatio * 0.5);
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(14, -27 - bob);
    ctx.quadraticCurveTo(9, -19 - bob, 8, -9 - bob);
    ctx.stroke();

    if (player.mounted) {
      drawMountedRiderInHorseSpace(-1, -13 - bob, horse.walkCycle * 0.5, horse.moving);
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
    bodyGrad.addColorStop(0, cBot);
    bodyGrad.addColorStop(0.5, cHead);
    bodyGrad.addColorStop(1, cBot);
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-15, -13 - bob, 30, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkenHex('#e39442', wetRatio * 0.6);
    ctx.beginPath();
    ctx.roundRect(-11.5, -15 - bob, 23, 10.5, 4);
    ctx.fill();
    ctx.stroke();

    if (player.mounted) {
      drawPlayer25D(0, -13 - bob, 'down', horse.walkCycle * 0.5, horse.moving, true);
    }

    ctx.fillStyle = cMid;
    ctx.beginPath();
    ctx.roundRect(-7.5, -5 - bob, 15, 16, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cTop;
    ctx.beginPath();
    ctx.roundRect(-5.5, 3 - bob, 11, 8, 4.5);
    ctx.fill();

    ctx.fillStyle = cBot;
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
    ctx.strokeStyle = darkenHex('#3b1a0a', wetRatio * 0.5);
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

    ctx.fillStyle = cMid;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-15, -13 - bob, 30, 21, 10.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = cBot;
    ctx.beginPath();
    ctx.roundRect(-7.5, -26 - bob, 15, 14.5, 6.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkenHex('#3b1a0a', wetRatio * 0.5);
    ctx.beginPath();
    ctx.roundRect(-4.2, -27 - bob, 8.4, 13, 4);
    ctx.fill();

    ctx.fillStyle = cBot;
    ctx.beginPath();
    ctx.ellipse(-6.5, -27 - bob, 3, 5.2, -0.25, 0, Math.PI * 2);
    ctx.ellipse(6.5, -27 - bob, 3, 5.2, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = darkenHex('#e39442', wetRatio * 0.6);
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

// ==========================================
// VAQUEIRO 2.5D (ESCURECE ROUPAS QUANDO MOLHADO, SEM FICAR AZUL)
// ==========================================
function drawMountedRiderInHorseSpace(x, y, walkCycle, isMoving) {
  const bob = isMoving ? Math.abs(Math.sin(walkCycle)) * 2.2 : 0;
  const stride = isMoving ? Math.sin(walkCycle) * 4.5 : 0;
  const wetRatio = Math.max(0, Math.min(1, player.wetTimer / player.maxWetTime));

  ctx.save();
  ctx.translate(x, y);

  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 3 - bob);
  ctx.lineTo(3 - stride * 0.4, 9 - bob);
  ctx.stroke();

  ctx.strokeStyle = darkenHex('#394f70', wetRatio);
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
  ponchoGrad.addColorStop(0, darkenHex('#4c769c', wetRatio));
  ponchoGrad.addColorStop(1, darkenHex('#2f4b66', wetRatio));
  ctx.fillStyle = ponchoGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-10.5, -7.5 - bob, 21, 14, 6);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = darkenHex('#e8c484', wetRatio * 0.7);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-8, 3.5 - bob);
  ctx.lineTo(8, 3.5 - bob);
  ctx.stroke();

  ctx.fillStyle = darkenHex('#db3d30', wetRatio);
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

  ctx.fillStyle = darkenHex('#cf8542', wetRatio * 0.65);
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(1, -20.5 - bob, 16, 5.8, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = darkenHex('#ad6829', wetRatio * 0.65);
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
  const inWater = !isMounted && isInPond(x, y + 12);
  const sink = inWater ? 5.5 : 0;
  const wetRatio = Math.max(0, Math.min(1, player.wetTimer / player.maxWetTime));

  ctx.save();
  ctx.translate(x, y + sink);

  if (player.dead && !isMounted) {
    ctx.rotate(Math.PI / 2);
    ctx.translate(0, 4);
  }

  if (!isMounted) {
    if (inWater) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-35, -55, 70, 72 - sink);
      ctx.clip();
    }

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

    ctx.strokeStyle = darkenHex('#394f70', wetRatio);
    ctx.lineWidth = 3.6;
    ctx.beginPath();
    ctx.moveTo(-4.5, 5 - bob);
    ctx.lineTo(-4.5 - stride * 0.75, 12);
    ctx.moveTo(4.5, 5 - bob);
    ctx.lineTo(4.5 + stride * 0.75, 12);
    ctx.stroke();

    ctx.fillStyle = darkenHex('#5c2e14', wetRatio * 0.7);
    ctx.beginPath();
    ctx.arc(-4.5 - stride, 14.5, 3, 0, Math.PI * 2);
    ctx.arc(4.5 + stride, 14.5, 3, 0, Math.PI * 2);
    ctx.fill();

    if (inWater) {
      ctx.restore();
    }
  }

  const ponchoTop = darkenHex('#4c769c', wetRatio);
  const ponchoBot = darkenHex('#2f4b66', wetRatio);
  const bandanaCol = darkenHex('#db3d30', wetRatio);
  const hatBrim = darkenHex('#cf8542', wetRatio * 0.65);
  const hatCrown = darkenHex('#ad6829', wetRatio * 0.65);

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
    ponchoGrad.addColorStop(0, ponchoTop);
    ponchoGrad.addColorStop(1, ponchoBot);
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-10.5, -7.5 - bob, 21, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = darkenHex('#e8c484', wetRatio * 0.7);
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

    ctx.fillStyle = bandanaCol;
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

    ctx.fillStyle = hatBrim;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(1, -20.5 - bob, 16, 5.8, -0.06, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hatCrown;
    ctx.beginPath();
    ctx.roundRect(-8, -29 - bob, 16.5, 9.5, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a250c';
    ctx.fillRect(-7.5, -22.5 - bob, 15.5, 2.4);
  } else if (dir === 'down') {
    const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 7 - bob);
    ponchoGrad.addColorStop(0, ponchoTop);
    ponchoGrad.addColorStop(1, ponchoBot);
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-11.5, -7.5 - bob, 23, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = darkenHex('#e8c484', wetRatio * 0.7);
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

    ctx.fillStyle = bandanaCol;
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

    ctx.fillStyle = hatBrim;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -20.5 - bob, 16, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hatCrown;
    ctx.beginPath();
    ctx.roundRect(-8, -29 - bob, 16, 9.5, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#4a250c';
    ctx.fillRect(-7.5, -22.5 - bob, 15, 2.4);
  } else {
    const ponchoGrad = ctx.createLinearGradient(0, -8 - bob, 0, 7 - bob);
    ponchoGrad.addColorStop(0, darkenHex('#456b8c', wetRatio));
    ponchoGrad.addColorStop(1, darkenHex('#294259', wetRatio));
    ctx.fillStyle = ponchoGrad;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-11.5, -7.5 - bob, 23, 14.5, 6);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = darkenHex('#e8c484', wetRatio * 0.7);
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

    ctx.fillStyle = bandanaCol;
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

    ctx.fillStyle = hatBrim;
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, -20.5 - bob, 16, 5.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = hatCrown;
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

function drawFireRelightPrompt() {
  if (fireState.intensity >= 0.999) return;
  if (!isNearCampfire(player.x, player.y, 58) || !isFacingCampfire()) return;

  ctx.save();
  ctx.font = 'bold 13px Trebuchet MS, sans-serif';
  ctx.textAlign = 'center';
  const text = fireState.intensity <= 0 ? '[Y] Acender Fogueira' : '[Y] Reavivar Fogueira';
  const tw = ctx.measureText(text).width + 18;
  const py = campfire.y - 44;

  ctx.fillStyle = 'rgba(43, 22, 12, 0.9)';
  ctx.beginPath();
  ctx.roundRect(campfire.x - tw / 2, py - 15, tw, 24, 8);
  ctx.fill();

  ctx.fillStyle = '#ffd180';
  ctx.fillText(text, campfire.x, py + 1);
  ctx.restore();
}

// ==========================================
// CERCAS RÚSTICAS 2.5D NAS BORDAS DO MAPA
// ==========================================
function drawDetailedWorldFence() {
  const pad = 28;
  const left = pad;
  const right = WORLD.width - pad;
  const top = pad;
  const bottom = WORLD.height - pad;
  const step = 64;

  ctx.save();

  // Sombra da cerca no chão
  ctx.strokeStyle = 'rgba(38, 18, 9, 0.28)';
  ctx.lineWidth = 6;
  ctx.strokeRect(left + 4, top + 6, right - left, bottom - top);

  // Travessas horizontais superiores e inferiores (Topo e Base)
  [top, bottom].forEach((fy) => {
    ctx.fillStyle = '#7d4621';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2;
    ctx.fillRect(left, fy - 14, right - left, 5);
    ctx.strokeRect(left, fy - 14, right - left, 5);

    ctx.fillStyle = '#663718';
    ctx.fillRect(left, fy - 5, right - left, 5);
    ctx.strokeRect(left, fy - 5, right - left, 5);
  });

  // Travessas verticais (Esquerda e Direita)
  [left, right].forEach((fx) => {
    ctx.fillStyle = '#75401d';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2;
    ctx.fillRect(fx - 3, top - 12, 6, bottom - top + 12);
    ctx.strokeRect(fx - 3, top - 12, 6, bottom - top + 12);
  });

  // Mourões / postes verticais 2.5D ao longo das 4 bordas
  for (let x = left; x <= right; x += step) {
    drawFencePost(x, top);
    drawFencePost(x, bottom);
  }
  for (let y = top + step; y <= bottom - step; y += step) {
    drawFencePost(left, y);
    drawFencePost(right, y);
  }

  ctx.restore();
}

function drawFencePost(px, py) {
  ctx.fillStyle = 'rgba(38, 18, 9, 0.32)';
  ctx.beginPath();
  ctx.ellipse(px + 3, py + 4, 7, 3.5, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c3116';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.roundRect(px - 5, py - 20, 10, 24, 2.5);
  ctx.fill();
  ctx.stroke();

  // Topo iluminado do mourão
  ctx.fillStyle = '#8c532b';
  ctx.fillRect(px - 3.5, py - 18.5, 7, 4);
}

// ==========================================
// MINIMAPAREDONDO DETALHADO (ESTILO BÚSSOLA)
// ==========================================
function drawMinimap() {
  const mw = minimapCanvas.width;
  const mh = minimapCanvas.height;
  const sx = mw / WORLD.width;
  const sy = mh / WORLD.height;

  minimapCtx.clearRect(0, 0, mw, mh);

  minimapCtx.save();
  minimapCtx.beginPath();
  minimapCtx.arc(mw / 2, mh / 2, mw / 2 - 3, 0, Math.PI * 2);
  minimapCtx.clip();

  // Fundo estilo mapa cartográfico envelhecido
  const mapGrad = minimapCtx.createRadialGradient(mw / 2, mh / 2, 16, mw / 2, mh / 2, mw / 2);
  mapGrad.addColorStop(0, '#c79356');
  mapGrad.addColorStop(0.75, '#ad783e');
  mapGrad.addColorStop(1, '#8c5b29');
  minimapCtx.fillStyle = mapGrad;
  minimapCtx.fillRect(0, 0, mw, mh);

  // Linhas topográficas sutis
  minimapCtx.strokeStyle = 'rgba(92, 54, 20, 0.22)';
  minimapCtx.lineWidth = 1;
  minimapCtx.beginPath();
  minimapCtx.ellipse(mw * 0.35, mh * 0.42, 46, 28, 0.2, 0, Math.PI * 2);
  minimapCtx.ellipse(mw * 0.68, mh * 0.65, 52, 32, -0.15, 0, Math.PI * 2);
  minimapCtx.stroke();

  // Toda a malha de estradas no minimapa
  minimapCtx.lineCap = 'round';
  minimapCtx.strokeStyle = '#6e4118';
  minimapCtx.lineWidth = 5;
  traceAllRoads(minimapCtx, sx, sy);
  minimapCtx.stroke();

  minimapCtx.strokeStyle = '#d9a466';
  minimapCtx.lineWidth = 2.6;
  traceAllRoads(minimapCtx, sx, sy);
  minimapCtx.stroke();

  // Lago com borda
  minimapCtx.fillStyle = '#2d8ac4';
  minimapCtx.strokeStyle = '#184e73';
  minimapCtx.lineWidth = 1.4;
  minimapCtx.beginPath();
  minimapCtx.ellipse(pond.x * sx, pond.y * sy, pond.rx * sx, pond.ry * sy, 0, 0, Math.PI * 2);
  minimapCtx.fill();
  minimapCtx.stroke();

  // Construções diferenciadas no minimapa
  worldBuildings.forEach((b) => {
    const bx = b.x * sx;
    const by = b.y * sy;
    const bw = Math.max(5, b.w * sx);
    const bh = Math.max(4, b.h * sy);

    minimapCtx.fillStyle = b.isPlayerHome
      ? '#f5a623'
      : b.kind === 'saloon'
      ? '#d96b43'
      : b.kind === 'barn'
      ? '#b83b2b'
      : '#ead8bc';
    minimapCtx.strokeStyle = '#2b160c';
    minimapCtx.lineWidth = 1;
    minimapCtx.fillRect(bx, by, bw, bh);
    minimapCtx.strokeRect(bx, by, bw, bh);
  });

  // Fogueira
  minimapCtx.fillStyle = fireState.intensity > 0 ? '#ff6b1a' : '#6e655f';
  minimapCtx.beginPath();
  minimapCtx.arc(campfire.x * sx, campfire.y * sy, 2.8, 0, Math.PI * 2);
  minimapCtx.fill();

  // Cavalo
  if (!player.mounted) {
    minimapCtx.fillStyle = '#7a3816';
    minimapCtx.strokeStyle = '#ffe5b4';
    minimapCtx.lineWidth = 1;
    minimapCtx.beginPath();
    minimapCtx.arc(horse.x * sx, horse.y * sy, 3.2, 0, Math.PI * 2);
    minimapCtx.fill();
    minimapCtx.stroke();
  }

  // Seta direcional do Jogador
  const px = player.x * sx;
  const py = player.y * sy;
  minimapCtx.save();
  minimapCtx.translate(px, py);
  minimapCtx.rotate(player.angle);
  minimapCtx.fillStyle = '#ffffff';
  minimapCtx.strokeStyle = '#1b0d07';
  minimapCtx.lineWidth = 1.4;
  minimapCtx.beginPath();
  minimapCtx.moveTo(6, 0);
  minimapCtx.lineTo(-4, -4);
  minimapCtx.lineTo(-2, 0);
  minimapCtx.lineTo(-4, 4);
  minimapCtx.closePath();
  minimapCtx.fill();
  minimapCtx.stroke();
  minimapCtx.restore();

  // Pontos cardeais na borda interna do minimapa
  minimapCtx.fillStyle = 'rgba(38, 18, 9, 0.85)';
  minimapCtx.beginPath();
  minimapCtx.arc(mw / 2, 12, 8, 0, Math.PI * 2);
  minimapCtx.fill();

  minimapCtx.fillStyle = '#ffd485';
  minimapCtx.font = 'bold 9px Trebuchet MS, sans-serif';
  minimapCtx.textAlign = 'center';
  minimapCtx.textBaseline = 'middle';
  minimapCtx.fillText('N', mw / 2, 12.5);

  minimapCtx.restore();
}

// ==========================================
// LOOP PRINCIPAL
// ==========================================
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

syncMenuLabels();
requestAnimationFrame(gameLoop);
