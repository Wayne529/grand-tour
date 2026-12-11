// ============================================================
// 土耳其特色景点互动小游戏模块
// 1. 卡帕多奇亚热气球：控火升空保持在「黄金日出拍摄带」
// 2. 费特希耶死海滑翔伞：1969m 迎风左右滑翔穿环抓拍果冻海
// ============================================================

window.AttractionMiniGames = (() => {
  // ---------------- 1. 热气球控火升空小游戏 ----------------
  function runBalloonGame(container, { hasJacket, hasCamera, sfx, onFinish }) {
    container.innerHTML = `
      <div class="mg-wrap">
        <div class="mg-head">
          <span>🎈 格雷梅日出热气球 · 控火飞行</span>
          <span id="mg-timer" class="mg-timer">11.0s</span>
        </div>
        <div class="mg-canvas-box">
          <canvas id="mg-canvas" width="340" height="168"></canvas>
          <div class="mg-hud-pill" id="mg-score-pill">拍摄稳定度 0%</div>
        </div>
        <div class="mg-hint">
          ${hasJacket ? '🧥 防风冲锋衣生效：高空气流更稳！' : '提示：长按下方按钮喷火上升，松开缓降，尽量待在金色光带内！'}
        </div>
        <button id="mg-fire-btn" class="mg-action-btn fire">🔥 按住喷火上升（松开缓降）</button>
      </div>
    `;

    const canvas = container.querySelector('#mg-canvas');
    const ctx = canvas.getContext('2d');
    const timerEl = container.querySelector('#mg-timer');
    const pillEl = container.querySelector('#mg-score-pill');
    const fireBtn = container.querySelector('#mg-fire-btn');

    const W = 340, H = 168;
    let firing = false;
    let y = H * 0.56;
    let vy = 0;
    let elapsed = 0;
    const duration = 11.0;
    let inZoneTime = 0;
    let starsCollected = 0;
    let stopped = false;

    const stars = [
      { x: 160, y: 68, taken: false },
      { x: 255, y: 92, taken: false },
      { x: 350, y: 58, taken: false },
      { x: 455, y: 84, taken: false },
      { x: 555, y: 64, taken: false },
    ];

    const startFire = (e) => {
      if (e) e.preventDefault();
      firing = true;
      fireBtn.classList.add('pressed');
      if (sfx) sfx.tone(240, 0.07, 'triangle', 0.05);
    };
    const endFire = () => {
      firing = false;
      fireBtn.classList.remove('pressed');
    };

    fireBtn.addEventListener('mousedown', startFire);
    fireBtn.addEventListener('touchstart', startFire, { passive: false });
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

      // 物理更新（有冲锋衣时乱流干扰更小）
      const gravity = 135;
      const lift = firing ? -260 : 0;
      const windNoise = Math.sin(elapsed * 3.2) * (hasJacket ? 14 : 32);
      vy += (gravity + lift + windNoise) * dt;
      vy = Math.max(-110, Math.min(110, vy));
      y += vy * dt;
      if (y < 24) { y = 24; vy = 0; }
      if (y > H - 30) { y = H - 30; vy = 0; }

      // 黄金拍摄高度带（柔和上下波动）
      const bandCenter = H * 0.44 + Math.sin(elapsed * 1.1) * 22;
      const bandHalf = hasJacket ? 28 : 23;
      const isInBand = Math.abs(y - bandCenter) <= bandHalf;
      if (isInBand) inZoneTime += dt;

      // 移动空中星光镜头
      const bx = 82;
      stars.forEach((s) => {
        s.x -= 48 * dt;
        if (!s.taken && Math.hypot(s.x - bx, s.y - y) < 24) {
          s.taken = true;
          starsCollected++;
          if (sfx) sfx.shutter();
        }
      });

      const pct = Math.min(100, Math.round((inZoneTime / (duration * 0.72)) * 100));
      pillEl.textContent = `拍摄稳定度 ${pct}% · ✨×${starsCollected}`;

      // 绘制卡帕多奇亚日出画布
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#5E548E');
      grad.addColorStop(0.5, '#E07A5F');
      grad.addColorStop(1, '#F2CC8F');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 朝阳
      ctx.fillStyle = 'rgba(255, 241, 184, 0.9)';
      ctx.beginPath();
      ctx.arc(W * 0.82, H * 0.64, 24, 0, Math.PI * 2);
      ctx.fill();

      // 远景热气球剪影
      [
        [145, 52, 8], [215, 38, 6], [285, 62, 10], [315, 42, 7],
      ].forEach(([ox, oy, or], idx) => {
        const dx = ((ox - elapsed * 8) % (W + 40) + W + 40) % (W + 40) - 20;
        const dy = oy + Math.sin(elapsed * 2 + idx) * 3;
        ctx.fillStyle = idx % 2 === 0 ? 'rgba(224,90,71,0.55)' : 'rgba(255,248,231,0.5)';
        ctx.beginPath();
        ctx.arc(dx, dy, or, 0, Math.PI * 2);
        ctx.fill();
      });

      // 精灵烟囱山谷底部剪影
      ctx.fillStyle = '#6D4C41';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W; x += 28) {
        ctx.lineTo(x, H - 14 - ((x * 7) % 14));
      }
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 金色黄金拍摄带
      ctx.fillStyle = isInBand ? 'rgba(255, 232, 133, 0.32)' : 'rgba(255, 248, 231, 0.16)';
      ctx.fillRect(0, bandCenter - bandHalf, W, bandHalf * 2);
      ctx.strokeStyle = isInBand ? '#FFE066' : 'rgba(255,248,231,0.45)';
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, bandCenter - bandHalf);
      ctx.lineTo(W, bandCenter - bandHalf);
      ctx.moveTo(0, bandCenter + bandHalf);
      ctx.lineTo(W, bandCenter + bandHalf);
      ctx.stroke();
      ctx.setLineDash([]);

      // 空中拍照星点
      stars.forEach((s) => {
        if (s.taken) return;
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.font = '12px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('📸', s.x, s.y + 4);
      });

      // 玩家热气球（阿豚在吊篮里）
      ctx.save();
      ctx.translate(bx, y);
      if (firing) {
        ctx.fillStyle = '#FF9F1C';
        ctx.beginPath();
        ctx.moveTo(-4, 15);
        ctx.lineTo(4, 15);
        ctx.lineTo(0, 23 + Math.random() * 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath();
      ctx.ellipse(0, 0, 6.5, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      // 吊篮 + 阿豚头
      ctx.strokeStyle = '#4E342E';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5, 14); ctx.lineTo(-4, 21);
      ctx.moveTo(5, 14); ctx.lineTo(4, 21);
      ctx.stroke();
      ctx.fillStyle = '#8D6E63';
      ctx.fillRect(-6, 21, 12, 8);
      ctx.fillStyle = '#B57C4C';
      ctx.beginPath();
      ctx.arc(0, 20, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (elapsed >= duration) {
        cleanup();
        const grade = pct >= 70 || starsCollected >= 3 ? 'SSR' : 'S';
        const score = Math.round((180 + pct * 1.4 + starsCollected * 35) * (hasCamera ? 1.25 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 32 : 20,
          energy: hasJacket ? -6 : -14,
          photo: {
            id: 'tr_balloon',
            title: grade === 'SSR' ? '卡帕百球日出(SSR)' : '格雷梅热气球日出',
            palette: ['#E07A5F', '#F2CC8F', '#5E548E'],
            icon: '🎈',
            caption: `清晨 05:15 升空，稳定度 ${pct}%，抓拍 ${starsCollected} 组绝美镜头`,
          },
          summary:
            grade === 'SSR'
              ? `太稳了！你精准控火停留在黄金日出高度带（稳定度 ${pct}%），拍下百只热气球与精灵烟囱同框的封神大片！${hasCamera ? '（相机加成 +25%！）' : ''}`
              : `顺利完成卡帕多奇亚热气球日出首飞（稳定度 ${pct}%）！落地还喝到了机长颁发的无酒精香槟庆祝！`,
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
          <span>🪂 巴巴达格 1969m · 死海滑翔伞</span>
          <span id="mg-alt" class="mg-timer">海拔 1969m</span>
        </div>
        <div class="mg-canvas-box">
          <canvas id="mg-canvas" width="340" height="168"></canvas>
          <div class="mg-hud-pill" id="mg-score-pill">穿环 0 · 航拍 0</div>
        </div>
        <div class="mg-hint">
          左右操控滑翔伞穿越 🌀 气流环与 📸 航拍点，避开 💨 乱流阵风！
        </div>
        <div class="mg-dual-btns">
          <button id="mg-left-btn" class="mg-action-btn steer">◀ 向左迎风</button>
          <button id="mg-right-btn" class="mg-action-btn steer">向右迎风 ▶</button>
        </div>
      </div>
    `;

    const canvas = container.querySelector('#mg-canvas');
    const ctx = canvas.getContext('2d');
    const altEl = container.querySelector('#mg-alt');
    const pillEl = container.querySelector('#mg-score-pill');
    const leftBtn = container.querySelector('#mg-left-btn');
    const rightBtn = container.querySelector('#mg-right-btn');

    const W = 340, H = 168;
    let px = W / 2;
    let dir = 0; // -1 left, 1 right
    let elapsed = 0;
    const duration = 12.0;
    let ringsHit = 0;
    let photosHit = 0;
    let gustHit = 0;
    let stopped = false;

    // 预生成空中目标（气流环、航拍点、乱流）
    const objects = [
      { type: 'ring', x: 110, y: -20 },
      { type: 'photo', x: 220, y: -75 },
      { type: 'gust', x: 160, y: -125 },
      { type: 'ring', x: 250, y: -175 },
      { type: 'photo', x: 95, y: -230 },
      { type: 'gust', x: 215, y: -280 },
      { type: 'ring', x: 155, y: -335 },
      { type: 'photo', x: 245, y: -395 },
      { type: 'gust', x: 115, y: -445 },
      { type: 'ring', x: 180, y: -505 },
    ].map((o) => ({ ...o, done: false }));

    const setLeft = (e) => { if (e) e.preventDefault(); dir = -1; leftBtn.classList.add('pressed'); };
    const setRight = (e) => { if (e) e.preventDefault(); dir = 1; rightBtn.classList.add('pressed'); };
    const stopDir = () => { dir = 0; leftBtn.classList.remove('pressed'); rightBtn.classList.remove('pressed'); };

    leftBtn.addEventListener('mousedown', setLeft);
    leftBtn.addEventListener('touchstart', setLeft, { passive: false });
    rightBtn.addEventListener('mousedown', setRight);
    rightBtn.addEventListener('touchstart', setRight, { passive: false });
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
      altEl.textContent = `海拔 ${alt}m`;

      const steerSpeed = hasJacket ? 195 : 155;
      px += dir * steerSpeed * dt;
      px = Math.max(26, Math.min(W - 26, px));
      const py = H - 36;

      // 向下卷动目标
      objects.forEach((o) => {
        o.y += 52 * dt;
        if (!o.done && Math.hypot(o.x - px, o.y - py) < 26) {
          o.done = true;
          if (o.type === 'ring') {
            ringsHit++;
            if (sfx) sfx.pack();
          } else if (o.type === 'photo') {
            photosHit++;
            if (sfx) sfx.shutter();
          } else if (o.type === 'gust') {
            gustHit++;
            if (sfx) sfx.tone(170, 0.1, 'sawtooth', 0.05);
          }
        }
      });

      pillEl.textContent = `🌀×${ringsHit} · 📸×${photosHit}${gustHit ? ` · 乱流×${gustHit}` : ''}`;

      // 绘制俯瞰死海果冻蓝海湾
      const sea = ctx.createLinearGradient(0, 0, W, H);
      sea.addColorStop(0, '#1B7EA8');
      sea.addColorStop(0.55, '#29B6B0');
      sea.addColorStop(1, '#7CE0D3');
      ctx.fillStyle = sea;
      ctx.fillRect(0, 0, W, H);

      // 标志性死海白色沙滩月牙嘴（Ölüdeniz 沙舌）
      ctx.fillStyle = '#F7E3B5';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.quadraticCurveTo(W * 0.25, H - 44, W * 0.52, H - 16);
      ctx.quadraticCurveTo(W * 0.78, H + 6, W, H - 22);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 海浪纹路
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const wy = ((elapsed * 32 + i * 32) % (H + 20)) - 10;
        ctx.beginPath();
        ctx.moveTo(20 + i * 45, wy);
        ctx.lineTo(54 + i * 45, wy);
        ctx.stroke();
      }

      // 绘制气流环 / 航拍点 / 乱流
      objects.forEach((o) => {
        if (o.done || o.y < -20 || o.y > H + 20) return;
        ctx.save();
        if (o.type === 'ring') {
          ctx.strokeStyle = '#FFF3B0';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(o.x, o.y, 18, 9, 0, 0, Math.PI * 2);
          ctx.stroke();
        } else if (o.type === 'photo') {
          ctx.fillStyle = 'rgba(255,253,248,0.92)';
          ctx.beginPath();
          ctx.arc(o.x, o.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('📸', o.x, o.y + 5);
        } else {
          ctx.fillStyle = 'rgba(30, 58, 95, 0.55)';
          ctx.beginPath();
          ctx.arc(o.x, o.y, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.font = '13px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('💨', o.x, o.y + 4);
        }
        ctx.restore();
      });

      // 绘制玩家滑翔伞
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(dir * 0.16);
      // 伞翼
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(0, -10, 22, Math.PI, 0, false);
      ctx.quadraticCurveTo(0, -15, -22, -10);
      ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath();
      ctx.arc(0, -10, 12, Math.PI, 0, false);
      ctx.fill();
      // 伞绳 + 阿豚
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-16, -10); ctx.lineTo(0, 8);
      ctx.moveTo(16, -10); ctx.lineTo(0, 8);
      ctx.stroke();
      ctx.fillStyle = '#B57C4C';
      ctx.beginPath();
      ctx.arc(0, 9, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F2994A';
      ctx.beginPath();
      ctx.arc(0, 3.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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
            title: grade === 'SSR' ? '死海果冻蓝航拍(SSR)' : '1969m 死海滑翔伞',
            palette: ['#1B7EA8', '#29B6B0', '#F7E3B5'],
            icon: '🪂',
            caption: `从 1969m 纵身跃入果冻海，穿环 ${ringsHit} 次 · 航拍 ${photosHit} 组`,
          },
          summary:
            grade === 'SSR'
              ? `平稳降落在死海白沙滩！你在 1969 米高空顺着地中海上升气流拍下绝美果冻蓝礁湖！${hasCamera ? '（运动相机加成 +25%！）' : ''}`
              : `稳稳降落死海海滩！微风拂面、肾上腺素飙升，不愧是世界前三的滑翔伞圣地！`,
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
