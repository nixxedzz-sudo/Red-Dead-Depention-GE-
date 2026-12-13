// ==========================================
// V0.4 - MELHORIAS GRÁFICAS (carregar DEPOIS do game.js)
// ==========================================
(() => {
  const TAU = Math.PI * 2;
  let s = 4211;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;

  function oval(c, x, y, rx, ry, fill, rot = 0) {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(x, y, rx, ry, rot, 0, TAU);
    c.fill();
  }

  function line(c, pts, color, width) {
    c.strokeStyle = color;
    c.lineWidth = width;
    c.beginPath();
    pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
    c.stroke();
  }

  // ---------- CHÃO SEM QUADRADOS ----------
  const tile = document.createElement('canvas');
  tile.width = tile.height = 384;
  const t = tile.getContext('2d');
  t.fillStyle = '#c08c50';
  t.fillRect(0, 0, 384, 384);
  for (let i = 0; i < 5200; i++) {
    t.fillStyle = ['rgba(247,216,164,.3)', 'rgba(96,58,24,.2)', 'rgba(166,112,58,.3)'][i % 3];
    const sz = rnd() < 0.85 ? 1.5 : 3;
    t.fillRect(rnd() * 381, rnd() * 381, sz, sz);
  }
  const sand = ctx.createPattern(tile, 'repeat');

  const patches = Array.from({ length: 90 }, (_, i) => ({
    x: rnd() * WORLD.width,
    y: rnd() * WORLD.height,
    r: 80 + rnd() * 170,
    color: i % 2 ? '238,196,132' : '126,76,34'
  }));

  // ---------- ESTRADAS ----------
  const curves = [
    [[110, 725], [560, 680], [960, 610], [1420, 535]],
    [[1420, 535], [1820, 475], [2120, 515], [2320, 470]],
    [[1065, 595], [1208, 508], [1430, 478], [1730, 485]],
    [[640, 665], [567, 875], [507, 1080], [440, 1280]],
    [[510, 1185], [930, 1278], [1380, 1305], [1860, 1265]],
    [[1235, 570], [1268, 650], [1297, 715], [1320, 765]]
  ];
  const roads = curves.map(([a, b, c, d]) =>
    Array.from({ length: 41 }, (_, i) => {
      const u = i / 40, v = 1 - u;
      return [0, 1].map(k => v * v * v * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u * u * u * d[k]);
    })
  );

  const shift = (pts, off) => pts.map(([x, y], i) => {
    const [ax, ay] = pts[Math.max(0, i - 1)];
    const [bx, by] = pts[Math.min(pts.length - 1, i + 1)];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [x - ((by - ay) / len) * off, y + ((bx - ax) / len) * off];
  });

  const edgeStones = [];
  roads.forEach(pts => [-1, 1].forEach(side => {
    shift(pts, 36 * side).forEach(([x, y]) => {
      edgeStones.push({ x: x + rnd() * 16 - 8, y: y + rnd() * 16 - 8, r: 2 + rnd() * 5, dark: rnd() < 0.5 });
    });
  }));

  // ---------- CIDADE ----------
  function deck(b) {
    const x = b.x - 12, y = b.y + b.h - 10, w = b.w + 24;
    ctx.fillStyle = 'rgba(40,20,8,.3)';
    ctx.fillRect(x + 5, y + 8, w, 32);
    ctx.fillStyle = '#8a582f';
    ctx.fillRect(x, y, w, 32);
    for (let px = x; px <= x + w; px += 16) line(ctx, [[px, y], [px, y + 32]], '#4d2a13', 2);
    line(ctx, [[x, y + 32], [x + w, y + 32]], '#2b160c', 4);
  }

  function fence(x, y, n) {
    [-18, -8].forEach(h => line(ctx, [[x, y + h], [x + n * 34, y + h]], '#6b3b1c', 4));
    for (let i = 0; i <= n; i++) line(ctx, [[x + i * 34, y], [x + i * 34, y - 24]], '#3f210e', 7);
  }

  const baseRoads = drawCleanWesternRoads;
  drawCleanWesternRoads = function (c, sx = 1, sy = 1, isMinimap = false) {
    if (isMinimap) return baseRoads(c, sx, sy, true);

    c.save();
    c.fillStyle = sand;
    c.fillRect(0, 0, WORLD.width, WORLD.height);
    patches.forEach(p => {
      const g = c.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
      g.addColorStop(0, `rgba(${p.color},.2)`);
      g.addColorStop(1, `rgba(${p.color},0)`);
      oval(c, p.x, p.y, p.r, p.r, g);
    });

    c.lineCap = c.lineJoin = 'round';
    [['rgba(120,76,35,.18)', 100], ['rgba(116,70,30,.4)', 82], ['#a56d36', 68], ['#b47b40', 46]]
      .forEach(([color, width]) => roads.forEach(p => line(c, p, color, width)));
    roads.forEach(p => [-15, 15].forEach(off => {
      line(c, shift(p, off), 'rgba(92,52,20,.42)', 6);
      line(c, shift(p, off + 3), 'rgba(235,190,130,.22)', 2);
    }));
    edgeStones.forEach(e => oval(c, e.x, e.y, e.r, e.r * 0.65, e.dark ? '#86572d' : '#d0a065'));

    worldBuildings.filter(b => ['saloon', 'store', 'blacksmith', 'ranch'].includes(b.kind)).forEach(deck);
    fence(285, 1315, 8);
    fence(1975, 1250, 6);
    fence(1540, 325, 2);
    c.restore();
  };

  // Lampiões (sem colisão) e placa do saloon no lugar certo
  [[1225, 440], [1525, 470], [1590, 495], [1835, 470], [1020, 1300], [1260, 1315], [585, 575]]
    .forEach(([x, y]) => westernProps.push({ kind: 'lamp', x, y, r: 8 }));

  const sign = westernProps.find(p => p.label === 'SALOON');
  const signHit = obstacles.find(o => o.x === sign.x && o.y === sign.y);
  sign.x = signHit.x = 1205;
  sign.y = signHit.y = 475;

  const baseProp = drawWesternProp;
  drawWesternProp = function (p) {
    if (p.kind !== 'lamp') return baseProp(p);
    const night = getLightingState(dayCycle.hour).darkness;
    ctx.save();
    oval(ctx, p.x + 4, p.y + 4, 10, 4, 'rgba(40,20,8,.3)');
    line(ctx, [[p.x, p.y + 3], [p.x, p.y - 44]], '#2b160c', 5);
    if (night > 0.15) oval(ctx, p.x, p.y - 49, 24, 24, `rgba(255,190,80,${night * 0.45})`);
    ctx.fillStyle = night > 0.15 ? '#ffe08a' : '#c9b58c';
    ctx.strokeStyle = '#2b160c';
    ctx.lineWidth = 2.5;
    ctx.fillRect(p.x - 7, p.y - 57, 14, 15);
    ctx.strokeRect(p.x - 7, p.y - 57, 14, 15);
    ctx.restore();
  };

  // ---------- ÁGUA NOVA ----------
  function shore(scale) {
    ctx.beginPath();
    for (let i = 0; i <= 72; i++) {
      const a = (i / 72) * TAU;
      const k = scale * (1 + Math.sin(a * 3) * 0.018 + Math.sin(a * 7) * 0.012);
      const x = pond.x + Math.cos(a) * pond.rx * k;
      const y = pond.y + Math.sin(a) * pond.ry * k;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.closePath();
  }

  function fillShore(scale, fill) {
    shore(scale);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  const stones = Array.from({ length: 58 }, (_, i) => ({
    a: (i / 58) * TAU, r: 5 + rnd() * 6, k: 1.05 + rnd() * 0.04
  }));
  const glints = Array.from({ length: 34 }, () => ({ a: rnd() * TAU, d: Math.sqrt(rnd()) * 0.84, p: rnd() * TAU }));
  const at = (a, d) => [pond.x + Math.cos(a) * pond.rx * d, pond.y + Math.sin(a) * pond.ry * d];

  drawRealisticPondWithReflections = function (time) {
    ctx.save();
    ctx.lineCap = 'round';
    fillShore(1.19, 'rgba(105,70,35,.35)');
    fillShore(1.1, '#80582f');
    fillShore(1.0, '#4fb6b0');

    const g = ctx.createRadialGradient(pond.x, pond.y + 12, 10, pond.x, pond.y, pond.rx);
    g.addColorStop(0, '#0d4668');
    g.addColorStop(0.5, '#146b86');
    g.addColorStop(0.82, 'rgba(38,142,150,.85)');
    g.addColorStop(1, 'rgba(111,200,185,.25)');
    fillShore(0.98, g);

    ctx.save();
    shore(0.98);
    ctx.clip();
    // Ondulações curtas
    for (let row = -5; row <= 5; row++) {
      for (let col = -3; col <= 3; col++) {
        const x = pond.x + col * 52 + (row % 2) * 24 + Math.sin(time * 0.0008 + row) * 9;
        const y = pond.y + row * 20 + Math.sin(time * 0.0014 + col * 2) * 3;
        const a = 0.08 + 0.1 * Math.max(0, Math.sin(time * 0.0016 + row * 2 + col));
        line(ctx, [[x - 11, y], [x - 4, y - 2], [x + 4, y - 2], [x + 11, y]], `rgba(190,240,240,${a})`, 2);
      }
    }
    drawWaterEntityReflection(time);
    // Brilhos do sol
    glints.forEach(q => {
      const a = Math.max(0, Math.sin(time * 0.003 + q.p));
      const [x, y] = at(q.a, q.d);
      line(ctx, [[x - 4 * a, y], [x + 4 * a, y]], `rgba(255,255,235,${a * 0.9})`, 1.6);
    });
    ctx.restore();

    // Espuma animada
    ctx.setLineDash([18, 12]);
    ctx.lineDashOffset = -time * 0.008;
    ctx.strokeStyle = 'rgba(232,252,244,.65)';
    ctx.lineWidth = 2.5;
    shore(0.965);
    ctx.stroke();
    ctx.setLineDash([]);

    stones.forEach((st, i) => {
      const [x, y] = at(st.a, st.k);
      oval(ctx, x + 2, y + 3, st.r, st.r * 0.7, 'rgba(35,18,8,.35)');
      oval(ctx, x, y, st.r, st.r * 0.7, i % 3 ? '#8c7b68' : '#6f6052');
      oval(ctx, x - 1.5, y - 1.5, st.r * 0.5, st.r * 0.3, '#b3a28b');
    });

    // Vitórias-régias
    [[2.4, 0.66], [2.62, 0.74], [0.5, 0.68]].forEach(([a, d], i) => {
      const [x, y] = at(a, d);
      oval(ctx, x, y, 11, 6, '#3f7a3c');
      line(ctx, [[x, y], [x + 10, y - 2]], '#1d5a5e', 2);
      if (i === 0) oval(ctx, x - 2, y - 2, 3.5, 3, '#f2a0b5');
    });

    // Juncos
    [3.5, 3.7, 5.6, 0.95].forEach(a => {
      const [x, y] = at(a, 1.04);
      for (let i = -2; i <= 2; i++) {
        const sway = Math.sin(time * 0.0018 + i + a) * 2;
        const top = y - 22 + Math.abs(i) * 4;
        line(ctx, [[x + i * 4, y], [x + i * 5 + sway, top]], '#55762f', 2.5);
        if (i % 2 === 0) line(ctx, [[x + i * 5 + sway, top], [x + i * 5 + sway, top + 7]], '#6b3b1c', 4.5);
      }
    });

    // Ondas em volta de quem entra na água
    [[player.x, player.y + 12, 18, !player.mounted], [horse.x, horse.y + 11, 30, true]].forEach(([x, y, r, on]) => {
      if (!on || !isInPond(x, y)) return;
      const phase = (time * 0.0015) % 1;
      ctx.strokeStyle = `rgba(230,255,250,${1 - phase})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(x, y, r + phase * 14, r * 0.35 + phase * 6, 0, 0, TAU);
      ctx.stroke();
    });
    ctx.restore();
  };

  // ---------- PERSONAGEM E CAVALO ----------
  function scaled(x, y, k, draw) {
    ctx.save();
    ctx.translate(x, y + 14);
    ctx.scale(k, k);
    ctx.translate(-x, -y - 14);
    draw();
    ctx.restore();
  }

  const basePlayer = drawPlayer25D;
  drawPlayer25D = function (x, y, dir, cycle, moving, mounted) {
    if (mounted || player.dead) return basePlayer(x, y, dir, cycle, moving, mounted);
    scaled(x, y, 1.3, () => {
      basePlayer(x, y, dir, cycle, moving, false);
      const bob = moving ? Math.abs(Math.sin(cycle)) * 2.6 : 0;
      const cy = y + (isInPond(x, y + 12) ? 5.5 : 0) - bob;
      ctx.save();
      line(ctx, [[x - 9, cy + 5], [x + 9, cy + 5]], '#3d1f0e', 3.2);
      if (dir !== 'up') {
        ctx.fillStyle = '#f1c453';
        ctx.fillRect(x - 2.5, cy + 3, 5, 4);
        const side = dir === 'left' ? -1 : 1;
        line(ctx, [[x + side * 8, cy + 6], [x + side * 9.5, cy + 12]], '#2b160c', 4.5);
      }
      line(ctx, [[x - 8, cy - 2], [x - 4, cy + 1], [x, cy - 2], [x + 4, cy + 1], [x + 8, cy - 2]], '#f0d29a', 1.2);
      oval(ctx, x + (dir === 'left' ? -4 : 4), cy - 21.5, 1.8, 1.8, '#ffe08a');
      ctx.restore();
    });
  };

  const baseHorse = drawHorse25D;
  drawHorse25D = function (time) {
    scaled(horse.x, horse.y, 1.35, () => {
      baseHorse(time);
      const dir = horse.dir;
      const bob = horse.moving ? Math.abs(Math.sin(horse.walkCycle)) * 3.8 : Math.sin(time * 0.003) * 0.9;
      const swing = horse.moving ? Math.sin(horse.walkCycle) * 7.8 : 0;
      const wet = isInPond(horse.x, horse.y + 11);
      ctx.save();
      ctx.translate(horse.x, horse.y + (wet ? 6 : 0));
      ctx.lineCap = 'round';
      if (dir === 'left' || dir === 'right') {
        ctx.scale(dir === 'right' ? 1 : -1, 1);
        if (!wet) {
          line(ctx, [[-17 - swing, 9], [-17 - swing, 12]], '#f4e6cc', 3.5);
          line(ctx, [[13 + swing, 9], [13 + swing, 12]], '#f4e6cc', 3.5);
        }
        line(ctx, [[21, -28 - bob], [32, -23 - bob]], '#f4e6cc', 2.6);
        line(ctx, [[29, -28 - bob], [28, -18 - bob]], '#33190a', 1.8);
        [[13, -28], [11, -23], [9.5, -18]].forEach(([x, y]) =>
          line(ctx, [[x, y - bob], [x - 5, y + 4 - bob + Math.sin(time * 0.008 + y)]], '#33190a', 3));
      } else if (dir === 'down') {
        oval(ctx, 0, 9 - bob, 6, 5, '#c98a5c');
        oval(ctx, -2.5, 10 - bob, 1.2, 1.5, '#33190a');
        oval(ctx, 2.5, 10 - bob, 1.2, 1.5, '#33190a');
        line(ctx, [[0, -5 - bob], [0, 4 - bob]], '#f4e6cc', 3.2);
        line(ctx, [[-6, 5 - bob], [6, 5 - bob]], '#33190a', 1.8);
        line(ctx, [[-3, -9 - bob], [0, -3 - bob], [3, -9 - bob]], '#33190a', 2.6);
      }
      ctx.restore();
    });
  };
})();
