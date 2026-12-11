// ============================================================
// 土耳其特色景点互动小游戏（带画布内动态手势指引 & 实时飘字反馈）
// ============================================================

window.AttractionMiniGames = (() => {
  // ---------------- 1. 热气球控火升空小游戏 ----------------
  function runBalloonGame(container, { hasJacket, hasCamera, sfx, onFinish }) {
    container.innerHTML = `
      <div class="mg-wrap">
        <div class="mg-head">
          <span>🎈 格雷梅热气球 · 控火日出</span>
          <span id="mg-timer" class="mg-timer">11.0s</span>
        </div>
        <div class="mg-canvas-box">
          <canvas id="mg-canvas" width="480" height="220"></canvas>
          <div class="mg-hud-pill" id="mg-score-pill">稳定度 0% · 📸×0</div>
        </div>
        <button id="mg-fire-btn" class="mg-action-btn fire">🔥 长按喷火上升 · 松开缓降</button>
      </div>
    `;

    const canvas = container.querySelector('#mg-canvas');
    const ctx = canvas.getContext('2d');
    const timerEl = container.querySelector('#mg-timer');
    const pillEl = container.querySelector('#mg-score-pill');
    const fireBtn = container.querySelector('#mg-fire-btn');

    const W = 480, H = 220;
    let firing = false;
    let y = H * 0.58;
    let vy = 0;
    let elapsed = 0;
    const duration = 11.0;
    let inZoneTime = 0;
    let starsCollected = 0;
    let stopped = false;
    const popups = [];

    const stars = [
      { x: 210, y: 88, taken: false },
      { x: 325, y: 118, taken: false },
      { x: 445, y: 78, taken: false },
      { x: 565, y: 112, taken: false },
      { x: 685, y: 86, taken: false },
    ];

    const startFire = (e) => {
      if (e) e.preventDefault();
      firing = true;
      fireBtn.classList.add('pressed');
      if (sfx) sfx.tone(240, 0.06, 'triangle', 0.05);
    };
    const endFire = () => {
      firing = false;
      fireBtn.classList.remove('pressed');
    };

    fireBtn.addEventListener('mousedown', startFire);
    fireBtn.addEventListener('touchstart', startFire, { passive: false });
    canvas.addEventListener('mousedown', startFire);
    canvas.addEventListener('touchstart', startFire, { passive: false });
    window.addEventListener('mouseup', endFire);
    window.addEventListener('touchend', endFire);

    const onKeyDown = (e) => { if (e.code === 'Space') startFire(e); };
    const onKeyUp = (e) => { if (e.code === 'Space') endFire(); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('mouseup', endFire);
      window.removeEventListener('touchend', endFire);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;

      const gravity = 165;
      const lift = firing ? -325 : 0;
      const windNoise = Math.sin(elapsed * 3.2) * (hasJacket ? 16 : 38);
      vy += (gravity + lift + windNoise) * dt;
      vy = Math.max(-135, Math.min(135, vy));
      y += vy * dt;
      if (y < 28) { y = 28; vy = 0; }
      if (y > H - 36) { y = H - 36; vy = 0; }

      const bandCenter = H * 0.45 + Math.sin(elapsed * 1.1) * 28;
      const bandHalf = hasJacket ? 36 : 30;
      const isInBand = Math.abs(y - bandCenter) <= bandHalf;
      if (isInBand) inZoneTime += dt;

      const bx = 112;
      stars.forEach((s) => {
        s.x -= 62 * dt;
        if (!s.taken && Math.hypot(s.x - bx, s.y - y) < 30) {
          s.taken = true;
          starsCollected++;
          popups.push({ x: bx + 16, y: y - 16, text: '+1 📸 抓拍!', life: 0.9 });
          if (sfx) sfx.shutter();
        }
      });

      const pct = Math.min(100, Math.round((inZoneTime / (duration * 0.7)) * 100));
      pillEl.textContent = `稳定度 ${pct}% · 📸×${starsCollected}${hasJacket ? ' · 🧥稳风' : ''}`;

      // 绘制日出画布
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#5E548E');
      grad.addColorStop(0.5, '#E07A5F');
      grad.addColorStop(1, '#F2CC8F');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = 'rgba(255, 241, 184, 0.9)';
      ctx.beginPath(); ctx.arc(W * 0.82, H * 0.62, 30, 0, Math.PI * 2); ctx.fill();

      // 远景热气球
      [[190, 62, 11], [295, 44, 8], [390, 74, 13], [440, 48, 9]].forEach(([ox, oy, or], idx) => {
        const dx = ((ox - elapsed * 10) % (W + 50) + W + 50) % (W + 50) - 25;
        const dy = oy + Math.sin(elapsed * 2 + idx) * 4;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(224,90,71,0.58)' : 'rgba(255,248,231,0.55)';
        ctx.beginPath(); ctx.arc(dx, dy, or, 0, Math.PI * 2); ctx.fill();
      });

      // 精灵烟囱剪影
      ctx.fillStyle = '#6D4C41';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 32) ctx.lineTo(x, H - 16 - ((x * 7) % 18));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 金色拍摄高度带
      ctx.fillStyle = isInBand ? 'rgba(255, 232, 133, 0.34)' : 'rgba(255, 248, 231, 0.15)';
      ctx.fillRect(0, bandCenter - bandHalf, W, bandHalf * 2);
      ctx.strokeStyle = isInBand ? '#FFE066' : 'rgba(255,248,231,0.45)';
      ctx.setLineDash([7, 5]);
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, bandCenter - bandHalf); ctx.lineTo(W, bandCenter - bandHalf);
      ctx.moveTo(0, bandCenter + bandHalf); ctx.lineTo(W, bandCenter + bandHalf);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isInBand ? '#FFF9C4' : 'rgba(255,248,231,0.75)';
      ctx.font = 'bold 12px "PingFang SC", sans-serif';
      ctx.fillText(isInBand ? '✨ 完美日出机位！' : '▲ 黄金拍摄带 ▼', W - 122, bandCenter + 4);

      // 空中拍照点
      stars.forEach((s) => {
        if (s.taken) return;
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath(); ctx.arc(s.x, s.y, 12, 0, Math.PI * 2); ctx.fill();
        ctx.font = '15px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📸', s.x, s.y + 5);
        ctx.textAlign = 'left';
      });

      // 玩家热气球
      ctx.save();
      ctx.translate(bx, y);
      if (firing) {
        ctx.fillStyle = '#FF9F1C';
        ctx.beginPath();
        ctx.moveTo(-5, 19); ctx.lineTo(5, 19); ctx.lineTo(0, 31 + Math.random() * 6);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(0, 0, 19, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath(); ctx.ellipse(0, 0, 8, 19, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(-6, 18); ctx.lineTo(-5, 26); ctx.moveTo(6, 18); ctx.lineTo(5, 26); ctx.stroke();
      ctx.fillStyle = '#8D6E63'; ctx.fillRect(-7, 26, 14, 10);
      ctx.fillStyle = '#B57C4C'; ctx.beginPath(); ctx.arc(0, 25, 4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 开局 2.6 秒视觉手势引导
      if (elapsed < 2.6) {
        const pulse = 0.75 + Math.sin(elapsed * 8) * 0.25;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(35, 30, 25, 0.62)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 92, H - 46, 184, 30, 15); ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 13px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('👆 按住画面或下方按钮喷火', W / 2, H - 27);
        ctx.restore();
      }

      // 飘字反馈
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 28 * dt;
        p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = '#FFF9C4';
        ctx.font = 'bold 14px "PingFang SC", sans-serif';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      if (elapsed >= duration) {
        cleanup();
        const grade = pct >= 68 || starsCollected >= 3 ? 'SSR' : 'S';
        const score = Math.round((180 + pct * 1.4 + starsCollected * 35) * (hasCamera ? 1.25 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 32 : 20,
          energy: hasJacket ? -6 : -14,
          photo: {
            id: 'tr_balloon',
            title: grade === 'SSR' ? '卡帕百球日出(SSR)' : '格雷梅热气球',
            image: 'assets/scene_cappadocia.svg',
            palette: ['#E07A5F', '#F2CC8F', '#5E548E'],
            icon: '🎈',
            caption: `稳定度 ${pct}% · 抓拍 ${starsCollected} 组日出大片`,
          },
          summary:
            grade === 'SSR'
              ? `控火超稳（${pct}%）！定格百球与精灵烟囱同框的 SSR 封神大片！`
              : `顺利完成卡帕热气球首飞（${pct}%），落地干杯庆祝！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ---------------- 2. 费特希耶死海滑翔伞小游戏 ----------------
  function runParaglideGame(container, { hasJacket, hasCamera, sfx, onFinish }) {
    container.innerHTML = `
      <div class="mg-wrap">
        <div class="mg-head">
          <span>🪂 死海滑翔伞 · 迎风航拍</span>
          <span id="mg-alt" class="mg-timer">1969m</span>
        </div>
        <div class="mg-canvas-box">
          <canvas id="mg-canvas" width="480" height="220"></canvas>
          <div class="mg-hud-pill" id="mg-score-pill">🌀×0 · 📸×0</div>
        </div>
        <div class="mg-dual-btns">
          <button id="mg-left-btn" class="mg-action-btn steer">◀ 向左滑翔</button>
          <button id="mg-right-btn" class="mg-action-btn steer">向右滑翔 ▶</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#mg-canvas');
    const ctx = canvas.getContext('2d');
    const altEl = container.querySelector('#mg-alt');
    const pillEl = container.querySelector('#mg-score-pill');
    const leftBtn = container.querySelector('#mg-left-btn');
    const rightBtn = container.querySelector('#mg-right-btn');

    const W = 480, H = 220;
    let px = W / 2;
    let dir = 0;
    let elapsed = 0;
    const duration = 12.0;
    let ringsHit = 0;
    let photosHit = 0;
    let gustHit = 0;
    let stopped = false;
    const popups = [];

    const objects = [
      { type: 'ring', x: 155, y: -20 },
      { type: 'photo', x: 310, y: -85 },
      { type: 'gust', x: 225, y: -150 },
      { type: 'ring', x: 350, y: -215 },
      { type: 'photo', x: 130, y: -285 },
      { type: 'gust', x: 300, y: -350 },
      { type: 'ring', x: 215, y: -420 },
      { type: 'photo', x: 340, y: -495 },
      { type: 'gust', x: 165, y: -560 },
      { type: 'ring', x: 250, y: -630 },
    ].map((o) => ({ ...o, done: false }));

    const setLeft = (e) => { if (e) e.preventDefault(); dir = -1; leftBtn.classList.add('pressed'); };
    const setRight = (e) => { if (e) e.preventDefault(); dir = 1; rightBtn.classList.add('pressed'); };
    const stopDir = () => { dir = 0; leftBtn.classList.remove('pressed'); rightBtn.classList.remove('pressed'); };

    leftBtn.addEventListener('mousedown', setLeft);
    leftBtn.addEventListener('touchstart', setLeft, { passive: false });
    rightBtn.addEventListener('mousedown', setRight);
    rightBtn.addEventListener('touchstart', setRight, { passive: false });
    // 也支持直接点画布左半/右半操控
    const onCanvasDown = (e) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const clientX = e.touches ? e.touches[0].clientX : e.clientX;
      if (clientX - rect.left < rect.width / 2) setLeft();
      else setRight();
    };
    canvas.addEventListener('mousedown', onCanvasDown);
    canvas.addEventListener('touchstart', onCanvasDown, { passive: false });
    window.addEventListener('mouseup', stopDir);
    window.addEventListener('touchend', stopDir);

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') setLeft();
      if (e.key === 'ArrowRight' || e.key === 'd') setRight();
    };
    const onKeyUp = () => stopDir();
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('mouseup', stopDir);
      window.removeEventListener('touchend', stopDir);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const alt = Math.max(0, Math.round(1969 * (1 - elapsed / duration)));
      altEl.textContent = `${alt}m`;

      const steerSpeed = hasJacket ? 265 : 215;
      px += dir * steerSpeed * dt;
      px = Math.max(32, Math.min(W - 32, px));
      const py = H - 46;

      objects.forEach((o) => {
        o.y += 66 * dt;
        if (!o.done && Math.hypot(o.x - px, o.y - py) < 34) {
          o.done = true;
          if (o.type === 'ring') {
            ringsHit++;
            popups.push({ x: px, y: py - 24, text: '🌀 上升气流!', color: '#FFF3B0', life: 0.85 });
            if (sfx) sfx.pack();
          } else if (o.type === 'photo') {
            photosHit++;
            popups.push({ x: px, y: py - 24, text: '📸 果冻海航拍!', color: '#FFFDF8', life: 0.9 });
            if (sfx) sfx.shutter();
          } else if (o.type === 'gust') {
            gustHit++;
            popups.push({ x: px, y: py - 24, text: '💨 阵风晃动', color: '#FFCDD2', life: 0.85 });
            if (sfx) sfx.tone(170, 0.1, 'sawtooth', 0.05);
          }
        }
      });

      pillEl.textContent = `🌀×${ringsHit} · 📸×${photosHit}${gustHit ? ` · 💨×${gustHit}` : ''}`;

      // 俯瞰死海果冻蓝
      const sea = ctx.createLinearGradient(0, 0, W, H);
      sea.addColorStop(0, '#1B7EA8');
      sea.addColorStop(0.55, '#29B6B0');
      sea.addColorStop(1, '#7CE0D3');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, W, H);

      // 死海月牙沙滩
      ctx.fillStyle = '#F7E3B5';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.quadraticCurveTo(W * 0.25, H - 56, W * 0.52, H - 20);
      ctx.quadraticCurveTo(W * 0.78, H + 8, W, H - 26);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 目标物
      objects.forEach((o) => {
        if (o.done || o.y < -25 || o.y > H + 25) return;
        ctx.save();
        if (o.type === 'ring') {
          ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 3.5;
          ctx.beginPath(); ctx.ellipse(o.x, o.y, 24, 12, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (o.type === 'photo') {
          ctx.fillStyle = 'rgba(255,253,248,0.94)';
          ctx.beginPath(); ctx.arc(o.x, o.y, 16, 0, Math.PI * 2); ctx.fill();
          ctx.font = '17px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('📸', o.x, o.y + 6);
        } else {
          ctx.fillStyle = 'rgba(25, 48, 82, 0.58)';
          ctx.beginPath(); ctx.arc(o.x, o.y, 18, 0, Math.PI * 2); ctx.fill();
          ctx.font = '16px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('💨', o.x, o.y + 5);
        }
        ctx.restore();
      });

      // 玩家滑翔伞
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(dir * 0.16);
      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(0, -12, 28, Math.PI, 0, false); ctx.quadraticCurveTo(0, -18, -28, -12); ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath(); ctx.arc(0, -12, 15, Math.PI, 0, false); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.88)'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-20, -12); ctx.lineTo(0, 10); ctx.moveTo(20, -12); ctx.lineTo(0, 10); ctx.stroke();
      ctx.fillStyle = '#B57C4C'; ctx.beginPath(); ctx.arc(0, 11, 6.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F2994A'; ctx.beginPath(); ctx.arc(0, 4, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 开局 2.6 秒视觉手势引导
      if (elapsed < 2.6) {
        const pulse = 0.75 + Math.sin(elapsed * 8) * 0.25;
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.fillStyle = 'rgba(25, 45, 58, 0.65)';
        ctx.beginPath(); ctx.roundRect(W / 2 - 110, 14, 220, 30, 15); ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 13px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('◀ 左右点击穿 🌀 拍 📸 避 💨 ▶', W / 2, 34);
        ctx.restore();
      }

      // 飘字反馈
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 30 * dt;
        p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 14px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      if (elapsed >= duration) {
        cleanup();
        const totalHits = ringsHit + photosHit;
        const grade = totalHits >= 4 && gustHit <= 1 ? 'SSR' : 'S';
        const score = Math.round((190 + ringsHit * 35 + photosHit * 50 - gustHit * 20) * (hasCamera ? 1.25 : 1));
        onFinish({
          grade,
          score: Math.max(120, score),
          mood: grade === 'SSR' ? 35 : 22,
          energy: -10 - gustHit * 3,
          photo: {
            id: 'tr_paraglide',
            title: grade === 'SSR' ? '死海果冻蓝(SSR)' : '1969m 死海滑翔伞',
            image: 'assets/scene_fethiye.jpg',
            palette: ['#1B7EA8', '#29B6B0', '#F7E3B5'],
            icon: '🪂',
            caption: `穿环 ${ringsHit} 次 · 航拍 ${photosHit} 组果冻海`,
          },
          summary:
            grade === 'SSR'
              ? `平稳降落白沙滩！1969m 高空定格绝美果冻蓝礁湖大片！`
              : `顺风着陆死海海滩，体验了世界前三的滑翔伞圣地！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  return { runBalloonGame, runParaglideGame };
})();
