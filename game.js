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

  // Céu degradê de pôr do sol cartunesco
  const sky = menuCtx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, '#3b1525');
  sky.addColorStop(0.38, '#bf432b');
  sky.addColorStop(0.72, '#f09638');
  sky.addColorStop(1, '#fad178');
  menuCtx.fillStyle = sky;
  menuCtx.fillRect(0, 0, w, h);

  // Halo luminoso atrás do sol
  const glow = menuCtx.createRadialGradient(sunX, sunY, sunR * 0.3, sunX, sunY, sunR * 2.6);
  glow.addColorStop(0, 'rgba(255, 245, 198, 0.55)');
  glow.addColorStop(0.5, 'rgba(255, 177, 74, 0.18)');
  glow.addColorStop(1, 'rgba(255, 177, 74, 0)');
  menuCtx.fillStyle = glow;
  menuCtx.beginPath();
  menuCtx.arc(sunX, sunY, sunR * 2.6, 0, Math.PI * 2);
  menuCtx.fill();

  // Nuvens suaves
  menuClouds.forEach((c) => {
    c.x += c.speed * dt;
    if (c.x > 1.18) c.x = -0.18;
    drawMenuCloud(c.x * w, c.y * h, c.scale);
  });

  // Sol grande
  menuCtx.fillStyle = '#fff3c4';
  menuCtx.beginPath();
  menuCtx.arc(sunX, sunY, sunR, 0, Math.PI * 2);
  menuCtx.fill();

  // Mesas/Montanhas ao fundo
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

  // Rim-light quente nas mesas
  menuCtx.strokeStyle = 'rgba(255, 198, 107, 0.55)';
  menuCtx.lineWidth = 4;
  menuCtx.beginPath();
  menuCtx.moveTo(w * 0.18, h * 0.58);
  menuCtx.lineTo(w * 0.34, h * 0.58);
  menuCtx.moveTo(w * 0.7, h * 0.55);
  menuCtx.lineTo(w * 0.88, h * 0.55);
  menuCtx.stroke();

  // Chão em silhueta
  menuCtx.fillStyle = '#36140c';
  menuCtx.fillRect(0, h * 0.76, w, h * 0.24);

  // Silhuetas de cactos
  drawMenuCactus(w * 0.16, h * 0.78, 1.0);
  drawMenuCactus(w * 0.84, h * 0.79, 1.2);
  drawMenuCactus(w * 0.74, h * 0.77, 0.75);

  // Poeira ao vento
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
// DADOS DO MUNDO (CÂMERA 2.5D INCLINADA)
// ==========================================
const WORLD = {
  width: 1800,
  height: 1300
};

const player = {
  x: 820,
  y: 660,
  radius: 18,
  speed: 195,
  angle: 0,
  facingX: 1,
  facingY: 0,
  mounted: false,
  walkCycle: 0,
  moving: false
};

const horse = {
  x: 910,
  y: 675,
  radius: 24,
  speed: 350,
  angle: Math.PI * 0.85,
  facingX: -1,
  facingY: 0,
  whistled: false,
  walkCycle: 0,
  moving: false
};

// Obstáculos e cenário
const cabin = { x: 640, y: 460, w: 150, h: 105 };
const pond = { x: 1240, y: 860, rx: 125, ry: 85 };
const campfire = { x: 840, y: 555 };

const obstacles = [
  // Cabana (base de colisão na parte inferior para permitir profundidade 2.5D)
  { type: 'box', x: cabin.x + 8, y: cabin.y + 34, w: cabin.w - 16, h: cabin.h - 32 },
  // Pedras
  { type: 'circle', kind: 'rock', x: 420, y: 380, r: 28 },
  { type: 'circle', kind: 'rock', x: 1120, y: 410, r: 24 },
  { type: 'circle', kind: 'rock', x: 1360, y: 650, r: 32 },
  { type: 'circle', kind: 'rock', x: 520, y: 920, r: 26 },
  // Cactos
  { type: 'circle', kind: 'cactus', x: 350, y: 620, r: 15 },
  { type: 'circle', kind: 'cactus', x: 560, y: 310, r: 15 },
  { type: 'circle', kind: 'cactus', x: 1050, y: 290, r: 15 },
  { type: 'circle', kind: 'cactus', x: 1470, y: 460, r: 15 },
  { type: 'circle', kind: 'cactus', x: 1490, y: 980, r: 15 },
  { type: 'circle', kind: 'cactus', x: 760, y: 1020, r: 15 },
  { type: 'circle', kind: 'cactus', x: 340, y: 1040, r: 15 }
];

