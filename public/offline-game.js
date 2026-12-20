/*
 * "Tangkap Ilmu" — mini game Mahatma Academy untuk menemani saat koneksi terputus.
 * Tangkap buku, tunas & bintang dengan topi toga; hindari bug. Tanpa dependensi, berjalan offline.
 */
(function () {
  var canvas = document.getElementById('mahatma-game');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');

  var ITEMS = [
    { emoji: '\uD83D\uDCD8', points: 1, weight: 50 },   // buku
    { emoji: '\uD83C\uDF31', points: 2, weight: 25 },   // tunas (sustainability)
    { emoji: '\u2B50', points: 3, weight: 10 },         // bintang
    { emoji: '\uD83D\uDC1E', points: 0, weight: 22, bad: true }, // bug
  ];
  var TOTAL_WEIGHT = ITEMS.reduce(function (s, i) { return s + i.weight; }, 0);
  var BEST_KEY = 'mahatma-tangkap-ilmu-best';

  var W = 0, H = 0, dpr = 1;
  var state, player, items, particles, keys = {}, lastTime = 0, spawnTimer = 0, raf = null;
  var best = 0;
  try { best = parseInt(localStorage.getItem(BEST_KEY) || '0', 10) || 0; } catch (e) {}

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = rect.width; H = rect.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (player) player.y = H - 34;
  }

  function reset() {
    player = { x: W / 2, y: H - 34, w: Math.max(64, Math.min(96, W * 0.16)), target: null };
    items = []; particles = [];
    state = { mode: 'ready', score: 0, lives: 3, level: 1, flash: 0 };
    spawnTimer = 0;
  }

  function pickItem() {
    var r = Math.random() * TOTAL_WEIGHT;
    for (var i = 0; i < ITEMS.length; i++) { r -= ITEMS[i].weight; if (r <= 0) return ITEMS[i]; }
    return ITEMS[0];
  }

  function spawn() {
    var type = pickItem();
    var size = Math.max(26, Math.min(36, W * 0.06));
    items.push({
      type: type, size: size,
      x: size / 2 + Math.random() * (W - size),
      y: -size,
      vy: (90 + Math.random() * 60) * (1 + (state.level - 1) * 0.18),
      rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 2,
    });
  }

  function burst(x, y, color, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = 60 + Math.random() * 140;
      particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: 0.6, color: color });
    }
  }

  function start() {
    if (state.mode === 'playing') return;
    if (state.mode === 'over') reset();
    state.mode = 'playing';
  }

  function update(dt) {
    if (state.mode !== 'playing') return;

    // gerak pemain
    var speed = Math.max(380, W * 0.9);
    if (keys.left) player.x -= speed * dt;
    if (keys.right) player.x += speed * dt;
    if (player.target !== null) player.x += (player.target - player.x) * Math.min(1, dt * 14);
    player.x = Math.max(player.w / 2, Math.min(W - player.w / 2, player.x));

    // level naik tiap 15 poin
    state.level = 1 + Math.floor(state.score / 15);
    spawnTimer -= dt;
    if (spawnTimer <= 0) {
      spawn();
      spawnTimer = Math.max(0.32, 0.9 - state.level * 0.07) * (0.7 + Math.random() * 0.6);
    }

    for (var i = items.length - 1; i >= 0; i--) {
      var it = items[i];
      it.y += it.vy * dt; it.rot += it.vr * dt;
      var caught = it.y + it.size / 2 >= player.y - 14 && it.y - it.size / 2 <= player.y + 10 &&
                   Math.abs(it.x - player.x) < player.w / 2 + it.size * 0.3;
      if (caught) {
        if (it.type.bad) {
          state.lives -= 1; state.flash = 0.35;
          burst(it.x, it.y, '#ef4444', 14);
          if (state.lives <= 0) gameOver();
        } else {
          state.score += it.type.points;
          burst(it.x, it.y, it.type.points >= 3 ? '#facc15' : '#34d399', 10);
        }
        items.splice(i, 1);
      } else if (it.y - it.size > H) {
        items.splice(i, 1);
      }
    }

    for (var p = particles.length - 1; p >= 0; p--) {
      var pt = particles[p];
      pt.life -= dt; pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 400 * dt;
      if (pt.life <= 0) particles.splice(p, 1);
    }
    if (state.flash > 0) state.flash -= dt;
  }

  function gameOver() {
    state.mode = 'over';
    if (state.score > best) {
      best = state.score; state.newBest = true;
      try { localStorage.setItem(BEST_KEY, String(best)); } catch (e) {}
    } else { state.newBest = false; }
  }

  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  function drawPlayer() {
    var x = player.x, y = player.y, w = player.w;
    // bayangan
    ctx.fillStyle = 'rgba(16,185,129,0.25)';
    ctx.beginPath(); ctx.ellipse(x, y + 22, w * 0.5, 6, 0, 0, Math.PI * 2); ctx.fill();
    // topi toga: papan atas
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y - 6); ctx.lineTo(x, y - 20); ctx.lineTo(x + w / 2, y - 6); ctx.lineTo(x, y + 8); ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#10b981'; ctx.lineWidth = 2; ctx.stroke();
    // badan topi
    ctx.fillStyle = '#065f46';
    roundRect(x - w * 0.28, y + 2, w * 0.56, 16, 6); ctx.fill();
    // rumbai emas
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(x, y - 6); ctx.lineTo(x + w * 0.36, y + 2); ctx.lineTo(x + w * 0.36, y + 16); ctx.stroke();
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(x + w * 0.36, y + 18, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  function drawCenterText(lines) {
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var y = H / 2 - (lines.length - 1) * 16;
    lines.forEach(function (l) {
      ctx.font = (l.bold ? '800 ' : '500 ') + l.size + 'px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
      ctx.fillStyle = l.color || '#e2e8f0';
      ctx.fillText(l.text, W / 2, y);
      y += l.size + 12;
    });
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // latar
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, '#022c22'); g.addColorStop(1, '#020617');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (var gx = 0; gx < W; gx += 32) ctx.fillRect(gx, 0, 1, H);
    // lantai
    ctx.fillStyle = 'rgba(16,185,129,0.15)'; ctx.fillRect(0, H - 8, W, 8);

    // item
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    items.forEach(function (it) {
      ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(Math.sin(it.rot) * 0.35);
      ctx.font = it.size + 'px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
      ctx.fillText(it.type.emoji, 0, 0);
      ctx.restore();
    });

    particles.forEach(function (p) {
      ctx.globalAlpha = Math.max(0, p.life / 0.6);
      ctx.fillStyle = p.color; ctx.fillRect(p.x - 2, p.y - 2, 4, 4);
    });
    ctx.globalAlpha = 1;

    drawPlayer();

    // HUD
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.font = '800 15px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = '#ffffff'; ctx.fillText('Skor ' + state.score, 14, 12);
    ctx.font = '600 11px system-ui, -apple-system, Segoe UI, Roboto, sans-serif';
    ctx.fillStyle = '#6ee7b7'; ctx.fillText('Level ' + state.level + '  \u2022  Terbaik ' + best, 14, 32);
    ctx.textAlign = 'right'; ctx.font = '16px "Segoe UI Emoji","Apple Color Emoji","Noto Color Emoji",sans-serif';
    var hearts = ''; for (var h = 0; h < 3; h++) hearts += h < state.lives ? '\u2764\uFE0F' : '\uD83E\uDD0D';
    ctx.fillText(hearts, W - 12, 12);

    if (state.flash > 0) { ctx.fillStyle = 'rgba(239,68,68,' + (state.flash * 0.8) + ')'; ctx.fillRect(0, 0, W, H); }

    if (state.mode === 'ready') {
      ctx.fillStyle = 'rgba(2,6,23,0.55)'; ctx.fillRect(0, 0, W, H);
      drawCenterText([
        { text: 'Tangkap Ilmu', size: 26, bold: true, color: '#ffffff' },
        { text: '\uD83D\uDCD8 +1   \uD83C\uDF31 +2   \u2B50 +3   \uD83D\uDC1E hindari!', size: 14, color: '#a7f3d0' },
        { text: 'Ketuk / tekan Spasi untuk mulai', size: 13, color: '#facc15' },
      ]);
    } else if (state.mode === 'over') {
      ctx.fillStyle = 'rgba(2,6,23,0.7)'; ctx.fillRect(0, 0, W, H);
      drawCenterText([
        { text: state.newBest ? 'Rekor Baru! \uD83C\uDF89' : 'Permainan Selesai', size: 24, bold: true, color: '#ffffff' },
        { text: 'Skor kamu: ' + state.score + '   \u2022   Terbaik: ' + best, size: 14, color: '#a7f3d0' },
        { text: 'Ketuk / tekan Spasi untuk main lagi', size: 13, color: '#facc15' },
      ]);
    } else if (state.mode === 'paused') {
      ctx.fillStyle = 'rgba(2,6,23,0.6)'; ctx.fillRect(0, 0, W, H);
      drawCenterText([{ text: 'Jeda', size: 24, bold: true, color: '#ffffff' }, { text: 'Ketuk untuk lanjut', size: 13, color: '#facc15' }]);
    }
  }

  function loop(t) {
    var dt = Math.min(0.033, (t - lastTime) / 1000 || 0);
    lastTime = t;
    update(dt); draw();
    raf = requestAnimationFrame(loop);
  }

  // === Kontrol ===
  function pointerX(e) {
    var rect = canvas.getBoundingClientRect();
    var cx = e.touches && e.touches[0] ? e.touches[0].clientX : e.clientX;
    return cx - rect.left;
  }
  canvas.addEventListener('pointerdown', function (e) {
    if (state.mode !== 'playing') { state.mode === 'paused' ? (state.mode = 'playing') : start(); return; }
    player.target = pointerX(e);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (state.mode === 'playing' && (e.pointerType === 'mouse' || e.buttons || e.pressure)) player.target = pointerX(e);
  });
  canvas.addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });

  window.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') { keys.left = true; player.target = null; }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') { keys.right = true; player.target = null; }
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      if (state.mode === 'paused') state.mode = 'playing'; else start();
    }
    if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') {
      if (state.mode === 'playing') state.mode = 'paused'; else if (state.mode === 'paused') state.mode = 'playing';
    }
  });
  window.addEventListener('keyup', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keys.right = false;
  });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden && state.mode === 'playing') state.mode = 'paused';
  });
  window.addEventListener('resize', resize);

  resize(); reset();
  raf = requestAnimationFrame(loop);
})();
