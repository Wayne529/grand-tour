// ============================================================
// 土耳其特色景点全屏沉浸式互动小游戏（100vw × 100dvh 高清全屏渲染）
// 1. 卡帕多奇亚热气球：全屏控火日出飞行
// 2. 费特希耶死海滑翔伞：全屏 1969m 迎风滑翔航拍（支持拖动/按键/触控）
// ============================================================

window.AttractionMiniGames = (() => {
  // ---------------- 1. 热气球全屏控火升空 ----------------
  function runBalloonGame(overlay, { hasJacket, hasCamera, sfx, onFinish }) {
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🎈 卡帕多奇亚 · 百球日出</div>
          <div id="mg-score-pill" class="mg-pill-glass">稳定度 0% · 📸×0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">12.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">${hasJacket ? '🧥 防风冲锋衣生效 · 高空气流更稳' : '按住屏幕任意处 / 空格键 / 下方按钮喷火上升'}</div>
          <button id="mg-fire-btn" class="mg-action-btn fire">🔥 长按喷火上升 · 松开缓降</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const ctx = canvas.getContext('2d');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const fireBtn = overlay.querySelector('#mg-fire-btn');

    let W = window.innerWidth;
    let H = window.innerHeight;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let firing = false;
    let y = H * 0.54;
    let vy = 0;
    let elapsed = 0;
    const duration = 12.0;
    let inZoneTime = 0;
    let starsCollected = 0;
    let stopped = false;
    const popups = [];
    const sparkles = [];

    // 动态根据屏幕宽度铺开 6 组空中日出拍照点
    const stars = Array.from({ length: 6 }, (_, i) => ({
      x: W * (0.48 + i * 0.34),
      yFrac: [0.42, 0.54, 0.36, 0.50, 0.38, 0.48][i],
      taken: false,
    }));

    // 远景热气球群
    const bgBalloons = [
      { xf: 0.16, yf: 0.30, r: 22, c1: '#E05A47', c2: '#F6C85F', spd: 12 },
      { xf: 0.34, yf: 0.22, r: 16, c1: '#2E86C1', c2: '#FFF8E7', spd: 9 },
      { xf: 0.54, yf: 0.34, r: 26, c1: '#F2994A', c2: '#E74C3C', spd: 14 },
      { xf: 0.70, yf: 0.20, r: 14, c1: '#48C9B0', c2: '#FFF8E7', spd: 8 },
      { xf: 0.84, yf: 0.32, r: 20, c1: '#9B59B6', c2: '#F8C471', spd: 11 },
      { xf: 0.94, yf: 0.25, r: 15, c1: '#E87A5D', c2: '#FFE599', spd: 10 },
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

    fireBtn.addEventListener('pointerdown', startFire);
    canvas.addEventListener('pointerdown', startFire);
    window.addEventListener('pointerup', endFire);
    window.addEventListener('pointercancel', endFire);
    window.addEventListener('resize', resize);

    const onKeyDown = (e) => { if (e.code === 'Space') startFire(e); };
    const onKeyUp = (e) => { if (e.code === 'Space') endFire(); };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('pointerup', endFire);
      window.removeEventListener('pointercancel', endFire);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;

      // 按屏幕高度自适应的平滑物理
      const scaleH = Math.max(0.75, H / 520);
      const gravity = 220 * scaleH;
      const lift = firing ? -450 * scaleH : 0;
      const windNoise = Math.sin(elapsed * 3.1) * (hasJacket ? 22 : 52) * scaleH;
      vy += (gravity + lift + windNoise) * dt;
      vy = Math.max(-210 * scaleH, Math.min(210 * scaleH, vy));
      y += vy * dt;
      const topLim = 84;
      const botLim = H - 120;
      if (y < topLim) { y = topLim; vy = 0; }
      if (y > botLim) { y = botLim; vy = 0; }

      const bandCenter = H * 0.44 + Math.sin(elapsed * 1.05) * (H * 0.09);
      const bandHalf = Math.max(44, H * (hasJacket ? 0.115 : 0.095));
      const isInBand = Math.abs(y - bandCenter) <= bandHalf;
      if (isInBand) inZoneTime += dt;

      const bx = Math.min(W * 0.26, 220);
      const scrollSpd = Math.max(115, W * 0.16);
      stars.forEach((s) => {
        s.x -= scrollSpd * dt;
        const sy = s.yFrac * H;
        if (!s.taken && Math.hypot(s.x - bx, sy - y) < 46) {
          s.taken = true;
          starsCollected++;
          popups.push({ x: bx + 26, y: y - 24, text: '+1 📸 绝美日出!', life: 1.0 });
          for (let k = 0; k < 10; k++) {
            const ang = (Math.PI * 2 * k) / 10;
            sparkles.push({ x: s.x, y: sy, vx: Math.cos(ang) * 90, vy: Math.sin(ang) * 90, life: 0.55 });
          }
          if (sfx) sfx.shutter();
        }
      });

      const pct = Math.min(100, Math.round((inZoneTime / (duration * 0.68)) * 100));
      pillEl.textContent = `稳定度 ${pct}% · 📸×${starsCollected}`;

      // 1. 全屏日出渐变天空
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#4E4376');
      grad.addColorStop(0.45, '#DF7A5E');
      grad.addColorStop(0.82, '#F7CE8B');
      grad.addColorStop(1, '#FFF1C9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 朝日与光晕
      const sunX = W * 0.80, sunY = H * 0.56;
      const sunR = Math.min(W, H) * 0.09;
      ctx.fillStyle = 'rgba(255, 245, 195, 0.92)';
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 245, 195, 0.22)';
      ctx.beginPath(); ctx.arc(sunX, sunY, sunR * 1.7, 0, Math.PI * 2); ctx.fill();

      // 2. 满天远景热气球群
      bgBalloons.forEach((b, idx) => {
        const dx = ((b.xf * W - elapsed * b.spd) % (W + 80) + (W + 80)) % (W + 80) - 40;
        const dy = b.yf * H + Math.sin(elapsed * 1.8 + idx) * 8;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = b.c1;
        ctx.beginPath(); ctx.arc(dx, dy, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.c2;
        ctx.beginPath(); ctx.ellipse(dx, dy, b.r * 0.42, b.r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#5D4037';
        ctx.fillRect(dx - b.r * 0.22, dy + b.r + 3, b.r * 0.44, b.r * 0.3);
        ctx.restore();
      });

      // 3. 远山与精灵烟囱峡谷剪影
      ctx.fillStyle = '#9D5C45';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 60; x += 60) {
        ctx.lineTo(x, H * 0.78 + Math.sin((x + elapsed * 18) * 0.008) * 26);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      ctx.fillStyle = '#6D3E2E';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 44; x += 44) {
        const chimney = ((Math.floor((x + elapsed * 32) / 44) * 19) % 34);
        ctx.lineTo(x, H * 0.86 - chimney);
      }
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // 4. 全屏金色日出最佳拍摄高度带
      ctx.fillStyle = isInBand ? 'rgba(255, 236, 145, 0.28)' : 'rgba(255, 248, 231, 0.12)';
      ctx.fillRect(0, bandCenter - bandHalf, W, bandHalf * 2);
      ctx.strokeStyle = isInBand ? '#FFE066' : 'rgba(255,248,231,0.45)';
      ctx.setLineDash([10, 7]);
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(0, bandCenter - bandHalf); ctx.lineTo(W, bandCenter - bandHalf);
      ctx.moveTo(0, bandCenter + bandHalf); ctx.lineTo(W, bandCenter + bandHalf);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = isInBand ? '#FFF9C4' : 'rgba(255,248,231,0.82)';
      ctx.font = 'bold 15px "PingFang SC", sans-serif';
      ctx.fillText(isInBand ? '✨ 完美日出机位！保持高度' : '▲ 金色日出拍摄高度带 ▼', W - 210, bandCenter + 5);

      // 5. 空中相机抓拍星点
      stars.forEach((s) => {
        if (s.taken) return;
        const sy = s.yFrac * H;
        const pulse = 20 + Math.sin(elapsed * 6 + s.x) * 3;
        ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
        ctx.beginPath(); ctx.arc(s.x, sy, pulse + 8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFF7CC';
        ctx.beginPath(); ctx.arc(s.x, sy, pulse, 0, Math.PI * 2); ctx.fill();
        ctx.font = '22px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📸', s.x, sy + 8);
        ctx.textAlign = 'left';
      });

      // 6. 主角大热气球（阿豚在吊篮里）
      ctx.save();
      ctx.translate(bx, y);
      const bScale = Math.max(1.1, Math.min(1.55, H / 500));
      ctx.scale(bScale, bScale);
      if (firing) {
        ctx.fillStyle = '#FF9F1C';
        ctx.beginPath();
        ctx.moveTo(-7, 25); ctx.lineTo(7, 25); ctx.lineTo(0, 44 + Math.random() * 10);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.moveTo(-3.5, 25); ctx.lineTo(3.5, 25); ctx.lineTo(0, 35);
        ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#E05A47';
      ctx.strokeStyle = '#5D2A1E';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-9, 24); ctx.lineTo(-7, 36); ctx.moveTo(9, 24); ctx.lineTo(7, 36); ctx.stroke();
      ctx.fillStyle = '#8D6E63'; ctx.fillRect(-10, 36, 20, 14);
      // 阿豚与头顶橘子
      ctx.fillStyle = '#B57C4C'; ctx.beginPath(); ctx.arc(0, 34, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F2994A'; ctx.beginPath(); ctx.arc(0, 28, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 粒子与飘字
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
        if (sp.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(255, 243, 176, ${sp.life * 1.8})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 38 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = '#FFF9C4';
        ctx.font = 'bold 18px "PingFang SC", sans-serif';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      if (elapsed >= duration) {
        cleanup();
        const grade = pct >= 65 || starsCollected >= 3 ? 'SSR' : 'S';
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
              ? `控火超稳（${pct}%）！全屏定格百球与精灵烟囱同框的 SSR 封神大片！`
              : `顺利完成卡帕热气球首飞（${pct}%），落地干杯庆祝！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ---------------- 2. 费特希耶死海全屏滑翔伞 ----------------
  function runParaglideGame(overlay, { hasJacket, hasCamera, sfx, onFinish }) {
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🪂 费特希耶死海 · 滑翔航拍</div>
          <div id="mg-score-pill" class="mg-pill-glass">🌀×0 · 📸×0</div>
          <div id="mg-alt" class="mg-pill-glass mg-pill-timer">1969m</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">直接左右拖动画面 / 点下方按钮 / 键盘方向键，穿 🌀 拍 📸 避 💨</div>
          <div class="mg-dual-btns">
            <button id="mg-left-btn" class="mg-action-btn steer">◀ 向左滑翔</button>
            <button id="mg-right-btn" class="mg-action-btn steer">向右滑翔 ▶</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const ctx = canvas.getContext('2d');
    const altEl = overlay.querySelector('#mg-alt');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const leftBtn = overlay.querySelector('#mg-left-btn');
    const rightBtn = overlay.querySelector('#mg-right-btn');

    let W = window.innerWidth;
    let H = window.innerHeight;
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth;
      H = window.innerHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();

    let px = W / 2;
    let targetX = null;
    let dir = 0;
    let elapsed = 0;
    const duration = 12.5;
    let ringsHit = 0;
    let photosHit = 0;
    let gustHit = 0;
    let stopped = false;
    const popups = [];

    const objects = [
      { type: 'ring', xf: 0.32, y: -40 },
      { type: 'photo', xf: 0.66, y: -140 },
      { type: 'gust', xf: 0.48, y: -240 },
      { type: 'ring', xf: 0.74, y: -350 },
      { type: 'photo', xf: 0.28, y: -460 },
      { type: 'gust', xf: 0.62, y: -570 },
      { type: 'ring', xf: 0.44, y: -680 },
      { type: 'photo', xf: 0.72, y: -790 },
      { type: 'gust', xf: 0.34, y: -900 },
      { type: 'ring', xf: 0.54, y: -1020 },
      { type: 'photo', xf: 0.42, y: -1140 },
    ].map((o) => ({ ...o, done: false }));

    const setLeft = (e) => { if (e) e.preventDefault(); targetX = null; dir = -1; leftBtn.classList.add('pressed'); };
    const setRight = (e) => { if (e) e.preventDefault(); targetX = null; dir = 1; rightBtn.classList.add('pressed'); };
    const stopDir = () => { dir = 0; targetX = null; leftBtn.classList.remove('pressed'); rightBtn.classList.remove('pressed'); };

    leftBtn.addEventListener('pointerdown', setLeft);
    rightBtn.addEventListener('pointerdown', setRight);

    // 支持直接在全屏画布上手指/鼠标平滑拖动滑翔伞！
    let pointerActive = false;
    const onCanvasDown = (e) => { pointerActive = true; targetX = e.clientX; };
    const onCanvasMove = (e) => { if (pointerActive) targetX = e.clientX; };
    const onPointerUp = () => { pointerActive = false; stopDir(); };

    canvas.addEventListener('pointerdown', onCanvasDown);
    window.addEventListener('pointermove', onCanvasMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('resize', resize);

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
      window.removeEventListener('pointermove', onCanvasMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const alt = Math.max(0, Math.round(1969 * (1 - elapsed / duration)));
      altEl.textContent = `${alt}m`;

      const steerSpeed = (hasJacket ? 460 : 380) * Math.max(0.85, W / 650);
      let visualTilt = dir * 0.18;
      if (targetX !== null) {
        const diff = targetX - px;
        const step = Math.sign(diff) * Math.min(Math.abs(diff), steerSpeed * 1.35 * dt);
        px += step;
        visualTilt = Math.max(-0.24, Math.min(0.24, diff * 0.002));
      } else {
        px += dir * steerSpeed * dt;
      }
      px = Math.max(48, Math.min(W - 48, px));
      const py = H - 155;

      const fallSpd = Math.max(115, H * 0.2);
      objects.forEach((o) => {
        o.y += fallSpd * dt;
        const ox = o.xf * W;
        if (!o.done && Math.hypot(ox - px, o.y - py) < 52) {
          o.done = true;
          if (o.type === 'ring') {
            ringsHit++;
            popups.push({ x: px, y: py - 38, text: '🌀 顺风拉升!', color: '#FFF3B0', life: 0.95 });
            if (sfx) sfx.pack();
          } else if (o.type === 'photo') {
            photosHit++;
            popups.push({ x: px, y: py - 38, text: '📸 果冻海航拍!', color: '#FFFDF8', life: 0.95 });
            if (sfx) sfx.shutter();
          } else if (o.type === 'gust') {
            gustHit++;
            popups.push({ x: px, y: py - 38, text: '💨 阵风扰动', color: '#FFCDD2', life: 0.95 });
            if (sfx) sfx.tone(170, 0.1, 'sawtooth', 0.05);
          }
        }
      });

      pillEl.textContent = `🌀×${ringsHit} · 📸×${photosHit}${gustHit ? ` · 💨×${gustHit}` : ''}`;

      // 1. 全屏土耳其果冻蓝死海俯瞰
      const sea = ctx.createLinearGradient(0, 0, W, H);
      sea.addColorStop(0, '#136D99');
      sea.addColorStop(0.5, '#1FB5AF');
      sea.addColorStop(1, '#7CE6D7');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, W, H);

      // 两侧绿松青山悬崖轮廓
      ctx.fillStyle = '#4E7D5B';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(W * 0.11, 0);
      ctx.quadraticCurveTo(W * 0.05, H * 0.45, W * 0.13, H);
      ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

      ctx.beginPath();
      ctx.moveTo(W, 0); ctx.lineTo(W * 0.91, 0);
      ctx.quadraticCurveTo(W * 0.96, H * 0.48, W * 0.89, H);
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();

      // 标志性死海月牙白沙滩（随海拔降低缓缓放大逼近！）
      const beachLift = (elapsed / duration) * 55;
      ctx.fillStyle = '#F7E3B5';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.quadraticCurveTo(W * 0.25, H - 110 - beachLift, W * 0.52, H - 56 - beachLift);
      ctx.quadraticCurveTo(W * 0.78, H - 10 - beachLift, W, H - 72 - beachLift);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 海面波纹
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) {
        const wy = ((elapsed * 55 + i * (H / 10)) % (H + 40)) - 20;
        const wx = W * 0.15 + ((i * 137) % Math.max(200, W * 0.7));
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 42, wy); ctx.stroke();
      }

      // 2. 空中气流环 / 航拍点 / 乱流
      objects.forEach((o) => {
        if (o.done || o.y < -40 || o.y > H + 40) return;
        const ox = o.xf * W;
        ctx.save();
        if (o.type === 'ring') {
          ctx.strokeStyle = '#FFF3B0'; ctx.lineWidth = 4.5;
          ctx.beginPath(); ctx.ellipse(ox, o.y, 38, 18, 0, 0, Math.PI * 2); ctx.stroke();
          ctx.strokeStyle = 'rgba(255,243,176,0.35)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(ox, o.y, 46, 23, 0, 0, Math.PI * 2); ctx.stroke();
        } else if (o.type === 'photo') {
          ctx.fillStyle = 'rgba(255,253,248,0.95)';
          ctx.beginPath(); ctx.arc(ox, o.y, 24, 0, Math.PI * 2); ctx.fill();
          ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('📸', ox, o.y + 8);
        } else {
          ctx.fillStyle = 'rgba(25, 48, 82, 0.62)';
          ctx.beginPath(); ctx.arc(ox, o.y, 26, 0, Math.PI * 2); ctx.fill();
          ctx.font = '24px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText('💨', ox, o.y + 8);
        }
        ctx.restore();
      });

      // 3. 主角大滑翔伞
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(visualTilt);
      const gScale = Math.max(1.15, Math.min(1.55, W / 650));
      ctx.scale(gScale, gScale);
      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(0, -16, 38, Math.PI, 0, false); ctx.quadraticCurveTo(0, -25, -38, -16); ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath(); ctx.arc(0, -16, 20, Math.PI, 0, false); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-28, -16); ctx.lineTo(0, 14);
      ctx.moveTo(28, -16); ctx.lineTo(0, 14);
      ctx.moveTo(-12, -16); ctx.lineTo(0, 14);
      ctx.moveTo(12, -16); ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.fillStyle = '#B57C4C'; ctx.beginPath(); ctx.arc(0, 16, 8.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F2994A'; ctx.beginPath(); ctx.arc(0, 6.5, 3, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 飘字反馈
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 42 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 18px "PingFang SC", sans-serif';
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
              ? `平稳降落白沙滩！1969m 全屏滑翔定格绝美果冻蓝礁湖！`
              : `顺风着陆死海白沙滩，体验了世界前三的滑翔伞圣地！`,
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