// Detalhes decorativos no chão
const groundDetails = Array.from({ length: 85 }, (_, i) => ({
  x: 75 + ((i * 257) % (WORLD.width - 150)),
  y: 75 + ((i * 193) % (WORLD.height - 150)),
  type: i % 4 === 0 ? 'pebble' : i % 4 === 1 ? 'sanddot' : 'tuft'
}));

const fireSparks = Array.from({ length: 8 }, (_, i) => ({
  offset: i * 0.45,
  drift: ((i % 3) - 1) * 7
}));

const chimneySmoke = Array.from({ length: 6 }, (_, i) => ({
  offset: i * 0.85,
  drift: Math.sin(i * 1.7) * 12
}));

const dustParticles = [];
let whistleRipple = null;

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

// Controles Mobile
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

  const pdx = (entity.x - pond.x) / pond.rx;
  const pdy = (entity.y - pond.y) / pond.ry;
  const pDist = Math.hypot(pdx, pdy);
  if (pDist < 0.92 && pDist > 0.001) {
    entity.x = pond.x + (pdx / pDist) * pond.rx * 0.92;
    entity.y = pond.y + (pdy / pDist) * pond.ry * 0.92;
  }
}

function spawnDust(x, y) {
  dustParticles.push({
    x: x + (Math.random() - 0.5) * 10,
    y: y + (Math.random() - 0.5) * 6,
    r: 4 + Math.random() * 4,
    alpha: 0.55
  });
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
      horse.walkCycle += dt * 15;
      if (Math.random() < 0.45) spawnDust(horse.x, horse.y + 12);
    } else {
      horse.walkCycle = 0;
    }

    resolveObstacles(horse);
    resolveWorldBounds(horse);

    player.x = horse.x;
    player.y = horse.y;
    player.angle = horse.angle;
    player.facingX = horse.facingX;
    player.facingY = horse.facingY;
    player.walkCycle = horse.walkCycle;
  } else {
    player.moving = len > 0.05;

    if (player.moving) {
      player.x += moveX * player.speed * dt;
      player.y += moveY * player.speed * dt;
      player.angle = Math.atan2(moveY, moveX);
      player.facingX = moveX;
      player.facingY = moveY;
      player.walkCycle += dt * 12;
      if (Math.random() < 0.25) spawnDust(player.x, player.y + 14);
    } else {
      player.walkCycle = 0;
    }

    resolveObstacles(player);
    resolveWorldBounds(player);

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
        horse.walkCycle += dt * 14;
        if (Math.random() < 0.35) spawnDust(horse.x, horse.y + 12);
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
  }

  for (let i = dustParticles.length - 1; i >= 0; i--) {
    const p = dustParticles[i];
    p.r += dt * 10;
    p.alpha -= dt * 1.1;
    if (p.alpha <= 0) dustParticles.splice(i, 1);
  }

  if (whistleRipple) {
    whistleRipple.r += dt * 180;
    whistleRipple.alpha -= dt * 1.4;
    if (whistleRipple.alpha <= 0) whistleRipple = null;
  }
}

// ==========================================
// RENDERIZAÇÃO 2.5D CARTUNESCA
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

  // 1. Areia/Terra base do deserto
  const sandGrad = ctx.createLinearGradient(0, 0, WORLD.width, WORLD.height);
  sandGrad.addColorStop(0, '#e8bc78');
  sandGrad.addColorStop(0.5, '#e3b36b');
  sandGrad.addColorStop(1, '#dba65c');
  ctx.fillStyle = sandGrad;
  ctx.fillRect(0, 0, WORLD.width, WORLD.height);

  // Manchas de terreno
  ctx.fillStyle = 'rgba(214, 158, 82, 0.45)';
  ctx.beginPath();
  ctx.ellipse(540, 560, 350, 225, 0.2, 0, Math.PI * 2);
  ctx.ellipse(1260, 820, 320, 235, -0.15, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(247, 214, 155, 0.28)';
  ctx.beginPath();
  ctx.ellipse(980, 360, 260, 140, -0.1, 0, Math.PI * 2);
  ctx.ellipse(420, 960, 240, 150, 0.25, 0, Math.PI * 2);
  ctx.fill();

  // 2. Estrada de terra batida
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = 'rgba(138, 86, 36, 0.35)';
  ctx.lineWidth = 78;
  ctx.beginPath();
  ctx.moveTo(140, 720);
  ctx.quadraticCurveTo(540, 680, 840, 660);
  ctx.quadraticCurveTo(1140, 640, 1650, 520);
  ctx.stroke();

  ctx.strokeStyle = '#be8240';
  ctx.lineWidth = 68;
  ctx.stroke();

  ctx.strokeStyle = '#d49a57';
  ctx.lineWidth = 48;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(176, 118, 56, 0.35)';
  ctx.lineWidth = 10;
  ctx.setLineDash([18, 16]);
  ctx.stroke();
  ctx.setLineDash([]);

  // 3. Detalhes do chão
  groundDetails.forEach((d, idx) => {
    if (d.type === 'pebble') {
      ctx.fillStyle = '#b37c40';
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, 5, 3.5, (idx % 5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
    } else if (d.type === 'sanddot') {
      ctx.fillStyle = 'rgba(145, 96, 44, 0.35)';
      ctx.beginPath();
      ctx.arc(d.x, d.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      const sway = Math.sin(time * 0.002 + idx) * 1.5;
      ctx.strokeStyle = '#967734';
      ctx.lineWidth = 2.5;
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

  // 4. Oásis / Lago pequeno
  ctx.fillStyle = '#be8d4d';
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx + 18, pond.ry + 18, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#8aa858';
  ctx.beginPath();
  ctx.ellipse(pond.x - 10, pond.y + 8, pond.rx + 8, pond.ry + 6, 0.08, 0, Math.PI * 2);
  ctx.fill();

  const waterGrad = ctx.createRadialGradient(
    pond.x - 25,
    pond.y - 20,
    15,
    pond.x,
    pond.y,
    pond.rx
  );
  waterGrad.addColorStop(0, '#6ad0db');
  waterGrad.addColorStop(0.7, '#45a8b5');
  waterGrad.addColorStop(1, '#328996');

  ctx.fillStyle = waterGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const ripplePulse = Math.sin(time * 0.0025) * 4;
  ctx.strokeStyle = 'rgba(225, 252, 255, 0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(pond.x - 22, pond.y - 10, 32 + ripplePulse * 0.4, 0.2, 1.35);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(pond.x + 28, pond.y + 14, 20 - ripplePulse * 0.3, 3.4, 4.5);
  ctx.stroke();

  // 5. Poeira no chão
  dustParticles.forEach((p) => {
    ctx.fillStyle = `rgba(247, 224, 181, ${p.alpha})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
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
    draw: () => drawCabin(time)
  });

  renderables.push({
    sortY: campfire.y + 8,
    draw: () => drawCampfire(time)
  });

  obstacles.forEach((obs) => {
    if (obs.kind === 'rock') {
      renderables.push({
        sortY: obs.y + obs.r * 0.6,
        draw: () => drawRock(obs.x, obs.y, obs.r)
      });
    } else if (obs.kind === 'cactus') {
      renderables.push({
        sortY: obs.y + obs.r * 0.7,
        draw: () => drawCactus(obs.x, obs.y, obs.r)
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
        drawPlayer25D(player.x, player.y, player.facingX, player.facingY, player.walkCycle, false);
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

function drawCabin(time) {
  // Sombra da cabana
  ctx.fillStyle = 'rgba(43, 22, 12, 0.25)';
  ctx.beginPath();
  ctx.roundRect(cabin.x + 12, cabin.y + 16, cabin.w, cabin.h - 6, 12);
  ctx.fill();

  // Parede frontal 2.5D
  const wallY = cabin.y + 44;
  const wallH = cabin.h - 44;
  ctx.fillStyle = '#b87642';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(cabin.x + 8, wallY, cabin.w - 16, wallH, 6);
  ctx.fill();
  ctx.stroke();

  // Porta de madeira
  const doorX = cabin.x + cabin.w / 2 - 13;
  const doorY = wallY + wallH - 36;
  ctx.fillStyle = '#6e3819';
  ctx.beginPath();
  ctx.roundRect(doorX, doorY, 26, 36, [6, 6, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Maçaneta
  ctx.fillStyle = '#ffd166';
  ctx.beginPath();
  ctx.arc(doorX + 20, doorY + 20, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Janelas laterais
  const winPositions = [cabin.x + 22, cabin.x + cabin.w - 42];
  winPositions.forEach((wx) => {
    ctx.fillStyle = '#ffe599';
    ctx.beginPath();
    ctx.roundRect(wx, wallY + 10, 20, 18, 3);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(wx + 10, wallY + 10);
    ctx.lineTo(wx + 10, wallY + 28);
    ctx.moveTo(wx, wallY + 19);
    ctx.lineTo(wx + 20, wallY + 19);
    ctx.stroke();
  });

  // Telhado inclinado
  const roofGrad = ctx.createLinearGradient(cabin.x, cabin.y, cabin.x, wallY + 8);
  roofGrad.addColorStop(0, '#a6572e');
  roofGrad.addColorStop(1, '#78391a');
  ctx.fillStyle = roofGrad;
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(cabin.x, cabin.y, cabin.w, 50, 10);
  ctx.fill();
  ctx.stroke();

  // Linhas de telha
  ctx.strokeStyle = '#572710';
  ctx.lineWidth = 2;
  for (let x = cabin.x + 22; x < cabin.x + cabin.w - 8; x += 22) {
    ctx.beginPath();
    ctx.moveTo(x, cabin.y + 4);
    ctx.lineTo(x, cabin.y + 46);
    ctx.stroke();
  }

  // Chaminé
  const chimX = cabin.x + cabin.w - 32;
  const chimY = cabin.y - 6;
  ctx.fillStyle = '#8f8479';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(chimX - 10, chimY, 20, 24, 4);
  ctx.fill();
  ctx.stroke();

  chimneySmoke.forEach((s) => {
    const t = ((time * 0.00045 + s.offset) % 1);
    const sx = chimX + s.drift * t + Math.sin(time * 0.002 + s.offset) * 5;
    const sy = chimY - 6 - t * 44;
    const sr = 5 + t * 9;
    const sa = (1 - t) * 0.28;
    ctx.fillStyle = `rgba(255, 248, 235, ${sa})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawCampfire(time) {
  const { x, y } = campfire;

  const warmth = ctx.createRadialGradient(x, y, 4, x, y, 52);
  warmth.addColorStop(0, 'rgba(255, 166, 56, 0.34)');
  warmth.addColorStop(1, 'rgba(255, 166, 56, 0)');
  ctx.fillStyle = warmth;
  ctx.beginPath();
  ctx.arc(x, y, 52, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11, y + 2);
  ctx.lineTo(x + 11, y + 8);
  ctx.moveTo(x + 10, y + 2);
  ctx.lineTo(x - 10, y + 8);
  ctx.stroke();

  ctx.strokeStyle = '#753d1c';
  ctx.lineWidth = 3;
  ctx.stroke();

  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    drawOutlinedCircle(x + Math.cos(a) * 16, y + 4 + Math.sin(a) * 11, 4.5, '#8c837a', '#2b160c', 2);
  }

  const flicker = Math.sin(time * 0.015) * 2.5;
  ctx.fillStyle = '#ff6b1a';
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 10.5 + flicker * 0.6, 13 + flicker, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.ellipse(x, y, 6 + flicker * 0.3, 8 + flicker * 0.6, 0, 0, Math.PI * 2);
  ctx.fill();

  fireSparks.forEach((sp) => {
    const t = ((time * 0.0012 + sp.offset) % 1);
    const fx = x + sp.drift * t + Math.sin(time * 0.01 + sp.offset) * 3;
    const fy = y - 10 - t * 28;
    ctx.fillStyle = `rgba(255, 196, 77, ${(1 - t) * 0.85})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.2 * (1 - t * 0.5), 0, Math.PI * 2);
    ctx.fill();
  });
}

function drawRock(x, y, r) {
  ctx.fillStyle = 'rgba(43, 22, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 4, y + r * 0.55, r * 1.1, r * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();

  drawOutlinedCircle(x, y, r, '#998e82', '#2b160c', 3);

  ctx.fillStyle = 'rgba(72, 62, 54, 0.25)';
  ctx.beginPath();
  ctx.arc(x + r * 0.18, y + r * 0.2, r * 0.65, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#bdb2a6';
  ctx.beginPath();
  ctx.arc(x - r * 0.26, y - r * 0.26, r * 0.42, 0, Math.PI * 2);
  ctx.fill();
}

function drawCactus(x, y, r) {
  ctx.fillStyle = 'rgba(43, 22, 12, 0.25)';
  ctx.beginPath();
  ctx.ellipse(x + 3, y + r * 0.75, r * 1.15, r * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tronco vertical com braços em 2.5D
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - r * 0.95, y - r * 0.6);
  ctx.lineTo(x - r * 0.95, y - r * 0.1);
  ctx.lineTo(x, y - r * 0.1);
  ctx.moveTo(x + r * 0.95, y - r * 0.85);
  ctx.lineTo(x + r * 0.95, y - r * 0.25);
  ctx.lineTo(x, y - r * 0.25);
  ctx.stroke();

  ctx.strokeStyle = '#4ea843';
  ctx.lineWidth = 5.5;
  ctx.stroke();

  ctx.fillStyle = '#5ec251';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x - r * 0.55, y - r * 1.65, r * 1.1, r * 1.9, r * 0.55);
  ctx.fill();
  ctx.stroke();

  drawOutlinedCircle(x, y - r * 1.68, 4.2, '#ff5c77', '#2b160c', 1.5);
}

function drawHorse25D(time) {
  const dirX = horse.facingX >= 0 ? 1 : -1;
  const bob = horse.moving ? Math.abs(Math.sin(horse.walkCycle)) * 3.5 : Math.sin(time * 0.003) * 0.8;
  const legSwing = horse.moving ? Math.sin(horse.walkCycle) * 7 : 0;

  ctx.save();
  ctx.translate(horse.x, horse.y);

  // Sombra no chão
  ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.scale(dirX, 1);

  // Pernas traseiras e dianteiras
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 6.5;
  ctx.lineCap = 'round';

  // Perna de trás
  ctx.beginPath();
  ctx.moveTo(-14, 2 - bob);
  ctx.lineTo(-16 - legSwing * 0.7, 13);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(12, 2 - bob);
  ctx.lineTo(14 + legSwing * 0.7, 13);
  ctx.stroke();

  // Rabo
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-22, -4 - bob);
  ctx.quadraticCurveTo(-32, -2 - bob, -31, 8 + Math.sin(horse.walkCycle) * 3);
  ctx.stroke();

  // Corpo do cavalo
  ctx.fillStyle = '#914923';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-22, -13 - bob, 44, 20, 10);
  ctx.fill();
  ctx.stroke();

  // Perna da frente
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-11, 3 - bob);
  ctx.lineTo(-9 + legSwing, 14);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(15, 3 - bob);
  ctx.lineTo(17 - legSwing, 14);
  ctx.stroke();

  // Sela de couro
  ctx.fillStyle = '#de8e3e';
  ctx.beginPath();
  ctx.roundRect(-8, -16 - bob, 15, 11, 4);
  ctx.fill();
  ctx.stroke();

  // Pescoço e cabeça
  ctx.fillStyle = '#85401d';
  ctx.beginPath();
  ctx.roundRect(12, -26 - bob, 14, 21, 7);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#914923';
  ctx.beginPath();
  ctx.roundRect(14, -28 - bob, 20, 12, 6);
  ctx.fill();
  ctx.stroke();

  // Olho e orelha do cavalo
  ctx.fillStyle = '#2b160c';
  ctx.beginPath();
  ctx.arc(26, -23 - bob, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#5c280e';
  ctx.beginPath();
  ctx.ellipse(17, -30 - bob, 3.2, 5.5, -0.2, 0, Math.PI * 2);
  ctx.fill();

  // Crina
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(14, -26 - bob);
  ctx.lineTo(10, -10 - bob);
  ctx.stroke();

  // Se montado, desenha o personagem em 2.5D sobre o cavalo
  if (player.mounted) {
    drawPlayer25D(-1, -13 - bob, horse.facingX, horse.facingY, horse.walkCycle * 0.5, true);
  }

  ctx.restore();
}

function drawPlayer25D(x, y, facingX, facingY, walkCycle, isMounted) {
  const dirX = facingX >= 0 ? 1 : -1;
  const bob = Math.abs(Math.sin(walkCycle)) * 2.5;
  const stride = Math.sin(walkCycle) * 5.5;

  ctx.save();
  ctx.translate(x, y);

  if (!isMounted) {
    // Sombra no chão
    ctx.fillStyle = 'rgba(43, 22, 12, 0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 16, 15, 6.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Pernas (visíveis quando a pé)
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 6.5;
    ctx.lineCap = 'round';

    ctx.beginPath();
    ctx.moveTo(-4, 5 - bob);
    ctx.lineTo(-4 - stride, 15);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(4, 5 - bob);
    ctx.lineTo(4 + stride, 15);
    ctx.stroke();

    ctx.strokeStyle = '#3b4d6b';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  ctx.scale(dirX, 1);

  // Tronco / Poncho
  ctx.fillStyle = '#3d6180';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-10, -7 - bob, 20, 14, 6);
  ctx.fill();
  ctx.stroke();

  // Lenço vermelho
  ctx.fillStyle = '#db3d30';
  ctx.beginPath();
  ctx.roundRect(-7, -9 - bob, 14, 5, 2.5);
  ctx.fill();
  ctx.stroke();

  // Cabeça e rosto (visíveis de frente / 3-4 / lado)
  const lookDown = facingY >= -0.25;
  ctx.fillStyle = '#f2be8d';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, -14 - bob, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (lookDown) {
    // Olhos expressivos e bigode de faroeste
    ctx.fillStyle = '#2b160c';
    ctx.beginPath();
    ctx.arc(2.5, -14 - bob, 1.7, 0, Math.PI * 2);
    ctx.arc(7, -14 - bob, 1.7, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#593319';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(2, -10.5 - bob);
    ctx.quadraticCurveTo(5, -12 - bob, 8, -10.5 - bob);
    ctx.stroke();
  }

  // Chapéu de cowboy em perspectiva 2.5D
  ctx.fillStyle = '#c9803e';
  ctx.strokeStyle = '#2b160c';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.ellipse(0, -20 - bob, 15, 5.5, -0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#a66326';
  ctx.beginPath();
  ctx.roundRect(-8, -28 - bob, 16, 9, 5);
  ctx.fill();
  ctx.stroke();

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
