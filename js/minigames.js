// ============================================================
// 《漫游 · Grand Tour》4 大全屏沉浸式互动玩法引擎
// 1. 🎈 卡帕热气球：控火低飞避精灵烟囱 + 黄金框主动快门连拍 + 平稳着陆
// 2. 🪂 费特希耶滑翔伞：热气流充能 + 360° 螺旋特技 + 白沙滩靶心定点降落
// 3. ♨️ 棉花堡落日：全屏复古拍立得取景框追踪对焦抓拍
// 4. 🛣️ D400 沿海公路：四驱旅行车悬崖弯道攻弯 + AWD 涡轮抓地
// ============================================================

window.AttractionMiniGames = (() => {
  function attachExitButton(overlay, onExit) {
    const topbar = overlay.querySelector('.mg-full-topbar');
    if (!topbar) return;
    const btn = document.createElement('button');
    btn.className = 'mg-exit-btn';
    btn.title = '退出小游戏';
    btn.setAttribute('aria-label', '退出小游戏');
    btn.textContent = '✕';
    btn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onExit();
    });
    topbar.appendChild(btn);
  }

  function setupFullCanvas(canvas) {
    const ctx = canvas.getContext('2d');
    const state = { w: window.innerWidth, h: window.innerHeight, ctx };
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      state.w = window.innerWidth;
      state.h = window.innerHeight;
      canvas.width = Math.round(state.w * dpr);
      canvas.height = Math.round(state.h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    return { state, resize };
  }

  // ==================== 通用复古微单/富士级相机取景器渲染器 ====================
  function drawProViewfinder(ctx, opts) {
    const {
      x,
      y,
      w,
      h,
      locked = false,
      statusText = '',
      film = 'PROVIA',
      meta = 'f/2.0  1/1000s  ISO 100',
      progress = null,
      elapsed = 0,
      dimOutside = false,
      canvasW = 0,
      canvasH = 0,
      accentColor = '#2ECC71',
    } = opts;

    const left = x - w / 2;
    const top = y - h / 2;
    const right = x + w / 2;
    const bottom = y + h / 2;
    const pulse = locked ? Math.sin(elapsed * 12) * 1.6 : 0;
    const pad = locked ? -3 + pulse : 0;
    const L = Math.min(24, Math.max(14, Math.min(w, h) * 0.16));
    const col = locked ? accentColor : 'rgba(255, 253, 248, 0.92)';

    ctx.save();

    // 1. 轻微取景窗外暗角（聚光感，让构图主体立刻跳出）
    if (dimOutside && canvasW > 0 && canvasH > 0) {
      ctx.fillStyle = 'rgba(10, 14, 18, 0.24)';
      ctx.beginPath();
      ctx.rect(0, 0, canvasW, canvasH);
      ctx.rect(left, top, w, h);
      ctx.fill('evenodd');
    }

    // 2. 三分法黄金构图九宫格（极细半透明）
    ctx.strokeStyle = locked ? 'rgba(46, 204, 113, 0.34)' : 'rgba(255, 253, 248, 0.24)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(left + w / 3, top + 6);
    ctx.lineTo(left + w / 3, bottom - 6);
    ctx.moveTo(left + (w * 2) / 3, top + 6);
    ctx.lineTo(left + (w * 2) / 3, bottom - 6);
    ctx.moveTo(left + 6, top + h / 3);
    ctx.lineTo(right - 6, top + h / 3);
    ctx.moveTo(left + 6, top + (h * 2) / 3);
    ctx.lineTo(right - 6, top + (h * 2) / 3);
    ctx.stroke();

    // 3. 精致光学 L 形四角括号（合焦时微微内收并泛柔光）
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = locked ? 3.8 : 2.6;
    ctx.lineCap = 'round';
    if (locked) {
      ctx.shadowColor = accentColor;
      ctx.shadowBlur = 12;
    }
    const bl = left - pad;
    const bt = top - pad;
    const br = right + pad;
    const bb = bottom + pad;
    ctx.beginPath();
    // 左上
    ctx.moveTo(bl, bt + L); ctx.lineTo(bl, bt); ctx.lineTo(bl + L, bt);
    // 右上
    ctx.moveTo(br - L, bt); ctx.lineTo(br, bt); ctx.lineTo(br, bt + L);
    // 左下
    ctx.moveTo(bl, bb - L); ctx.lineTo(bl, bb); ctx.lineTo(bl + L, bb);
    // 右下
    ctx.moveTo(br - L, bb); ctx.lineTo(br, bb); ctx.lineTo(br, bb - L);
    ctx.stroke();
    ctx.restore();

    // 4. 中央裂像对焦圆环 + 水平仪微刻度
    const rCenter = locked ? 15 : 19;
    ctx.strokeStyle = locked ? accentColor : 'rgba(255, 253, 248, 0.72)';
    ctx.lineWidth = locked ? 2.4 : 1.5;
    ctx.beginPath();
    ctx.arc(x, y, rCenter, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - rCenter - 9, y); ctx.lineTo(x - rCenter - 3, y);
    ctx.moveTo(x + rCenter + 3, y); ctx.lineTo(x + rCenter + 9, y);
    ctx.moveTo(x, y - rCenter - 7); ctx.lineTo(x, y - rCenter - 2);
    ctx.moveTo(x, y + rCenter + 2); ctx.lineTo(x, y + rCenter + 7);
    ctx.stroke();
    if (locked) {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. 顶部胶片模式标签 + 对焦状态胶囊（高可读深底玻璃）
    const statusLabel = statusText || (locked ? '● AF 合焦锁定 · 快按快门!' : '○ 对焦追踪中…');
    ctx.font = 'bold 11.5px "PingFang SC", sans-serif';
    const pillW = Math.max(122, ctx.measureText(statusLabel).width + 22);
    const pillY = Math.max(58, top - 30);
    ctx.fillStyle = locked ? 'rgba(22, 68, 44, 0.88)' : 'rgba(18, 24, 30, 0.68)';
    ctx.beginPath();
    ctx.roundRect(x - pillW / 2, pillY, pillW, 22, 11);
    ctx.fill();
    ctx.strokeStyle = locked ? accentColor : 'rgba(255, 253, 248, 0.32)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.fillStyle = locked ? '#D5FFE6' : '#FFFDF8';
    ctx.textAlign = 'center';
    ctx.fillText(statusLabel, x, pillY + 15);

    // 6. 可选：实时逼近/清晰度进度条（贴在取景框下沿内侧）
    if (progress !== null) {
      const clamped = Math.max(0, Math.min(1, progress));
      const barW = Math.min(w - 28, 176);
      const barX = x - barW / 2;
      const barY = bottom - 15;
      ctx.fillStyle = 'rgba(18, 24, 30, 0.55)';
      ctx.beginPath();
      ctx.roundRect(barX, barY, barW, 6, 3);
      ctx.fill();
      ctx.fillStyle = locked ? accentColor : '#FFE066';
      ctx.beginPath();
      ctx.roundRect(barX, barY, Math.max(6, barW * clamped), 6, 3);
      ctx.fill();
    }

    // 7. 底部复古相机曝光参数条（光圈 / 快门 / ISO / 胶片模拟）
    const metaText = `${film}  ·  ${meta}`;
    ctx.font = '600 10px monospace';
    const metaW = Math.min(w + 26, ctx.measureText(metaText).width + 18);
    const metaY = bottom + 8;
    ctx.fillStyle = 'rgba(16, 20, 26, 0.62)';
    ctx.beginPath();
    ctx.roundRect(x - metaW / 2, metaY, metaW, 18, 9);
    ctx.fill();
    ctx.fillStyle = locked ? '#FFE066' : 'rgba(255, 253, 248, 0.85)';
    ctx.textAlign = 'center';
    ctx.fillText(metaText, x, metaY + 12.5);

    ctx.restore();
  }

  // 快门定格后在画面上方弹出的小拍立得回放贴纸（手绘微型风景，不再用表情符号）
  function drawPolaroidSnapToast(ctx, snaps, dt, W) {
    for (let i = snaps.length - 1; i >= 0; i--) {
      const s = snaps[i];
      s.life -= dt;
      if (s.life <= 0) {
        snaps.splice(i, 1);
        continue;
      }
      const alpha = Math.min(1, s.life * 2.2);
      const enter = Math.min(1, (s.maxLife - s.life) * 7);
      const scale = 0.72 + enter * 0.28;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(W - 68, 108 + (1 - enter) * 18);
      ctx.rotate(-0.08);
      ctx.scale(scale, scale);
      ctx.shadowColor = 'rgba(0,0,0,0.32)';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.roundRect(-44, -48, 88, 96, 6);
      ctx.fill();
      ctx.shadowBlur = 0;

      // 微缩手绘风景画框
      const g = ctx.createLinearGradient(0, -40, 0, 14);
      g.addColorStop(0, s.bg || '#2F5D50');
      g.addColorStop(1, '#F6D3A5');
      ctx.fillStyle = g;
      ctx.fillRect(-36, -40, 72, 54);
      ctx.fillStyle = '#FFF7C8';
      ctx.beginPath(); ctx.arc(16, -24, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(28, 52, 58, 0.72)';
      ctx.beginPath();
      ctx.moveTo(-36, 14); ctx.lineTo(-12, -10); ctx.lineTo(8, 4); ctx.lineTo(24, -6); ctx.lineTo(36, 14);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(-22, -26, 2.2, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = '#2C2A28';
      ctx.font = 'bold 10.5px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(s.label || '已定格!', 0, 34);
      ctx.restore();
    }
  }

  // 手绘精致复古相机图标（替代热气球/取景窗中的表情符号）
  function drawMiniCameraArt(ctx, x, y, scale = 1, locked = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = locked ? '#1F3A2F' : '#262D34';
    ctx.strokeStyle = locked ? '#D5FFE6' : '#FFFDF8';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.roundRect(-15, -9, 30, 20, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = locked ? '#D5FFE6' : '#E8EDF0';
    ctx.fillRect(-14, -8, 28, 5);
    ctx.beginPath(); ctx.roundRect(-6, -13, 12, 5, 2); ctx.fill();
    ctx.fillStyle = '#18242E';
    ctx.beginPath(); ctx.arc(0, 2, 7.2, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = locked ? '#2ECC71' : '#8AD0E6';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.beginPath(); ctx.arc(-2.5, -0.5, 2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // 手绘棉花堡三大奇景目标（优雅火烈鸟 / 粉蓝落日镜池 / 蒸汽钙化温泉池）
  function drawPamukkaleSubject(ctx, id, x, y, elapsed, locked) {
    ctx.save();
    ctx.translate(x, y);
    if (id === 'flamingo') {
      // 水面涟漪
      ctx.strokeStyle = 'rgba(255,253,248,0.68)';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 22, 18 + Math.sin(elapsed * 3) * 2, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
      // 纤细单腿站立 + 弯曲另一腿
      ctx.strokeStyle = '#E8737A';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 4); ctx.lineTo(0, 21);
      ctx.moveTo(2, 4); ctx.lineTo(9, 12); ctx.lineTo(1, 14);
      ctx.stroke();
      // 优雅珊瑚粉羽毛身体与尾羽
      const bodyGrad = ctx.createLinearGradient(-16, -6, 16, 8);
      bodyGrad.addColorStop(0, '#FF9BAA');
      bodyGrad.addColorStop(0.65, '#F26B7E');
      bodyGrad.addColorStop(1, '#E04D66');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath(); ctx.ellipse(-1, 0, 15, 9, -0.12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFD1D9';
      ctx.beginPath(); ctx.ellipse(-3, -1, 9, 4.5, -0.15, 0, Math.PI * 2); ctx.fill();
      // S 形修长天鹅颈（随微风微晃）
      const sway = Math.sin(elapsed * 3.5) * 2;
      ctx.strokeStyle = '#F77E8E';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(10, -2);
      ctx.bezierCurveTo(17, -10, 4 + sway, -18, 12 + sway, -24);
      ctx.stroke();
      // 小头与黑白弯喙
      ctx.fillStyle = '#FF94A4';
      ctx.beginPath(); ctx.arc(13 + sway, -24, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath(); ctx.moveTo(17 + sway, -25); ctx.quadraticCurveTo(22 + sway, -24, 21 + sway, -20); ctx.lineTo(16 + sway, -22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#232323';
      ctx.beginPath(); ctx.moveTo(20 + sway, -22); ctx.lineTo(22 + sway, -19.5); ctx.lineTo(19 + sway, -20.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(14.5 + sway, -24.5, 1.1, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'sunset') {
      // 粉蓝落日倒影镜池
      const sg = ctx.createRadialGradient(0, -4, 4, 0, -4, 26);
      sg.addColorStop(0, '#FFF8C4');
      sg.addColorStop(0.45, '#FF9E6D');
      sg.addColorStop(1, 'rgba(242, 122, 138, 0.15)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.arc(0, -4, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF5B8';
      ctx.beginPath(); ctx.arc(0, -5, 13, 0, Math.PI * 2); ctx.fill();
      // 远山剪影 + 湖面碎金反光
      ctx.fillStyle = '#5E6B8A';
      ctx.beginPath(); ctx.moveTo(-26, 6); ctx.lineTo(-10, -2); ctx.lineTo(4, 3); ctx.lineTo(16, -3); ctx.lineTo(26, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F7C4CE';
      ctx.beginPath(); ctx.ellipse(0, 14, 24, 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFF7C8';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        const w = 16 - i * 4 + Math.sin(elapsed * 4 + i) * 2;
        ctx.beginPath(); ctx.moveTo(-w, 10 + i * 4); ctx.lineTo(w, 10 + i * 4); ctx.stroke();
      }
    } else {
      // 雪白主钙化梯田温泉池 + 袅袅热气
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#B8D4DE';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 12, 26, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6BD4E8';
      ctx.beginPath(); ctx.ellipse(0, 10, 20, 7.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.ellipse(-7, 2, 17, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8FE3F5';
      ctx.beginPath(); ctx.ellipse(-7, 1, 13, 5, 0, 0, Math.PI * 2); ctx.fill();
      // 袅袅白雾热气
      ctx.strokeStyle = locked ? 'rgba(213, 255, 230, 0.9)' : 'rgba(255, 253, 248, 0.85)';
      ctx.lineWidth = 2;
      ctx.lineCap = 'round';
      [-10, 0, 10].forEach((sx, idx) => {
        const off = Math.sin(elapsed * 3.2 + idx * 1.4) * 3;
        ctx.beginPath();
        ctx.moveTo(sx, -2);
        ctx.quadraticCurveTo(sx + off, -11, sx - off * 0.7, -20);
        ctx.stroke();
      });
    }
    ctx.restore();
  }

  // 手绘 D400 公路三大要素（地中海海景标 / 招手土耳其橘猫 / 多面棱角悬崖碎石）
  function drawD400RoadItem(ctx, type, x, y, elapsed) {
    ctx.save();
    ctx.translate(x, y);
    if (type === 'view') {
      ctx.fillStyle = '#1D7FA8';
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#47D6C8';
      ctx.beginPath(); ctx.arc(0, 4, 17, 0, Math.PI); ctx.fill();
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-12, 2); ctx.quadraticCurveTo(-6, -4, 0, 2); ctx.quadraticCurveTo(6, -4, 12, 2);
      ctx.moveTo(-9, 9); ctx.quadraticCurveTo(-3, 5, 3, 9); ctx.quadraticCurveTo(9, 5, 13, 9);
      ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(6, -9, 4.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'cat') {
      ctx.fillStyle = 'rgba(255, 248, 232, 0.92)';
      ctx.strokeStyle = '#E69B45';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 可爱土耳其橘猫耳朵与圆脸
      ctx.fillStyle = '#EE964B';
      ctx.beginPath();
      ctx.moveTo(-12, -4); ctx.lineTo(-13, -15); ctx.lineTo(-3, -10); ctx.closePath();
      ctx.moveTo(12, -4); ctx.lineTo(13, -15); ctx.lineTo(3, -10); ctx.closePath();
      ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 2, 13, 11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF3DF';
      ctx.beginPath(); ctx.ellipse(0, 6, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#262320';
      ctx.beginPath(); ctx.arc(-4.5, 0, 1.7, 0, Math.PI * 2); ctx.arc(4.5, 0, 1.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E06D7A';
      ctx.beginPath(); ctx.arc(0, 4, 1.6, 0, Math.PI * 2); ctx.fill();
      // 招手小爪
      const wave = Math.sin(elapsed * 10) * 3;
      ctx.fillStyle = '#EE964B';
      ctx.beginPath(); ctx.arc(14, -4 + wave, 4.2, 0, Math.PI * 2); ctx.fill();
    } else {
      // 多面棱角落石障碍
      ctx.fillStyle = 'rgba(20, 22, 24, 0.36)';
      ctx.beginPath(); ctx.ellipse(0, 14, 22, 7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7E7A74';
      ctx.strokeStyle = '#3F3C38';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-20, 11); ctx.lineTo(-15, -10); ctx.lineTo(-2, -17); ctx.lineTo(14, -11); ctx.lineTo(21, 9); ctx.lineTo(6, 15); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#A6A199';
      ctx.beginPath(); ctx.moveTo(-15, -10); ctx.lineTo(-2, -17); ctx.lineTo(4, -2); ctx.lineTo(-9, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#5B5752';
      ctx.beginPath(); ctx.moveTo(4, -2); ctx.lineTo(14, -11); ctx.lineTo(21, 9); ctx.lineTo(6, 15); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  }

  // 手绘藏式八辐法轮莲花浮雕（用于香格里拉转经筒筒身）
  function drawDharmaMedallion(ctx, x, y, r, scaleX) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scaleX, 1);
    ctx.strokeStyle = '#7A2714';
    ctx.fillStyle = '#FFF3B0';
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2); ctx.stroke();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.25, Math.sin(a) * r * 0.25);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.beginPath(); ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ==================== 1. 🎈 卡帕多奇亚热气球（进阶控火 + 避岩柱 + 主动快门 + 着陆） ====================
  function runBalloonGame(overlay, { hasJacket, hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🎈 卡帕热气球 · 峡谷日出</div>
          <div id="mg-score-pill" class="mg-pill-glass">📸 0 张 · 稳定 0%</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">16.0s</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">🔥 按住喷火越过精灵烟囱 · 出现金色取景框时速点 📸 快门！</div>
          <div class="mg-dual-btns balloon-controls">
            <button id="mg-fire-btn" class="mg-action-btn fire">🔥 按住喷火上升</button>
            <button id="mg-snap-btn" class="mg-action-btn snap">📸 咔嚓抓拍</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const tipEl = overlay.querySelector('#mg-tip-text');
    const fireBtn = overlay.querySelector('#mg-fire-btn');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let firing = false;
    let y = cs.h * 0.48;
    let vy = 0;
    let heat = 65; // 燃气热度（0~100）
    let elapsed = 0;
    const duration = 16.0;
    let inZoneTime = 0;
    let perfectSnaps = 0;
    let combo = 0;
    let rockHits = 0;
    let softLanded = false;
    let stopped = false;

    const popups = [];
    const sparkles = [];

    // 精灵烟囱岩柱障碍（需喷火抬高飞越）
    const chimneys = Array.from({ length: 6 }, (_, i) => ({
      x: cs.w * (0.55 + i * 0.42),
      w: 54 + (i % 3) * 14,
      hFrac: 0.24 + (i % 3) * 0.08,
      hit: false,
    }));

    // 黄金日出构图光圈（靠近时点 📸 快门即可拍出 PERFECT 大片！）
    const photoWindows = Array.from({ length: 5 }, (_, i) => ({
      x: cs.w * (0.62 + i * 0.48),
      yFrac: [0.36, 0.48, 0.32, 0.45, 0.38][i],
      snapped: false,
    }));

    const bgBalloons = [
      { xf: 0.14, yf: 0.28, r: 22, c1: '#E05A47', c2: '#F6C85F', spd: 14 },
      { xf: 0.34, yf: 0.20, r: 16, c1: '#2E86C1', c2: '#FFF8E7', spd: 10 },
      { xf: 0.54, yf: 0.31, r: 26, c1: '#F2994A', c2: '#E74C3C', spd: 15 },
      { xf: 0.72, yf: 0.19, r: 14, c1: '#48C9B0', c2: '#FFF8E7', spd: 9 },
      { xf: 0.88, yf: 0.29, r: 20, c1: '#9B59B6', c2: '#F8C471', spd: 12 },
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

    const triggerSnap = (e) => {
      if (e) e.preventDefault();
      snapBtn.classList.add('pressed');
      setTimeout(() => snapBtn.classList.remove('pressed'), 120);

      // 快门闪白
      flashEl.classList.remove('flash');
      void flashEl.offsetWidth;
      flashEl.classList.add('flash');
      if (sfx) sfx.shutter();

      const bx = Math.min(cs.w * 0.24, 210);
      let hitTarget = null;
      for (const pw of photoWindows) {
        if (pw.snapped) continue;
        const py = pw.yFrac * cs.h;
        if (Math.hypot(pw.x - bx, py - y) < 115) {
          hitTarget = pw;
          break;
        }
      }

      if (hitTarget) {
        hitTarget.snapped = true;
        perfectSnaps++;
        combo++;
        popups.push({
          x: bx + 20,
          y: y - 34,
          text: combo >= 2 ? `📸 PERFECT ×${combo} 连拍!` : '📸 绝美日出定格!',
          color: '#FFF9C4',
          life: 1.1,
        });
        for (let k = 0; k < 14; k++) {
          const ang = (Math.PI * 2 * k) / 14;
          sparkles.push({ x: bx, y, vx: Math.cos(ang) * 120, vy: Math.sin(ang) * 120, life: 0.6 });
        }
      } else {
        combo = 0;
        popups.push({ x: bx + 20, y: y - 24, text: '📷 风景小照 +1', color: '#E8F4F8', life: 0.8 });
      }
    };

    fireBtn.addEventListener('pointerdown', startFire);
    canvas.addEventListener('pointerdown', startFire);
    snapBtn.addEventListener('pointerdown', triggerSnap);
    window.addEventListener('pointerup', endFire);
    window.addEventListener('pointercancel', endFire);
    window.addEventListener('resize', resize);

    const onKeyDown = (e) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') startFire(e);
      if (e.key.toLowerCase() === 'f' || e.code === 'Enter') triggerSnap(e);
    };
    const onKeyUp = (e) => { if (e.code === 'Space' || e.code === 'ArrowUp') endFire(); };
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

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;
      const isLandingPhase = remain <= 2.6;

      if (isLandingPhase) {
        tipEl.textContent = '🛬 最后着陆阶段：松开喷火，平稳落入下方绿色草坪着陆区！';
      }

      // 燃气热度与升力物理
      if (firing && heat > 5) {
        heat = Math.max(0, heat - 28 * dt);
      } else {
        heat = Math.min(100, heat + 24 * dt);
      }

      const scaleH = Math.max(0.75, H / 520);
      const gravity = 215 * scaleH;
      const lift = firing && heat > 3 ? -455 * scaleH : 0;
      const wind = Math.sin(elapsed * 3.1) * (hasJacket ? 18 : 44) * scaleH;
      vy += (gravity + lift + wind) * dt;
      vy = Math.max(-215 * scaleH, Math.min(215 * scaleH, vy));
      y += vy * dt;
      if (y < 84) { y = 84; vy = 0; }
      if (y > H - 122) { y = H - 122; vy = 0; }

      const bx = W < 520 ? Math.max(58, W * 0.19) : Math.min(W * 0.24, 210);
      const scrollSpd = W < 520 ? Math.max(106, W * 0.28) : Math.max(135, W * 0.18);

      // 黄金日出带
      const bandCenter = isLandingPhase ? H * 0.72 : H * 0.42 + Math.sin(elapsed * 1.1) * (H * 0.08);
      const bandHalf = Math.max(46, H * (hasJacket ? 0.11 : 0.092));
      const isInBand = Math.abs(y - bandCenter) <= bandHalf;
      if (isInBand) inZoneTime += dt;

      // 岩柱碰撞检测
      chimneys.forEach((ch) => {
        ch.x -= scrollSpd * dt;
        const chTop = H - H * ch.hFrac;
        if (!ch.hit && !isLandingPhase && Math.abs(ch.x - bx) < ch.w * 0.5 + 18 && y + 36 > chTop) {
          ch.hit = true;
          rockHits++;
          vy = -160;
          popups.push({ x: bx, y: y - 20, text: '🪨 擦碰岩柱！喷火拉高!', color: '#FFCDD2', life: 1.0 });
          if (sfx) sfx.tone(150, 0.12, 'sawtooth', 0.06);
        }
      });

      // 检查是否有拍照窗口进入抓拍范围，高亮快门按钮！
      let snapReady = false;
      photoWindows.forEach((pw) => {
        pw.x -= scrollSpd * 0.92 * dt;
        const py = pw.yFrac * H;
        if (!pw.snapped && Math.hypot(pw.x - bx, py - y) < 115) {
          snapReady = true;
        }
      });
      snapBtn.classList.toggle('ready-glow', snapReady);

      const pct = Math.min(100, Math.round((inZoneTime / (duration * 0.58)) * 100));
      pillEl.textContent = `📸 ${perfectSnaps} 大片 · 稳定 ${pct}% · 🔥${Math.round(heat)}%`;

      // 绘制卡帕日出全屏场景
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#4E4376');
      grad.addColorStop(0.45, '#DF7A5E');
      grad.addColorStop(0.82, '#F7CE8B');
      grad.addColorStop(1, '#FFF1C9');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      const sunR = Math.min(W, H) * 0.09;
      ctx.fillStyle = 'rgba(255, 245, 195, 0.92)';
      ctx.beginPath(); ctx.arc(W * 0.8, H * 0.52, sunR, 0, Math.PI * 2); ctx.fill();

      bgBalloons.forEach((b, idx) => {
        const dx = ((b.xf * W - elapsed * b.spd) % (W + 80) + (W + 80)) % (W + 80) - 40;
        const dy = b.yf * H + Math.sin(elapsed * 1.8 + idx) * 8;
        ctx.save();
        ctx.globalAlpha = 0.72;
        ctx.fillStyle = b.c1; ctx.beginPath(); ctx.arc(dx, dy, b.r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = b.c2; ctx.beginPath(); ctx.ellipse(dx, dy, b.r * 0.42, b.r, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });

      // 黄金带或绿色着陆区
      ctx.fillStyle = isLandingPhase
        ? 'rgba(72, 201, 176, 0.25)'
        : isInBand ? 'rgba(255, 236, 145, 0.26)' : 'rgba(255, 248, 231, 0.1)';
      ctx.fillRect(0, bandCenter - bandHalf, W, bandHalf * 2);
      ctx.strokeStyle = isLandingPhase ? '#48C9B0' : isInBand ? '#FFE066' : 'rgba(255,248,231,0.4)';
      ctx.setLineDash([10, 7]);
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, bandCenter - bandHalf); ctx.lineTo(W, bandCenter - bandHalf);
      ctx.moveTo(0, bandCenter + bandHalf); ctx.lineTo(W, bandCenter + bandHalf);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 14px "PingFang SC", sans-serif';
      ctx.fillText(isLandingPhase ? '🛬 绿色软着陆高度区' : '✨ 黄金日出航道', W - 160, bandCenter + 5);

      // 精灵烟囱岩柱障碍
      chimneys.forEach((ch) => {
        if (ch.x < -80 || ch.x > W + 80 || isLandingPhase) return;
        const chH = H * ch.hFrac;
        const topY = H - chH;
        ctx.fillStyle = ch.hit ? '#C05A47' : '#B56F4F';
        ctx.strokeStyle = '#6B3B28';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(ch.x - ch.w * 0.55, H);
        ctx.lineTo(ch.x - ch.w * 0.28, topY + 14);
        ctx.lineTo(ch.x + ch.w * 0.28, topY + 14);
        ctx.lineTo(ch.x + ch.w * 0.55, H);
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        // 岩石蘑菇帽
        ctx.fillStyle = '#7D412C';
        ctx.beginPath();
        ctx.ellipse(ch.x, topY + 12, ch.w * 0.42, 14, 0, 0, Math.PI * 2);
        ctx.fill(); ctx.stroke();
      });

      // 黄金构图拍照窗（L 形相机对焦框 + 锁定脉冲！）
      photoWindows.forEach((pw) => {
        if (pw.snapped || pw.x < -60 || pw.x > W + 60) return;
        const py = pw.yFrac * H;
        const inRange = Math.hypot(pw.x - bx, py - y) < 115;
        ctx.save();
        const sz = inRange ? 38 : 30;
        const L = 12;
        ctx.strokeStyle = inRange ? '#2ECC71' : 'rgba(255, 253, 248, 0.85)';
        ctx.lineWidth = inRange ? 3.6 : 2.2;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pw.x - sz, py - sz + L); ctx.lineTo(pw.x - sz, py - sz); ctx.lineTo(pw.x - sz + L, py - sz);
        ctx.moveTo(pw.x + sz - L, py - sz); ctx.lineTo(pw.x + sz, py - sz); ctx.lineTo(pw.x + sz, py - sz + L);
        ctx.moveTo(pw.x - sz, py + sz - L); ctx.lineTo(pw.x - sz, py + sz); ctx.lineTo(pw.x - sz + L, py + sz);
        ctx.moveTo(pw.x + sz - L, py + sz); ctx.lineTo(pw.x + sz, py + sz); ctx.lineTo(pw.x + sz, py + sz - L);
        ctx.stroke();
        ctx.fillStyle = inRange ? 'rgba(46, 204, 113, 0.18)' : 'rgba(255, 253, 248, 0.1)';
        ctx.fillRect(pw.x - sz, py - sz, sz * 2, sz * 2);
        drawMiniCameraArt(ctx, pw.x, py, inRange ? 1.05 : 0.85, inRange);
        if (inRange) {
          ctx.fillStyle = 'rgba(20, 62, 40, 0.88)';
          ctx.beginPath(); ctx.roundRect(pw.x - 42, py - sz - 24, 84, 19, 9.5); ctx.fill();
          ctx.fillStyle = '#D5FFE6';
          ctx.font = 'bold 11px "PingFang SC", sans-serif';
          ctx.fillText('● AF锁定·拍!', pw.x, py - sz - 11);
        }
        ctx.restore();
      });

      // 主角大热气球
      ctx.save();
      ctx.translate(bx, y);
      const bScale = Math.max(1.05, Math.min(1.48, H / 520));
      ctx.scale(bScale, bScale);
      if (firing && heat > 3) {
        ctx.fillStyle = '#FF9F1C';
        ctx.beginPath(); ctx.moveTo(-7, 25); ctx.lineTo(7, 25); ctx.lineTo(0, 46 + Math.random() * 10); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath(); ctx.moveTo(-3.5, 25); ctx.lineTo(3.5, 25); ctx.lineTo(0, 36); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = '#E05A47'; ctx.strokeStyle = '#5D2A1E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F6C85F';
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 26, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-9, 24); ctx.lineTo(-7, 36); ctx.moveTo(9, 24); ctx.lineTo(7, 36); ctx.stroke();
      ctx.fillStyle = '#8D6E63'; ctx.fillRect(-10, 36, 20, 14);
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, 33, 0.44, { mode: 'head' });
      } else {
        ctx.fillStyle = '#B57C4C'; ctx.beginPath(); ctx.arc(0, 34, 5.5, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();

      // 粒子与飘字
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt; sp.y += sp.vy * dt; sp.life -= dt;
        if (sp.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.fillStyle = `rgba(255, 243, 176, ${sp.life * 1.6})`;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 4, 0, Math.PI * 2); ctx.fill();
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 40 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.4);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 17px "PingFang SC", sans-serif';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      if (elapsed >= duration) {
        softLanded = Math.abs(y - H * 0.72) <= Math.max(60, H * 0.14);
        cleanup();
        const grade = perfectSnaps >= 2 && rockHits <= 1 ? 'SSR' : 'S';
        const score = Math.round(
          (180 + pct * 1.2 + perfectSnaps * 60 + (softLanded ? 60 : 0) - rockHits * 25) * (hasCamera ? 1.25 : 1)
        );
        onFinish({
          grade,
          score: Math.max(140, score),
          mood: grade === 'SSR' ? 34 : 22,
          energy: (hasJacket ? -5 : -12) - rockHits * 3,
          photo: {
            id: 'tr_balloon',
            title: grade === 'SSR' ? '卡帕百球日出(SSR)' : '格雷梅热气球',
            image: 'assets/scene_cappadocia.svg',
            palette: ['#E07A5F', '#F2CC8F', '#5E548E'],
            icon: '🎈',
            caption: `完美快门 ×${perfectSnaps}${softLanded ? ' · 完美软着陆' : ''}`,
          },
          summary: `热气球飞行圆满结束！抓拍 ${perfectSnaps} 组日出大片${softLanded ? '，还完成了一次教科书级草坪软着陆（+60分）' : ''}！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 2. 🪂 费特希耶死海滑翔伞（半空 360° 转换视角 + 多方位绝景航拍） ====================
  function runParaglideGame(overlay, { hasJacket, hasCamera, sfx, onFinish }) {
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🪂 死海半空 · 360° 赏景</div>
          <div id="mg-score-pill" class="mg-pill-glass">已拍绝景 0 / 4</div>
          <div id="mg-alt" class="mg-pill-glass mg-pill-timer">1969m</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">👆 左右滑动画面转视角 · 上下滑动看云海/俯瞰 · 对准绝景点 📸 定格！</div>
          <div class="mg-triple-btns">
            <button id="mg-left-btn" class="mg-action-btn steer">◀ 左盘旋</button>
            <button id="mg-snap-btn" class="mg-action-btn snap">📸 航拍定格</button>
            <button id="mg-right-btn" class="mg-action-btn steer">右盘旋 ▶</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const altEl = overlay.querySelector('#mg-alt');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const tipEl = overlay.querySelector('#mg-tip-text');
    const leftBtn = overlay.querySelector('#mg-left-btn');
    const rightBtn = overlay.querySelector('#mg-right-btn');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    // 360° 真实费特希耶死海 4 大视角绝景（按真实罗盘方位角分布）
    const vistas = [
      {
        id: 'lagoon',
        angle: 115,
        pitchTarget: 0.25,
        name: '死海月牙白沙滩',
        sub: 'Ölüdeniz 标志性果冻蓝沙舌',
        icon: '🏖️',
        snapped: false,
      },
      {
        id: 'butterfly',
        angle: 205,
        pitchTarget: 0.2,
        name: '蝴蝶谷秘境峡谷',
        sub: '绝壁夹缝中的翡翠海湾',
        icon: '🦋',
        snapped: false,
      },
      {
        id: 'sailboats',
        angle: 280,
        pitchTarget: 0.1,
        name: '果冻海帆船碎金',
        sub: '地中海阳光与白帆航迹',
        icon: '⛵',
        snapped: false,
      },
      {
        id: 'babadag',
        angle: 25,
        pitchTarget: -0.1,
        name: '巴巴达格百伞齐飞',
        sub: '1969m 山脊起飞群伞壮观视角',
        icon: '🪂',
        snapped: false,
      },
    ];

    let heading = 75; // 当前朝向角度 0~360°
    let pitch = 0.12; // -0.35(仰望山脊云海) ~ +0.45(低头俯瞰海湾)
    let bankAngle = 0; // 伞翼左右倾角
    let btnDir = 0;
    let elapsed = 0;
    const duration = 22.0; // 从容赏景时间
    let snappedCount = 0;
    let stopped = false;
    const popups = [];

    function normAngle(a) {
      return ((a % 360) + 360) % 360;
    }

    function angleDiff(a, b) {
      let d = ((a - b + 540) % 360) - 180;
      return d;
    }

    // 自由手指/鼠标拖曳转换半空视角（左划右看、上下划俯仰）
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onCanvasDown = (e) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onCanvasMove = (e) => {
      if (!dragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      heading = normAngle(heading - dx * 0.28);
      pitch = Math.max(-0.32, Math.min(0.45, pitch - dy * 0.0022));
      bankAngle = Math.max(-0.22, Math.min(0.22, -dx * 0.012));
    };
    const onPointerUp = () => {
      dragging = false;
      btnDir = 0;
      leftBtn.classList.remove('pressed');
      rightBtn.classList.remove('pressed');
    };

    const setLeft = (e) => { if (e) e.preventDefault(); btnDir = -1; leftBtn.classList.add('pressed'); };
    const setRight = (e) => { if (e) e.preventDefault(); btnDir = 1; rightBtn.classList.add('pressed'); };

    function getLockedVista() {
      let best = null;
      let bestDist = 999;
      for (const v of vistas) {
        if (v.snapped) continue;
        const d = Math.abs(angleDiff(heading, v.angle));
        if (d < 24 && d < bestDist) {
          best = v;
          bestDist = d;
        }
      }
      return best;
    }

    const doSnap = (e) => {
      if (e) e.preventDefault();
      flashEl.classList.remove('flash');
      void flashEl.offsetWidth;
      flashEl.classList.add('flash');
      if (sfx) sfx.shutter();

      const locked = getLockedVista();
      if (locked) {
        locked.snapped = true;
        snappedCount++;
        popups.push({
          x: cs.w / 2,
          y: cs.h * 0.44,
          text: `✨ 已收藏视角《${locked.name}》(${snappedCount}/4)`,
          color: '#FFF9C4',
          life: 1.3,
        });
        if (sfx) setTimeout(() => sfx.pack(), 90);
        if (snappedCount >= vistas.length) {
          setTimeout(() => finishFlight(), 650);
        }
      } else {
        popups.push({
          x: cs.w / 2,
          y: cs.h * 0.48,
          text: '📷 随手拍云海！跟着罗盘 ✦ 找隐藏绝景~',
          color: '#E8F8F5',
          life: 1.0,
        });
      }
    };

    canvas.addEventListener('pointerdown', onCanvasDown);
    window.addEventListener('pointermove', onCanvasMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    leftBtn.addEventListener('pointerdown', setLeft);
    rightBtn.addEventListener('pointerdown', setRight);
    snapBtn.addEventListener('pointerdown', doSnap);
    window.addEventListener('resize', resize);

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') setLeft();
      if (e.key === 'ArrowRight' || e.key === 'd') setRight();
      if (e.key === 'ArrowUp' || e.key === 'w') pitch = Math.max(-0.32, pitch - 0.06);
      if (e.key === 'ArrowDown' || e.key === 's') pitch = Math.min(0.45, pitch + 0.06);
      if (e.code === 'Space' || e.code === 'Enter') doSnap(e);
    };
    const onKeyUp = () => { btnDir = 0; };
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

    function finishFlight() {
      if (stopped) return;
      cleanup();
      const grade = snappedCount >= 3 ? 'SSR' : 'S';
      const score = Math.round((190 + snappedCount * 85) * (hasCamera ? 1.25 : 1));
      const names = vistas.filter((v) => v.snapped).map((v) => v.name);
      onFinish({
        grade,
        score,
        mood: grade === 'SSR' ? 38 : 26,
        energy: hasJacket ? -6 : -10,
        photo: {
          id: 'tr_paraglide',
          title: grade === 'SSR' ? '死海 360° 全景(SSR)' : '1969m 死海航拍',
          image: 'assets/scene_fethiye.jpg',
          palette: ['#1B7EA8', '#29B6B0', '#F7E3B5'],
          icon: '🪂',
          caption: names.length ? `俯拍：${names.slice(0, 2).join('、')}` : '1969m 高空静静俯瞰土耳其蓝死海',
        },
        summary:
          snappedCount >= 4
            ? `360° 全景满贯！你在半空集齐了死海沙舌、蝴蝶谷、白帆与百伞齐飞全部 4 大视角大片！`
            : `从容滑翔着陆死海白沙滩！半空转换视角成功收藏 ${snappedCount}/4 处费特希耶绝景！`,
      });
    }

    // 将 360° 方位角投影到屏幕水平 X 坐标（视场角约 110°）
    function projectAngleX(targetDeg, W) {
      const diff = angleDiff(targetDeg, heading);
      return W / 2 + (diff / 55) * (W / 2);
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      const alt = Math.max(0, Math.round(1969 * (remain / duration)));
      altEl.textContent = `${alt}m`;

      if (btnDir !== 0) {
        heading = normAngle(heading + btnDir * 68 * dt);
        bankAngle += (btnDir * 0.14 - bankAngle) * Math.min(1, dt * 8);
      } else if (!dragging) {
        // 柔和随海风微飘
        heading = normAngle(heading + 3.2 * dt);
        bankAngle *= Math.pow(0.06, dt);
      }

      const locked = getLockedVista();
      snapBtn.classList.toggle('ready-glow', Boolean(locked));
      pillEl.textContent = `已拍绝景 ${snappedCount} / 4`;
      if (locked) {
        tipEl.textContent = `✨ 发现绝景「${locked.name}」— 立刻点击 📸 航拍定格！`;
      } else {
        // 寻找最近的未拍视角给出方向指引
        const remaining = vistas.filter((v) => !v.snapped);
        if (remaining.length > 0) {
          remaining.sort((a, b) => Math.abs(angleDiff(a.angle, heading)) - Math.abs(angleDiff(b.angle, heading)));
          const nearest = remaining[0];
          const d = angleDiff(nearest.angle, heading);
          tipEl.textContent = d > 0 ? `向右转视角 ▶ 寻找「${nearest.icon} ${nearest.name}」` : `◀ 向左转视角 寻找「${nearest.icon} ${nearest.name}」`;
        }
      }

      // 1. 根据俯仰角动态计算海天平线位置
      const horizonY = H * (0.44 - pitch * 0.55);

      // 天空渐变
      const skyGrad = ctx.createLinearGradient(0, 0, 0, Math.max(80, horizonY));
      skyGrad.addColorStop(0, '#3C91D8');
      skyGrad.addColorStop(0.65, '#8ED3EE');
      skyGrad.addColorStop(1, '#FFF3D4');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, Math.max(0, horizonY + 4));

      // 地中海土耳其果冻蓝海面
      const seaGrad = ctx.createLinearGradient(0, horizonY, 0, H);
      seaGrad.addColorStop(0, '#1B79B0');
      seaGrad.addColorStop(0.45, '#1FB5B2');
      seaGrad.addColorStop(1, '#68E2D4');
      ctx.fillStyle = seaGrad;
      ctx.fillRect(0, horizonY, W, H - horizonY);

      // 太阳（位于西南 275° 帆船海湾上方）
      const sunX = projectAngleX(275, W);
      if (sunX > -120 && sunX < W + 120) {
        const sunY = horizonY - H * 0.16;
        ctx.fillStyle = 'rgba(255, 248, 200, 0.94)';
        ctx.beginPath(); ctx.arc(sunX, sunY, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = 'rgba(255, 248, 200, 0.22)';
        ctx.beginPath(); ctx.arc(sunX, sunY, 64, 0, Math.PI * 2); ctx.fill();
        // 海面碎金倒影
        for (let i = 0; i < 8; i++) {
          const ry = horizonY + 18 + i * 24;
          const rw = 80 - i * 5 + Math.sin(elapsed * 4 + i) * 12;
          ctx.fillStyle = 'rgba(255, 243, 176, 0.36)';
          ctx.fillRect(sunX - rw / 2, ry, rw, 5);
        }
      }

      // 360° 环绕浮云
      for (let i = 0; i < 10; i++) {
        const cx = projectAngleX(i * 36 + elapsed * 1.2, W);
        if (cx < -120 || cx > W + 120) continue;
        const cy = horizonY - H * (0.12 + (i % 3) * 0.08);
        ctx.fillStyle = 'rgba(255, 253, 248, 0.72)';
        ctx.beginPath();
        ctx.arc(cx, cy, 24, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 6, 30, 0, Math.PI * 2);
        ctx.arc(cx + 46, cy, 22, 0, Math.PI * 2);
        ctx.fill();
      }

      // 360° 连绵海岸山脉轮廓
      ctx.fillStyle = '#56856C';
      ctx.beginPath();
      ctx.moveTo(0, horizonY + 6);
      for (let x = 0; x <= W + 24; x += 24) {
        const deg = normAngle(heading + ((x - W / 2) / (W / 2)) * 55);
        const rad = (deg * Math.PI) / 180;
        const hPeak =
          (Math.sin(rad * 2) * 0.5 + 0.5) * 48 +
          (Math.cos(rad * 5) * 0.5 + 0.5) * 22 +
          (Math.abs(angleDiff(deg, 25)) < 45 ? 54 : 0); // 巴巴达格主峰更高！
        ctx.lineTo(x, horizonY + 6 - hPeak);
      }
      ctx.lineTo(W, horizonY + 6);
      ctx.closePath();
      ctx.fill();

      // ---- 实景地标 1：死海月牙白沙滩（115°） ----
      const lagoonX = projectAngleX(115, W);
      if (lagoonX > -260 && lagoonX < W + 260) {
        const ly = horizonY + H * 0.22;
        // 内部翡翠死海礁湖
        ctx.fillStyle = '#2AE0CC';
        ctx.beginPath(); ctx.ellipse(lagoonX - 36, ly + 8, 92, 42, -0.15, 0, Math.PI * 2); ctx.fill();
        // 标志性弯曲白沙舌
        ctx.strokeStyle = '#F9E7BE';
        ctx.lineWidth = 22;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(lagoonX - 110, ly - 32);
        ctx.quadraticCurveTo(lagoonX + 24, ly - 10, lagoonX + 76, ly + 42);
        ctx.quadraticCurveTo(lagoonX + 18, ly + 62, lagoonX - 58, ly + 38);
        ctx.stroke();
        // 沙滩小阳伞点缀
        ['#E05A47', '#F6C85F', '#FFFDF8', '#3498DB'].forEach((c, idx) => {
          ctx.fillStyle = c;
          ctx.beginPath();
          ctx.arc(lagoonX - 40 + idx * 24, ly - 4 + idx * 10, 4.5, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // ---- 实景地标 2：蝴蝶谷秘境峡谷（205°） ----
      const bfX = projectAngleX(205, W);
      if (bfX > -240 && bfX < W + 240) {
        const by = horizonY + H * 0.16;
        // 两侧 V 字绝壁
        ctx.fillStyle = '#8C7A65';
        ctx.beginPath(); ctx.moveTo(bfX - 150, horizonY - 24); ctx.lineTo(bfX - 24, by + 35); ctx.lineTo(bfX - 165, by + 58); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#756452';
        ctx.beginPath(); ctx.moveTo(bfX + 150, horizonY - 24); ctx.lineTo(bfX + 24, by + 35); ctx.lineTo(bfX + 165, by + 58); ctx.closePath(); ctx.fill();
        // 峡谷秘境翡翠沙滩
        ctx.fillStyle = '#F7E3B5';
        ctx.beginPath(); ctx.ellipse(bfX, by + 36, 36, 14, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#33E6C4';
        ctx.beginPath(); ctx.ellipse(bfX, by + 62, 54, 22, 0, 0, Math.PI * 2); ctx.fill();
      }

      // ---- 实景地标 3：果冻海白帆船队（280°） ----
      const sailX = projectAngleX(280, W);
      if (sailX > -220 && sailX < W + 220) {
        const sy = horizonY + H * 0.24;
        [[-52, -16, 0.9], [12, 10, 1.15], [68, -6, 0.85]].forEach(([ox, oy, sc], idx) => {
          const sx = sailX + ox + Math.sin(elapsed + idx) * 6;
          const yy = sy + oy;
          ctx.save();
          ctx.translate(sx, yy);
          ctx.scale(sc, sc);
          // 白色船尾航迹
          ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(-4, 4); ctx.stroke();
          // 帆船
          ctx.fillStyle = '#FFFDF8';
          ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(14, 2); ctx.lineTo(-2, 2); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#8C5332';
          ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(16, 2); ctx.lineTo(11, 9); ctx.lineTo(-10, 9); ctx.closePath(); ctx.fill();
          ctx.restore();
        });
      }

      // ---- 实景地标 4：巴巴达格 1969m 百伞齐飞（25°） ----
      const bdX = projectAngleX(25, W);
      if (bdX > -240 && bdX < W + 240) {
        const by = horizonY - H * 0.08;
        [
          [-68, -22, '#E05A47', 1.1],
          [-12, -46, '#F6C85F', 0.95],
          [44, -18, '#9B59B6', 1.05],
          [82, -42, '#48C9B0', 0.85],
          [-38, 12, '#FFFDF8', 0.9],
        ].forEach(([ox, oy, col, sc], idx) => {
          const gx = bdX + ox + Math.sin(elapsed * 1.4 + idx) * 8;
          const gy = by + oy + Math.cos(elapsed * 1.2 + idx) * 5;
          ctx.save();
          ctx.translate(gx, gy); ctx.scale(sc, sc);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(0, 0, 16, Math.PI, 0, false); ctx.quadraticCurveTo(0, -5, -16, 0); ctx.fill();
          ctx.strokeStyle = 'rgba(40,40,40,0.45)'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(0, 14); ctx.moveTo(12, 0); ctx.lineTo(0, 14); ctx.stroke();
          ctx.fillStyle = '#2D3136'; ctx.beginPath(); ctx.arc(0, 15, 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        });
      }

      // 绘制 4 个风景打卡取景锚点（未拍发光提示，已拍显示绿色 ✓）
      vistas.forEach((v) => {
        const vx = projectAngleX(v.angle, W);
        if (vx < -60 || vx > W + 60) return;
        const vy = horizonY + (v.id === 'babadag' ? -H * 0.06 : H * 0.18);
        const isLock = locked && locked.id === v.id;

        ctx.save();
        if (v.snapped) {
          ctx.fillStyle = 'rgba(46, 204, 113, 0.88)';
          ctx.beginPath(); ctx.roundRect(vx - 54, vy - 15, 108, 28, 14); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.font = 'bold 12px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`✓ ${v.name}`, vx, vy + 3);
        } else {
          const r = isLock ? 44 : 30;
          ctx.strokeStyle = isLock ? '#FFE066' : 'rgba(255, 253, 248, 0.82)';
          ctx.lineWidth = isLock ? 3.5 : 2;
          ctx.strokeRect(vx - r, vy - r * 0.72, r * 2, r * 1.44);
          ctx.fillStyle = isLock ? 'rgba(35, 30, 25, 0.7)' : 'rgba(35, 30, 25, 0.45)';
          ctx.beginPath(); ctx.roundRect(vx - 62, vy + r * 0.72 + 6, 124, 24, 12); ctx.fill();
          ctx.fillStyle = isLock ? '#FFE066' : '#FFFDF8';
          ctx.font = 'bold 12px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`${v.icon} ${v.name}`, vx, vy + r * 0.72 + 22);
        }
        ctx.restore();
      });

      // 2. 第一视角顶部弧形滑翔伞翼 + 短而利落的渐隐伞绳（绝不挡住中央风景！）
      ctx.save();
      ctx.translate(W / 2, 0);
      ctx.rotate(bankAngle * 0.75);
      const wingW = Math.min(W * 0.86, 460);
      const wingY = 18 + Math.sin(elapsed * 2.2) * 3;
      const lineLen = Math.min(115, H * 0.14);

      // 短距离收束并自然渐隐的伞绳（汇聚到左右两侧上方主扣，保持画面中央 100% 干净）
      const lineGrad = ctx.createLinearGradient(0, wingY + 12, 0, wingY + lineLen);
      lineGrad.addColorStop(0, 'rgba(255, 253, 248, 0.55)');
      lineGrad.addColorStop(1, 'rgba(255, 253, 248, 0)');
      ctx.strokeStyle = lineGrad;
      ctx.lineWidth = 1.25;
      [-0.86, -0.62, -0.36, -0.14].forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(wingW * 0.5 * f, wingY + 14);
        ctx.lineTo(-wingW * 0.24, wingY + lineLen);
        ctx.stroke();
      });
      [0.14, 0.36, 0.62, 0.86].forEach((f) => {
        ctx.beginPath();
        ctx.moveTo(wingW * 0.5 * f, wingY + 14);
        ctx.lineTo(wingW * 0.24, wingY + lineLen);
        ctx.stroke();
      });

      // 伞翼主体（带分段气室质感）
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.moveTo(-wingW / 2, wingY + 18);
      ctx.quadraticCurveTo(0, wingY - 20, wingW / 2, wingY + 18);
      ctx.quadraticCurveTo(0, wingY + 5, -wingW / 2, wingY + 18);
      ctx.fill();

      ctx.fillStyle = '#F6C85F';
      ctx.beginPath();
      ctx.moveTo(-wingW * 0.26, wingY + 8);
      ctx.quadraticCurveTo(0, wingY - 8, wingW * 0.26, wingY + 8);
      ctx.quadraticCurveTo(0, wingY + 3, -wingW * 0.26, wingY + 8);
      ctx.fill();

      // 气室细分隔线
      ctx.strokeStyle = 'rgba(92, 36, 24, 0.28)';
      ctx.lineWidth = 1;
      [-0.65, -0.4, -0.18, 0.18, 0.4, 0.65].forEach((f) => {
        const rx = wingW * 0.5 * f;
        const arch = (1 - f * f) * 14;
        ctx.beginPath();
        ctx.moveTo(rx, wingY + 14 - arch);
        ctx.lineTo(rx * 0.96, wingY + 14 - arch * 0.35);
        ctx.stroke();
      });
      ctx.restore();

      // 轻柔高空微风细流线（增强半空滑翔飘浮感）
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.28)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 6; i++) {
        const wy = H * (0.24 + i * 0.09);
        const wx = ((W + 120) - ((elapsed * (68 + i * 11) + i * 190) % (W + 120))) - 60;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 34, wy + 2);
        ctx.stroke();
      }
      ctx.restore();

      // 3. 底部轻巧阿豚双脚（贴近控制栏上方，不挤占海景）
      const kick = Math.sin(elapsed * 3.2) * 4.5;
      ctx.save();
      ctx.translate(W / 2, H - 118);
      ctx.scale(0.84, 0.84);
      ctx.fillStyle = '#9C6B43';
      ctx.beginPath(); ctx.ellipse(-26, kick, 13, 16, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(26, -kick, 13, 16, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3D6B59';
      ctx.beginPath(); ctx.ellipse(-26, 6 + kick, 12, 9, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(26, 6 - kick, 12, 9, 0.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 4. 顶部航空罗盘指示条（清晰指示四周绝景方位！）
      const compW = Math.min(W - 44, 340);
      const compX = (W - compW) / 2;
      const compY = 64;
      ctx.save();
      ctx.fillStyle = 'rgba(20, 28, 34, 0.48)';
      ctx.beginPath(); ctx.roundRect(compX, compY, compW, 26, 13); ctx.fill();
      ctx.beginPath(); ctx.roundRect(compX, compY, compW, 26, 13); ctx.clip();

      // 东南西北刻度
      const dirs = [
        [0, 'N 北'], [90, 'E 东'], [180, 'S 南'], [270, 'W 西'],
      ];
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'center';
      dirs.forEach(([deg, lbl]) => {
        const dx = angleDiff(deg, heading);
        const cx = W / 2 + (dx / 90) * (compW / 2);
        if (cx > compX + 10 && cx < compX + compW - 10) {
          ctx.fillStyle = 'rgba(255,253,248,0.75)';
          ctx.fillText(lbl, cx, compY + 17);
        }
      });

      // 未拍摄绝景在罗盘上的闪烁金色星标 ✦
      vistas.forEach((v) => {
        if (v.snapped) return;
        const dx = angleDiff(v.angle, heading);
        const clampedX = Math.max(compX + 14, Math.min(compX + compW - 14, W / 2 + (dx / 90) * (compW / 2)));
        ctx.fillStyle = '#FFE066';
        ctx.font = 'bold 14px sans-serif';
        ctx.fillText('✦', clampedX, compY + 18);
      });
      ctx.restore();

      // 飘字反馈
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 36 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life * 1.3);
        ctx.fillStyle = p.color;
        ctx.font = 'bold 16px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      if (elapsed >= duration) {
        finishFlight();
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 3. 🆕 ♨️ 棉花堡落日：全屏复古取景框对焦拍照 ====================
  function runPamukkalePhotoGame(overlay, { sfx, onFinish }) {
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">♨️ 棉花堡落日 · 取景框抓拍</div>
          <div id="mg-score-pill" class="mg-pill-glass">已拍 0 / 3 绝景</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">移动手指/鼠标把取景框对准 🦩火烈鸟 / 🌅晚霞池 / ♨️温泉雾，变绿立刻点快门！</div>
          <button id="mg-snap-btn" class="mg-action-btn snap">📸 咔嚓定格大片</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let fx = cs.w * 0.5, fy = cs.h * 0.5;
    let elapsed = 0;
    const duration = 14.0;
    let captured = 0;
    let wasFocused = false;
    let stopped = false;
    const popups = [];
    const snapToasts = [];

    const targets = [
      { id: 'flamingo', icon: '🦩', name: '盐湖火烈鸟', xf: 0.25, yf: 0.34, ampX: 0.16, spd: 1.2, done: false },
      { id: 'sunset', icon: '🌅', name: '粉蓝落日倒影', xf: 0.72, yf: 0.44, ampX: 0.12, spd: 0.9, done: false },
      { id: 'pool', icon: '♨️', name: '雪白主钙化池', xf: 0.48, yf: 0.64, ampX: 0.18, spd: 1.05, done: false },
    ];

    const moveFocus = (e) => {
      // 手机触屏时取景框自动上移 48px，防止手指遮挡拍摄目标！
      const yOffset = e.pointerType === 'touch' ? 48 : 0;
      fx = Math.max(82, Math.min(cs.w - 82, e.clientX));
      fy = Math.max(106, Math.min(cs.h - 156, e.clientY - yOffset));
    };

    const doSnap = (e, customX = null, customY = null) => {
      if (e) e.preventDefault();
      const sx = customX !== null ? customX : fx;
      const sy = customY !== null ? customY : fy;
      flashEl.classList.remove('flash');
      void flashEl.offsetWidth;
      flashEl.classList.add('flash');
      if (sfx) sfx.shutter();

      let locked = null;
      for (const t of targets) {
        if (t.done) continue;
        const tx = (t.xf + Math.sin(elapsed * t.spd) * t.ampX) * cs.w;
        const ty = t.yf * cs.h;
        if (Math.hypot(tx - sx, ty - sy) < 86) {
          locked = { t, tx, ty };
          break;
        }
      }
      if (locked) {
        locked.t.done = true;
        captured++;
        popups.push({ x: locked.tx, y: locked.ty - 36, text: `✨ 已收录《${locked.t.name}》!`, color: '#FFFDF8', life: 1.1 });
        snapToasts.push({ icon: locked.t.icon, label: locked.t.name.slice(0, 6), bg: '#3E7A8F', life: 1.4, maxLife: 1.4 });
        if (captured >= 3) {
          setTimeout(() => finishGame(), 520);
        }
      } else {
        popups.push({ x: sx, y: sy - 30, text: '移到景物上或直接点景物就能拍~', color: '#FFE082', life: 0.9 });
      }
    };

    canvas.addEventListener('pointermove', moveFocus);
    // 移动端友好交互：直接轻点目标景物即可自动移框合焦并定格，也支持拖动取景框 + 按底部快门！
    canvas.addEventListener('pointerdown', (e) => {
      const hitTarget = targets.find((t) => {
        if (t.done) return false;
        const tx = (t.xf + Math.sin(elapsed * t.spd) * t.ampX) * cs.w;
        const ty = t.yf * cs.h;
        return Math.hypot(tx - e.clientX, ty - e.clientY) < 62;
      });
      if (hitTarget) {
        fx = (hitTarget.xf + Math.sin(elapsed * hitTarget.spd) * hitTarget.ampX) * cs.w;
        fy = hitTarget.yf * cs.h;
        doSnap(e, fx, fy);
      } else {
        moveFocus(e);
      }
    });
    snapBtn.addEventListener('pointerdown', doSnap);
    window.addEventListener('resize', resize);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishGame() {
      if (stopped) return;
      cleanup();
      const grade = captured >= 3 ? 'SSR' : 'S';
      onFinish({
        grade,
        score: 180 + captured * 75,
        mood: 28 + captured * 3,
        energy: -6,
        fuel: -14,
        photo: {
          id: 'tr_pamukkale',
          title: grade === 'SSR' ? '棉花堡粉蓝落日(SSR)' : '棉花堡落日钙化池',
          image: 'assets/scene_pamukkale.svg',
          palette: ['#AED6F1', '#F5B7B1', '#FFFFFF'],
          icon: '♨️',
          caption: `复古取景框成功抓拍 ${captured}/3 组棉花堡奇景`,
        },
        summary: `错峰 16:30 棉花堡出片大丰收！成功对焦定格 ${captured}/3 组粉蓝落日大片！`,
      });
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;
      pillEl.textContent = `已拍 ${captured} / 3 绝景`;

      // 梦幻棉花堡落日全景
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#7EB6D9');
      sky.addColorStop(0.46, '#F7CAC9');
      sky.addColorStop(0.62, '#FFFFFF');
      sky.addColorStop(1, '#BCEAF5');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 落日
      ctx.fillStyle = '#FFF9D6';
      ctx.beginPath(); ctx.arc(W * 0.72, H * 0.34, 42, 0, Math.PI * 2); ctx.fill();

      // 阶梯雪白钙化池
      [0.54, 0.66, 0.78].forEach((yf, idx) => {
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.moveTo(0, H * yf);
        ctx.quadraticCurveTo(W * 0.3, H * (yf - 0.04), W * 0.6, H * yf);
        ctx.quadraticCurveTo(W * 0.85, H * (yf + 0.03), W, H * (yf - 0.02));
        ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();

        ctx.fillStyle = idx % 2 === 0 ? '#8BE0F2' : '#F8CFD6';
        ctx.beginPath();
        ctx.ellipse(W * (0.28 + idx * 0.22), H * (yf + 0.05), W * 0.22, 26, 0, 0, Math.PI * 2);
        ctx.fill();
      });

      // 绘制 3 个移动拍摄目标 + 检测是否合焦 + 寻找最近未拍目标提供方向指引
      let focused = false;
      let lockedTargetName = '';
      let nearest = null;
      let nearestDist = Infinity;
      targets.forEach((t) => {
        if (t.done) return;
        const tx = (t.xf + Math.sin(elapsed * t.spd) * t.ampX) * W;
        const ty = t.yf * H;
        const dist = Math.hypot(tx - fx, ty - fy);
        if (dist < nearestDist) {
          nearestDist = dist;
          nearest = { t, tx, ty };
        }
        if (dist < 84) {
          focused = true;
          lockedTargetName = t.name;
        }

        // 柔和呼吸瞄准光环 + 手绘实景目标（火烈鸟 / 落日 / 温泉池，绝不用表情符号！）
        const ringR = 38 + Math.sin(elapsed * 5) * 3;
        ctx.fillStyle = dist < 84 ? 'rgba(46, 204, 113, 0.22)' : 'rgba(255, 253, 248, 0.38)';
        ctx.beginPath(); ctx.arc(tx, ty, ringR, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = dist < 84 ? '#2ECC71' : 'rgba(255, 253, 248, 0.85)';
        ctx.lineWidth = 2;
        ctx.stroke();
        drawPamukkaleSubject(ctx, t.id, tx, ty, elapsed, dist < 84);
        ctx.fillStyle = 'rgba(22, 34, 30, 0.78)';
        ctx.beginPath(); ctx.roundRect(tx - 44, ty + 40, 88, 20, 10); ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 11px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(t.name, tx, ty + 54);
      });

      if (focused && !wasFocused && sfx) sfx.tone(1380, 0.04, 'sine', 0.05);
      wasFocused = focused;
      snapBtn.classList.toggle('ready-glow', focused);

      // 专业微单取景器（三分九宫格 + L 形合焦角标 + 胶片参数条 + 实时逼近度条）
      const rw = 166, rh = 122;
      const proximity = nearest ? Math.max(0, 1 - Math.max(0, nearestDist - 40) / 220) : 0;
      drawProViewfinder(ctx, {
        x: fx,
        y: fy,
        w: rw,
        h: rh,
        locked: focused,
        statusText: focused ? `● 已锁定「${lockedTargetName}」· 按快门!` : '👆 拖动或直接点景物拍照',
        film: 'KODAK GOLD 200',
        meta: 'f/1.8  1/1250s  ISO 100',
        progress: proximity,
        elapsed,
        dimOutside: true,
        canvasW: W,
        canvasH: H,
      });

      // 若未对准目标，在取景框边缘画出柔和指向小箭头引导
      if (!focused && nearest && nearestDist > 92) {
        const ang = Math.atan2(nearest.ty - fy, nearest.tx - fx);
        const ax = fx + Math.cos(ang) * 76;
        const ay = fy + Math.sin(ang) * 58;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = '#FFE066';
        ctx.beginPath();
        ctx.moveTo(9, 0); ctx.lineTo(-5, -6); ctx.lineTo(-2, 0); ctx.lineTo(-5, 6);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      drawPolaroidSnapToast(ctx, snapToasts, dt, W);

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 34 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 16px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      if (elapsed >= duration) {
        finishGame();
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 4. 🆕 🛣️ D400 最美沿海公路：全屏四驱悬崖攻弯 ====================
  function runD400DriveGame(overlay, { car, character, sfx, onFinish }) {
    const driverLabel = character ? `${character.icon}${character.name}` : car.name;
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🛣️ D400 · ${driverLabel}</div>
          <div id="mg-score-pill" class="mg-pill-glass">🌊 0 海景 · 🐱 0 猫咪</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">左右变道收集 🌊 海景与 🐱 招手猫，避开 🪨 落石！点 ⚡ 开启 AWD 无敌抓地</div>
          <div class="mg-triple-btns">
            <button id="mg-left-btn" class="mg-action-btn steer">◀ 左变道</button>
            <button id="mg-turbo-btn" class="mg-action-btn fire">⚡ AWD冲刺</button>
            <button id="mg-right-btn" class="mg-action-btn steer">右变道 ▶</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const leftBtn = overlay.querySelector('#mg-left-btn');
    const rightBtn = overlay.querySelector('#mg-right-btn');
    const turboBtn = overlay.querySelector('#mg-turbo-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let lane = 1; // 0, 1, 2 三车道
    let carX = cs.w / 2;
    let elapsed = 0;
    const duration = 14.0;
    let viewsHit = 0;
    let catsHit = 0;
    let rocksHit = 0;
    let turboTimer = 0;
    let turboCd = 0;
    let stopped = false;
    const popups = [];

    const items = [
      { lane: 0, type: 'view', y: -40 },
      { lane: 2, type: 'rock', y: -150 },
      { lane: 1, type: 'cat', y: -260 },
      { lane: 0, type: 'rock', y: -370 },
      { lane: 2, type: 'view', y: -480 },
      { lane: 1, type: 'rock', y: -590 },
      { lane: 0, type: 'cat', y: -700 },
      { lane: 2, type: 'view', y: -820 },
      { lane: 1, type: 'view', y: -930 },
      { lane: 0, type: 'rock', y: -1040 },
      { lane: 2, type: 'cat', y: -1160 },
      { lane: 1, type: 'view', y: -1270 },
    ].map((o) => ({ ...o, done: false }));

    const moveLeft = (e) => { if (e) e.preventDefault(); lane = Math.max(0, lane - 1); if (sfx) sfx.click(); };
    const moveRight = (e) => { if (e) e.preventDefault(); lane = Math.min(2, lane + 1); if (sfx) sfx.click(); };
    const triggerTurbo = (e) => {
      if (e) e.preventDefault();
      if (turboCd > 0) return;
      turboTimer = 2.4;
      turboCd = 4.5;
      if (sfx) sfx.awd(true);
      popups.push({ x: carX, y: cs.h - 210, text: '⚡ AWD 四驱抓地 MAX!', color: '#FFE066', life: 1.0 });
    };

    leftBtn.addEventListener('pointerdown', moveLeft);
    rightBtn.addEventListener('pointerdown', moveRight);
    turboBtn.addEventListener('pointerdown', triggerTurbo);
    // 手机单指左右滑动快速变道 + 轻点左/右半屏变道
    let swipeStartX = null;
    let swiped = false;
    canvas.addEventListener('pointerdown', (e) => {
      swipeStartX = e.clientX;
      swiped = false;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (swipeStartX === null || swiped) return;
      const dx = e.clientX - swipeStartX;
      if (Math.abs(dx) >= 28) {
        swiped = true;
        if (dx < 0) moveLeft();
        else moveRight();
      }
    });
    canvas.addEventListener('pointerup', (e) => {
      if (swipeStartX !== null && !swiped) {
        if (e.clientX < cs.w / 2) moveLeft();
        else moveRight();
      }
      swipeStartX = null;
      swiped = false;
    });
    window.addEventListener('resize', resize);

    const onKeyDown = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') moveLeft();
      if (e.key === 'ArrowRight' || e.key === 'd') moveRight();
      if (e.code === 'Space') triggerTurbo(e);
    };
    window.addEventListener('keydown', onKeyDown);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;

      if (turboTimer > 0) turboTimer = Math.max(0, turboTimer - dt);
      if (turboCd > 0) turboCd = Math.max(0, turboCd - dt);
      turboBtn.disabled = turboCd > 0;
      turboBtn.textContent = turboTimer > 0 ? '⚡ AWD 生效中' : turboCd > 0 ? `冷却 ${turboCd.toFixed(0)}s` : '⚡ AWD冲刺';

      // 动态弯曲的悬崖公路中心偏移
      const curveShift = Math.sin(elapsed * 1.15) * Math.min(54, W * 0.08);
      const roadW = Math.min(340, W * 0.64);
      const roadLeft = W / 2 - roadW / 2 + curveShift;
      const laneW = roadW / 3;
      const targetCarX = roadLeft + laneW * (lane + 0.5);
      carX += (targetCarX - carX) * Math.min(1, dt * 14);
      const carY = H - 155;

      const spd = (turboTimer > 0 ? 1.45 : 1) * Math.max(150, H * 0.25);
      items.forEach((o) => {
        o.y += spd * dt;
        const ox = roadLeft + laneW * (o.lane + 0.5);
        if (!o.done && Math.abs(o.y - carY) < 48 && Math.abs(ox - carX) < laneW * 0.45) {
          o.done = true;
          if (o.type === 'view') {
            viewsHit++;
            popups.push({ x: carX, y: carY - 38, text: '🌊 D400 海景 +1!', color: '#FFFDF8', life: 0.9 });
            if (sfx) sfx.shutter();
          } else if (o.type === 'cat') {
            catsHit++;
            popups.push({ x: carX, y: carY - 38, text: '🐱 卡什猫咪比心!', color: '#FFE082', life: 0.9 });
            if (sfx) sfx.pack();
          } else if (turboTimer > 0) {
            popups.push({ x: carX, y: carY - 38, text: '⚡ AWD 碾压碎石!', color: '#FFE066', life: 0.9 });
            if (sfx) sfx.pack();
          } else {
            rocksHit++;
            popups.push({ x: carX, y: carY - 38, text: '🪨 压到碎石颠簸!', color: '#FFCDD2', life: 0.9 });
            if (sfx) sfx.tone(155, 0.12, 'sawtooth', 0.06);
          }
        }
      });

      pillEl.textContent = `🌊 ${viewsHit} 海景 · 🐱 ${catsHit} 猫咪`;

      // 左悬崖白石 + 右果冻蓝地中海
      ctx.fillStyle = '#D9C7A8';
      ctx.fillRect(0, 0, W / 2 + curveShift, H);
      const sea = ctx.createLinearGradient(W / 2, 0, W, H);
      sea.addColorStop(0, '#1B8CC0');
      sea.addColorStop(1, '#3AD1BF');
      ctx.fillStyle = sea;
      ctx.fillRect(W / 2 + curveShift, 0, W, H);

      // 公路
      ctx.fillStyle = '#4B5259';
      ctx.fillRect(roadLeft, 0, roadW, H);
      ctx.fillStyle = '#F6C85F';
      ctx.fillRect(roadLeft + 4, 0, 4, H);
      ctx.fillRect(roadLeft + roadW - 8, 0, 4, H);

      // 虚线车道
      ctx.fillStyle = 'rgba(255,248,231,0.75)';
      for (let i = 0; i < 14; i++) {
        const dy = ((elapsed * spd * 1.1 + i * 76) % (H + 80)) - 40;
        ctx.fillRect(roadLeft + laneW - 2, dy, 4, 34);
        ctx.fillRect(roadLeft + laneW * 2 - 2, dy, 4, 34);
      }

      // 路上的手绘海景标 / 招手橘猫 / 多面悬崖落石
      items.forEach((o) => {
        if (o.done || o.y < -40 || o.y > H + 40) return;
        const ox = roadLeft + laneW * (o.lane + 0.5);
        drawD400RoadItem(ctx, o.type, ox, o.y, elapsed);
      });

      // 俯视角玩家四驱瓦罐车（带车型颜色 & AWD 光圈！）
      ctx.save();
      ctx.translate(carX, carY);
      if (turboTimer > 0) {
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(0, 0, 34, 52, 0, 0, Math.PI * 2); ctx.stroke();
      }
      ctx.fillStyle = car.color;
      ctx.strokeStyle = car.accent;
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-22, -40, 44, 80, 12); ctx.fill(); ctx.stroke();
      // 挡风玻璃 + 车顶箱
      ctx.fillStyle = '#C9E9F2';
      ctx.beginPath(); ctx.roundRect(-16, -24, 32, 16, 4); ctx.fill();
      ctx.fillStyle = '#262B2E';
      ctx.beginPath(); ctx.roundRect(-10, -4, 20, 34, 7); ctx.fill();
      // 大灯光束
      ctx.fillStyle = 'rgba(255, 245, 195, 0.38)';
      ctx.beginPath(); ctx.moveTo(-16, -40); ctx.lineTo(-32, -98); ctx.lineTo(-4, -98); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(16, -40); ctx.lineTo(4, -98); ctx.lineTo(32, -98); ctx.closePath(); ctx.fill();
      ctx.restore();

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 40 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 17px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      if (elapsed >= duration) {
        cleanup();
        const grade = viewsHit + catsHit >= 5 && rocksHit <= 1 ? 'SSR' : 'S';
        onFinish({
          grade,
          score: Math.max(180, 200 + viewsHit * 35 + catsHit * 45 - rocksHit * 20),
          mood: 28 + catsHit * 3,
          fuel: -12,
          energy: -4,
          photo: {
            id: 'tr_d400',
            title: grade === 'SSR' ? 'D400 悬崖公路(SSR)' : 'D400 悬崖果冻海',
            image: 'assets/hero.jpg',
            palette: ['#2E86C1', '#48C9B0', '#FDEBD0'],
            icon: '🛣️',
            caption: `D400 收获 ${viewsHit} 组海景与 ${catsHit} 只卡什猫咪`,
          },
          summary: `D400 沿海公路丝滑通关！沿途集齐 ${viewsHit} 组悬崖海景与 ${catsHit} 只卡什招手猫咪！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 5. 🇯🇵 🚃 镰仓高校前：全屏抓拍绿皮江之电名场面 ====================
  function runKamakuraTramGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🚃 镰仓高校前 · 江之电抓拍</div>
          <div id="mg-score-pill" class="mg-pill-glass">第 1 / 3 趟电车 · 完美 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">叮当叮当</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">等绿皮江之电驶入中央取景框、与湘南大海完美对齐时，立刻按 📸 快门！</div>
          <button id="mg-snap-btn" class="mg-action-btn snap">📸 咔嚓定格名场面</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const rounds = [
      { label: '晴空湘南', dir: 1, spd: 0.44, sky: ['#49A0E0', '#BBE5FA', '#FFF5D6'] },
      { label: '海风加速', dir: -1, spd: 0.58, sky: ['#388FD4', '#9EDBF5', '#FFEBC2'] },
      { label: '黄金落日', dir: 1, spd: 0.68, sky: ['#5E548E', '#E88B68', '#FAD49B'] },
    ];

    let roundIdx = 0;
    let tramX = -260;
    let snappedThisRound = false;
    let perfectCount = 0;
    let goodCount = 0;
    let wasSweet = false;
    let elapsed = 0;
    let stopped = false;
    const popups = [];
    const snapToasts = [];

    function resetRound() {
      const r = rounds[roundIdx];
      snappedThisRound = false;
      tramX = r.dir > 0 ? -240 : cs.w + 240;
      timerEl.textContent = r.label;
      if (sfx) sfx.tone(740, 0.08, 'sine', 0.05);
    }
    resetRound();

    function advanceOrFinish() {
      if (stopped) return;
      roundIdx++;
      if (roundIdx >= rounds.length) {
        cleanup();
        const grade = perfectCount >= 2 ? 'SSR' : 'S';
        const score = Math.round((180 + perfectCount * 90 + goodCount * 45) * (hasCamera ? 1.2 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 34 : 24,
          energy: -4,
          fuel: -6,
          photo: {
            id: 'jp_kamakura_tram',
            title: grade === 'SSR' ? '镰仓江之电名场面(SSR)' : '湘南海岸江之电',
            image: 'assets/scene_jp_kamakura.svg',
            palette: ['#4FA3E3', '#2F6F4E', '#F6E3A4'],
            icon: '🚃',
            caption: `3 趟电车抓拍达成 ${perfectCount} 次 PERFECT 青春大片`,
          },
          summary: `镰仓高校前道口出片成功！3 趟江之电抓拍斩获 ${perfectCount} 次 PERFECT 定格！`,
        });
      } else {
        resetRound();
      }
    }

    const doSnap = (e) => {
      if (e) e.preventDefault();
      if (snappedThisRound) return;
      snappedThisRound = true;
      flashEl.classList.remove('flash');
      void flashEl.offsetWidth;
      flashEl.classList.add('flash');
      if (sfx) sfx.shutter();

      const dist = Math.abs(tramX - cs.w / 2);
      if (dist < 62) {
        perfectCount++;
        popups.push({ x: cs.w / 2, y: cs.h * 0.42, text: '✨ PERFECT! 灌篮高手名场面!', color: '#FFE066', life: 1.0 });
        snapToasts.push({ icon: '🚃', label: 'PERFECT 湘南', bg: '#2F6F4E', life: 1.3, maxLife: 1.3 });
        if (sfx) setTimeout(() => sfx.pack(), 80);
      } else if (dist < 140) {
        goodCount++;
        popups.push({ x: cs.w / 2, y: cs.h * 0.42, text: '📸 GOOD! 清爽湘南抓拍', color: '#FFFDF8', life: 1.0 });
        snapToasts.push({ icon: '🌊', label: 'GOOD 镰仓', bg: '#2286C3', life: 1.2, maxLife: 1.2 });
      } else {
        popups.push({ x: cs.w / 2, y: cs.h * 0.42, text: '😅 稍早/稍晚了一点点~', color: '#FFCDD2', life: 0.9 });
      }
      setTimeout(advanceOrFinish, 620);
    };

    snapBtn.addEventListener('pointerdown', doSnap);
    canvas.addEventListener('pointerdown', doSnap);
    window.addEventListener('resize', resize);
    const onKeyDown = (e) => { if (e.code === 'Space' || e.code === 'Enter') doSnap(e); };
    window.addEventListener('keydown', onKeyDown);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKeyDown);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const r = rounds[roundIdx];
      if (!snappedThisRound) {
        tramX += r.dir * Math.max(230, W * r.spd) * dt;
        if ((r.dir > 0 && tramX > W + 260) || (r.dir < 0 && tramX < -260)) {
          snappedThisRound = true;
          popups.push({ x: W / 2, y: H * 0.42, text: '电车开过去啦！准备下一趟~', color: '#FFE082', life: 0.8 });
          setTimeout(advanceOrFinish, 500);
        }
      }

      const inSweet = !snappedThisRound && Math.abs(tramX - W / 2) < 66;
      if (inSweet && !wasSweet && sfx) sfx.tone(1420, 0.04, 'sine', 0.05);
      wasSweet = inSweet;
      snapBtn.classList.toggle('ready-glow', inSweet);
      pillEl.textContent = `第 ${roundIdx + 1} / 3 趟 · 完美 ${perfectCount}`;

      // 天空
      const horizonY = H * 0.48;
      const trackY = H * 0.64;
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      sky.addColorStop(0, r.sky[0]);
      sky.addColorStop(0.65, r.sky[1]);
      sky.addColorStop(1, r.sky[2]);
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY);

      // 太阳与江之岛剪影
      ctx.fillStyle = '#FFF7C2';
      ctx.beginPath(); ctx.arc(W * 0.78, horizonY * 0.45, 28, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#6C92A3';
      ctx.beginPath(); ctx.moveTo(W * 0.08, horizonY); ctx.quadraticCurveTo(W * 0.16, horizonY - 42, W * 0.25, horizonY); ctx.closePath(); ctx.fill();

      // 湘南大海
      const sea = ctx.createLinearGradient(0, horizonY, 0, trackY);
      sea.addColorStop(0, '#1D7FB8');
      sea.addColorStop(1, '#4AC7D4');
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizonY, W, trackY - horizonY);
      ctx.strokeStyle = 'rgba(255,253,248,0.5)'; ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const wx = ((i * 127 + elapsed * 18) % W);
        const wy = horizonY + 18 + (i % 3) * 24;
        ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 38, wy); ctx.stroke();
      }

      // 铁道与海滨柏油路
      ctx.fillStyle = '#585F66';
      ctx.fillRect(0, trackY, W, H - trackY);
      ctx.fillStyle = '#EDE4D3';
      ctx.fillRect(0, trackY, W, 6);
      ctx.strokeStyle = '#2F343A'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, trackY + 26); ctx.lineTo(W, trackY + 26); ctx.stroke();

      // 经典绿皮江之电车厢
      ctx.save();
      ctx.translate(tramX, trackY - 34);
      ctx.fillStyle = '#2F6F4E';
      ctx.strokeStyle = '#193D2A';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(-115, -36, 230, 74, 12); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#F6E3A4';
      ctx.fillRect(-113, 6, 226, 22);
      ctx.fillStyle = '#D7F0FA';
      for (let i = 0; i < 5; i++) {
        ctx.beginPath(); ctx.roundRect(-98 + i * 42, -24, 32, 24, 4); ctx.fill(); ctx.stroke();
      }
      ctx.restore();

      // 前景标志性黄黑铁路道口杆 + 闪烁红灯
      const poleX = Math.max(48, W * 0.16);
      const blink = Math.floor(elapsed * 4) % 2 === 0;
      ctx.fillStyle = '#F6C85F'; ctx.strokeStyle = '#262A2C'; ctx.lineWidth = 2;
      ctx.fillRect(poleX - 6, trackY - 120, 12, 165); ctx.strokeRect(poleX - 6, trackY - 120, 12, 165);
      ctx.fillStyle = '#262A2C';
      for (let i = 0; i < 4; i++) ctx.fillRect(poleX - 6, trackY - 102 + i * 34, 12, 14);
      ctx.fillStyle = blink ? '#FF4D4F' : '#6B2222';
      ctx.beginPath(); ctx.arc(poleX - 16, trackY - 94, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = !blink ? '#FF4D4F' : '#6B2222';
      ctx.beginPath(); ctx.arc(poleX + 16, trackY - 94, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F6C85F';
      ctx.fillRect(poleX + 4, trackY - 6, W * 0.56, 9);

      // 前景人物：由玩家所选主角站在镰仓道口看海打卡（按下快门瞬间举手比耶 ✌️！）
      const personX = Math.min(W - 58, W * 0.80);
      const personY = trackY + 66;
      const hairWave = Math.sin(elapsed * 5) * 4;
      ctx.save();
      ctx.fillStyle = 'rgba(20,25,30,0.28)';
      ctx.beginPath(); ctx.ellipse(personX, personY + 46, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, personX, personY + 6, 1.15, {
          mode: 'full',
          cheer: snappedThisRound,
          wave: hairWave,
        });
      }
      if (snappedThisRound) {
        ctx.font = '22px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText('✌️', personX - 32, personY - 38);
      }
      ctx.restore();

      // 富士级专业相机取景器（三分九宫格 + 实时电车逼近进度条 + 合焦提示）
      const fw = Math.min(266, W * 0.68), fh = 148;
      const distRatio = Math.max(0, 1 - Math.abs(tramX - W / 2) / (W * 0.55));
      const approachingText = snappedThisRound
        ? '📸 快门已定格！等待下一趟…'
        : inSweet
          ? '● 完美重合！立刻按快门！'
          : tramX < W / 2 - 66
            ? '▶ 绿皮江之电正驶入取景框…'
            : '◀ 绿皮江之电正驶入取景框…';
      drawProViewfinder(ctx, {
        x: W / 2,
        y: trackY - 12,
        w: fw,
        h: fh,
        locked: inSweet,
        statusText: approachingText,
        film: 'FUJI PROVIA',
        meta: 'f/2.8  1/1600s  ISO 200',
        progress: distRatio,
        elapsed,
        dimOutside: true,
        canvasW: W,
        canvasH: H,
      });
      drawPolaroidSnapToast(ctx, snapToasts, dt, W);

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 36 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 18px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 6. 🇯🇵 🏔️ 河口湖清晨：滑屏拂散晨雾拍「逆富士」 ====================
  function runFujiReflectionGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🏔️ 河口湖清晨 · 逆富士</div>
          <div id="mg-score-pill" class="mg-pill-glass">晨雾散去 0%</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">👆 用手指在画面上左右来回拂拭，吹散覆盖富士山的晨雾！</div>
          <button id="mg-snap-btn" class="mg-action-btn snap" disabled>📸 晨雾散开后定格逆富士</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const tipEl = overlay.querySelector('#mg-tip-text');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    // 22 团浮雾覆盖在富士山与湖面倒影上，手指划过即缓缓消散
    const mists = Array.from({ length: 22 }, (_, i) => ({
      xf: 0.14 + (i % 6) * 0.145 + (Math.random() - 0.5) * 0.05,
      yf: 0.25 + Math.floor(i / 6) * 0.13 + (Math.random() - 0.5) * 0.04,
      r: 58 + (i % 3) * 18,
      alpha: 0.92,
    }));

    let elapsed = 0;
    const duration = 14.0;
    let clearedPct = 0;
    let wiping = false;
    let stopped = false;

    function wipeAt(x, y) {
      let touched = false;
      mists.forEach((m) => {
        if (m.alpha <= 0.02) return;
        const mx = m.xf * cs.w, my = m.yf * cs.h;
        if (Math.hypot(mx - x, my - y) < m.r + 36) {
          m.alpha = Math.max(0, m.alpha - 0.16);
          touched = true;
        }
      });
      if (touched && sfx && Math.random() < 0.2) sfx.tone(520 + Math.random() * 140, 0.04, 'sine', 0.03);
    }

    canvas.addEventListener('pointerdown', (e) => { wiping = true; wipeAt(e.clientX, e.clientY); });
    window.addEventListener('pointermove', (e) => { if (wiping) wipeAt(e.clientX, e.clientY); });
    window.addEventListener('pointerup', () => { wiping = false; });
    window.addEventListener('resize', resize);

    function finishFuji(snapped) {
      if (stopped) return;
      if (snapped) {
        flashEl.classList.remove('flash');
        void flashEl.offsetWidth;
        flashEl.classList.add('flash');
        if (sfx) sfx.shutter();
      }
      setTimeout(() => {
        if (stopped) return;
        cleanup();
        const grade = clearedPct >= 82 && snapped ? 'SSR' : 'S';
        const score = Math.round((180 + clearedPct * 1.6 + (snapped ? 60 : 0)) * (hasCamera ? 1.2 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 36 : 24,
          energy: -4,
          fuel: -10,
          photo: {
            id: 'jp_fuji_mirror',
            title: grade === 'SSR' ? '河口湖逆富士(SSR)' : '富士山清晨倒影',
            image: 'assets/scene_jp_fuji.svg',
            palette: ['#6EA8D9', '#F8CFD4', '#FFFDF8'],
            icon: '🏔️',
            caption: `清晰度 ${clearedPct}% · 绝美双峰镜像定格`,
          },
          summary: `清晨晨雾散尽（清晰度 ${clearedPct}%），洁白富士山与河口湖倒影完美对称，拍下珍贵逆富士！`,
        });
      }, snapped ? 380 : 60);
    }

    snapBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (clearedPct < 68) return;
      finishFuji(true);
    });

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;

      const totalAlpha = mists.reduce((s, m) => s + m.alpha, 0);
      clearedPct = Math.min(100, Math.round((1 - totalAlpha / (mists.length * 0.92)) * 100));
      pillEl.textContent = `晨雾散去 ${clearedPct}%`;

      const ready = clearedPct >= 68;
      snapBtn.disabled = !ready;
      snapBtn.textContent = ready ? '📸 立刻定格绝美逆富士！' : `继续擦散晨雾（${clearedPct}% / 68%）`;
      snapBtn.classList.toggle('ready-glow', ready);
      if (ready) tipEl.textContent = '✨ 湖面如镜！趁微风还没起，立刻按下 📸 快门定格！';

      // 绘制全屏河口湖与逆富士镜像
      const midY = H * 0.50;
      const sky = ctx.createLinearGradient(0, 0, 0, midY);
      sky.addColorStop(0, '#5A96CE');
      sky.addColorStop(0.6, '#F7CFD7');
      sky.addColorStop(1, '#FFF3D9');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, midY);

      const lake = ctx.createLinearGradient(0, midY, 0, H);
      lake.addColorStop(0, '#A5CBE3');
      lake.addColorStop(0.55, '#E3CAD5');
      lake.addColorStop(1, '#4C7DA6');
      ctx.fillStyle = lake;
      ctx.fillRect(0, midY, W, H - midY);

      // 朝阳
      ctx.fillStyle = '#FFF8D6';
      ctx.beginPath(); ctx.arc(W * 0.78, midY * 0.44, 34, 0, Math.PI * 2); ctx.fill();

      // 富士山本体 + 完美对称湖面倒影
      const fw = Math.min(W * 0.82, 460);
      const fh = Math.min(H * 0.30, 210);
      const drawFuji = (flip) => {
        ctx.save();
        ctx.translate(W / 2, midY);
        if (flip) {
          ctx.scale(1, -0.92);
          ctx.globalAlpha = 0.55;
        }
        ctx.fillStyle = '#4E698E';
        ctx.beginPath();
        ctx.moveTo(-fw / 2, 0);
        ctx.quadraticCurveTo(-fw * 0.16, -fh * 0.18, -fw * 0.09, -fh);
        ctx.lineTo(fw * 0.09, -fh);
        ctx.quadraticCurveTo(fw * 0.16, -fh * 0.18, fw / 2, 0);
        ctx.closePath();
        ctx.fill();
        // 雪冠
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath();
        ctx.moveTo(-fw * 0.09, -fh);
        ctx.lineTo(fw * 0.09, -fh);
        ctx.lineTo(fw * 0.19, -fh * 0.56);
        ctx.lineTo(fw * 0.08, -fh * 0.65);
        ctx.lineTo(0, -fh * 0.54);
        ctx.lineTo(-fw * 0.08, -fh * 0.65);
        ctx.lineTo(-fw * 0.19, -fh * 0.56);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      };
      drawFuji(false);
      drawFuji(true);

      // 前景湖畔木栈道 + 所选主角赏富士山（晨雾散开后举手欢呼！）
      const pX = Math.min(W - 64, W * 0.78);
      const pY = H * 0.74;
      const scarfWave = Math.sin(elapsed * 4.5) * 4;
      ctx.save();
      ctx.translate(pX, pY);
      ctx.fillStyle = '#8C5A3C'; ctx.strokeStyle = '#4E342E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-62, 34, 136, 12, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6D4C41';
      ctx.fillRect(-44, 46, 9, 44); ctx.fillRect(42, 46, 9, 44);
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, 0, 1.05, {
          mode: 'full',
          cheer: ready,
          wave: scarfWave,
        });
      }
      ctx.restore();

      // 飘浮晨雾云团
      mists.forEach((m, idx) => {
        if (m.alpha <= 0.02) return;
        const mx = m.xf * W + Math.sin(elapsed * 0.8 + idx) * 10;
        const my = m.yf * H;
        ctx.save();
        ctx.globalAlpha = m.alpha;
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(mx, my, m.r, 0, Math.PI * 2);
        ctx.arc(mx + m.r * 0.55, my + 6, m.r * 0.72, 0, Math.PI * 2);
        ctx.arc(mx - m.r * 0.5, my + 8, m.r * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 风光相机取景框 + 清晰度对焦指示条
      drawProViewfinder(ctx, {
        x: W / 2,
        y: midY,
        w: Math.min(W * 0.82, 420),
        h: Math.min(H * 0.44, 300),
        locked: ready,
        statusText: ready ? '● 逆富士完美清晰 · 立刻按快门!' : `👆 手指拂散晨雾（清晰度 ${clearedPct}%）`,
        film: 'FUJI VELVIA',
        meta: 'f/4.0  1/250s  ISO 100',
        progress: clearedPct / 100,
        elapsed,
        dimOutside: false,
      });

      if (elapsed >= duration) {
        finishFuji(clearedPct >= 68);
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 7. 🇯🇵 🦌 奈良公园：全屏给鞠躬小鹿喂仙贝 + 护住地图 ====================
  function runNaraDeerGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    const handCol = (character && character.handColor) || '#F7D5B8';
    const sleeveCol = (character && character.sleeveColor) || '#3D6B59';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🦌 奈良公园 · 投喂鹿仙贝</div>
          <div id="mg-score-pill" class="mg-pill-glass">🍘 投喂 0 · 💕 连击 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">直接点击 🙇 鞠躬小鹿喂仙贝！遇到 😈 抢地图鹿点一下「护住地图」赶走！</div>
          <div class="mg-triple-btns">
            <button id="deer-btn-0" class="mg-action-btn snap">🍘 喂左边</button>
            <button id="deer-btn-1" class="mg-action-btn fire">🍘 喂中间</button>
            <button id="deer-btn-2" class="mg-action-btn snap">🍘 喂右边</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const btns = [0, 1, 2].map((i) => overlay.querySelector(`#deer-btn-${i}`));

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const slots = [
      { xf: 0.22, state: 'idle', timer: 0.6 },
      { xf: 0.50, state: 'bow', timer: 2.2 },
      { xf: 0.78, state: 'idle', timer: 1.3 },
    ];

    let elapsed = 0;
    const duration = 14.0;
    let fed = 0;
    let combo = 0;
    let protectedMap = 0;
    let stopped = false;
    const popups = [];

    function interactSlot(idx) {
      const s = slots[idx];
      const sx = s.xf * cs.w;
      const sy = cs.h * 0.56;
      if (s.state === 'bow') {
        fed++;
        combo++;
        s.state = 'happy';
        s.timer = 0.65;
        popups.push({ x: sx, y: sy - 58, text: combo >= 3 ? `💕 谢谢鞠躬 ×${combo}!` : '🍘 乖巧吃仙贝 +1!', color: '#FFF9C4', life: 0.9 });
        if (sfx) sfx.pack();
      } else if (s.state === 'cheeky') {
        protectedMap++;
        combo++;
        s.state = 'idle';
        s.timer = 0.9;
        popups.push({ x: sx, y: sy - 58, text: '🛡️ 及时护住纸质地图!', color: '#A3E4D7', life: 0.95 });
        if (sfx) sfx.shutter();
      } else {
        combo = 0;
        if (sfx) sfx.click();
      }
    }

    btns.forEach((b, i) => b.addEventListener('pointerdown', (e) => { e.preventDefault(); interactSlot(i); }));
    canvas.addEventListener('pointerdown', (e) => {
      const third = cs.w / 3;
      const idx = Math.min(2, Math.max(0, Math.floor(e.clientX / third)));
      interactSlot(idx);
    });
    window.addEventListener('resize', resize);

    let lastTs = performance.now();

    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      const remain = Math.max(0, duration - elapsed);
      timerEl.textContent = `${remain.toFixed(1)}s`;
      pillEl.textContent = `🍘 投喂 ${fed} · 🛡️ 护图 ${protectedMap}`;

      // 状态刷新
      slots.forEach((s, idx) => {
        s.timer -= dt;
        if (s.timer <= 0) {
          if (s.state === 'idle' || s.state === 'happy') {
            s.state = Math.random() < 0.28 ? 'cheeky' : 'bow';
            s.timer = 1.85 + Math.random() * 0.9;
          } else {
            s.state = 'idle';
            s.timer = 0.65 + Math.random() * 0.6;
          }
        }
        btns[idx].textContent =
          s.state === 'cheeky' ? '🛡️ 护地图!' : s.state === 'bow' ? '🍘 喂仙贝!' : ['左草坪', '中草坪', '右草坪'][idx];
        btns[idx].classList.toggle('ready-glow', s.state === 'bow' || s.state === 'cheeky');
      });

      // 奈良秋日银杏与红叶公园
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.45);
      sky.addColorStop(0, '#85C4E0');
      sky.addColorStop(1, '#FFF3CE');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.48);

      // 金黄银杏与红叶树冠
      ctx.fillStyle = '#F4C44E';
      [0.12, 0.36, 0.84].forEach((xf) => { ctx.beginPath(); ctx.arc(W * xf, H * 0.2, 86, 0, Math.PI * 2); ctx.fill(); });
      ctx.fillStyle = '#E06A47';
      [0.62, 0.96].forEach((xf) => { ctx.beginPath(); ctx.arc(W * xf, H * 0.24, 72, 0, Math.PI * 2); ctx.fill(); });

      // 绿草坪
      ctx.fillStyle = '#73A666';
      ctx.fillRect(0, H * 0.42, W, H * 0.58);
      ctx.fillStyle = '#5D8F52';
      ctx.fillRect(0, H * 0.64, W, H * 0.36);

      // 3 只可爱奈良梅花鹿
      slots.forEach((s) => {
        const sx = s.xf * W;
        const sy = H * 0.58;
        if (s.state === 'idle') {
          ctx.fillStyle = 'rgba(255,253,248,0.28)';
          ctx.beginPath(); ctx.ellipse(sx, sy + 26, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
          return;
        }
        ctx.save();
        ctx.translate(sx, sy);
        const bob = s.state === 'bow' ? Math.sin(elapsed * 8) * 10 : s.state === 'happy' ? -10 : Math.sin(elapsed * 14) * 5;
        ctx.translate(0, bob);

        // 圆滚滚小鹿身体与耳朵
        ctx.fillStyle = s.state === 'cheeky' ? '#B86B43' : '#C68B59';
        ctx.strokeStyle = '#5D3A21'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.ellipse(0, 12, 34, 28, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // 耳朵
        ctx.beginPath(); ctx.ellipse(-26, -16, 10, 18, -0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.ellipse(26, -16, 10, 18, 0.4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        // 脸上白斑与眼睛
        ctx.fillStyle = '#FFF8E7';
        ctx.beginPath(); ctx.arc(-14, 2, 4, 0, Math.PI * 2); ctx.arc(14, 2, 4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#232323';
        ctx.beginPath(); ctx.arc(-11, 10, 3.5, 0, Math.PI * 2); ctx.arc(11, 10, 3.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#3B281E';
        ctx.beginPath(); ctx.ellipse(0, 20, 6, 4.5, 0, 0, Math.PI * 2); ctx.fill();

        // 头顶状态气泡
        ctx.fillStyle = s.state === 'cheeky' ? '#E05A47' : s.state === 'happy' ? '#2ECC71' : '#FFFDF8';
        ctx.beginPath(); ctx.roundRect(-48, -62, 96, 26, 13); ctx.fill();
        ctx.fillStyle = s.state === 'bow' ? '#2F5D50' : '#FFFFFF';
        ctx.font = 'bold 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(s.state === 'cheeky' ? '😈 抢地图!' : s.state === 'happy' ? '💕 开心!' : '🙇 鞠躬求喂', 0, -45);
        ctx.restore();
      });

      // 底部前景：所选主角探身露脸 + 手绘鹿仙贝（红纸束腰）与折叠纸质路书地图！
      ctx.save();
      const handBob = Math.sin(elapsed * 4) * 3;
      ctx.translate(W / 2, H - 126 + handBob);
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, 12, 1.08, { mode: 'full', cheer: false });
      }
      ctx.fillStyle = sleeveCol;
      ctx.beginPath(); ctx.roundRect(-78, 18, 28, 32, 10); ctx.roundRect(50, 18, 28, 32, 10); ctx.fill();
      ctx.fillStyle = handCol; ctx.strokeStyle = '#5D3A21'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(-64, 14, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // 左手手绘烤鹿仙贝叠（带经典红纸带）
      ctx.fillStyle = '#D99B52'; ctx.strokeStyle = '#7A4F24'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(-64, 1, 16, 13, -0.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E05A47';
      ctx.fillRect(-79, -2, 30, 5.5);
      // 右手手绘折叠日本纸质地图
      ctx.fillStyle = handCol; ctx.strokeStyle = '#5D3A21';
      ctx.beginPath(); ctx.arc(64, 14, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFF8E8'; ctx.strokeStyle = '#8C7A64'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(46, -10); ctx.lineTo(58, -14); ctx.lineTo(70, -10); ctx.lineTo(82, -14);
      ctx.lineTo(82, 10); ctx.lineTo(70, 14); ctx.lineTo(58, 10); ctx.lineTo(46, 14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3D8C6E'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(51, 4); ctx.quadraticCurveTo(64, -6, 77, 2); ctx.stroke();
      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(54, 2, 2.2, 0, Math.PI * 2); ctx.arc(74, 1, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 36 * dt; p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 16px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      if (elapsed >= duration) {
        cleanup();
        const grade = fed >= 6 ? 'SSR' : 'S';
        onFinish({
          grade,
          score: 180 + fed * 28 + protectedMap * 35,
          mood: 30 + Math.min(10, fed),
          energy: -4,
          fuel: -6,
          photo: {
            id: 'jp_nara_deer',
            title: grade === 'SSR' ? '奈良鞠躬小鹿(SSR)' : '奈良公园喂鹿日记',
            image: 'assets/scene_jp_nara.svg',
            palette: ['#F4C44E', '#76A868', '#C68B59'],
            icon: '🦌',
            caption: `投喂 ${fed} 只礼貌小鹿 · 护住地图 ${protectedMap} 次`,
          },
          summary: `奈良公园治愈满分！一共喂了 ${fed} 只礼貌鞠躬的小鹿，还机智护住纸质地图 ${protectedMap} 次！`,
        });
        return;
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 8. 🇨🇳 🌊 大理洱海 S 弯：全屏追海鸥 & 抓拍苍山落日 ====================
  function runErhaiDriveGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🌊 大理洱海 S 弯 · 追红嘴鸥</div>
          <div id="mg-score-pill" class="mg-pill-glass">🕊️ 抓拍 0 · ✨ 连击 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">👆 直接点击掠过洱海的红嘴鸥，或等海鸥飞进金色取景框点 📸 快门！</div>
          <button id="mg-snap-btn" class="mg-action-btn snap">📸 抓拍洱海红嘴鸥！</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const gulls = Array.from({ length: 6 }, (_, i) => ({
      x: (i / 6) * cs.w,
      y: cs.h * (0.26 + (i % 3) * 0.11),
      vx: (i % 2 === 0 ? 1 : -1) * (95 + i * 18),
      phase: i * 1.1,
      snappedCd: 0,
    }));

    let elapsed = 0;
    const duration = 14.0;
    let snapped = 0;
    let combo = 0;
    let wasGullLocked = false;
    let stopped = false;
    const popups = [];
    const snapToasts = [];

    function triggerFlash() {
      flashEl.classList.remove('flash');
      void flashEl.offsetWidth;
      flashEl.classList.add('flash');
    }

    function snapNear(targetX, targetY, radius) {
      let hit = false;
      gulls.forEach((g) => {
        if (g.snappedCd > 0) return;
        if (Math.hypot(g.x - targetX, g.y - targetY) <= radius) {
          hit = true;
          g.snappedCd = 1.1;
          snapped++;
          combo++;
          popups.push({
            x: g.x,
            y: g.y - 24,
            text: combo >= 3 ? `✨ 绝美抓拍 ×${combo}!` : '🕊️ 红嘴鸥入画 +1!',
            color: '#FFE066',
            life: 0.95,
          });
        }
      });
      triggerFlash();
      if (hit) {
        if (sfx) sfx.shutter();
        snapToasts.push({ icon: '🕊️', label: `洱海鸥 ×${snapped}`, bg: '#2E8FB8', life: 1.2, maxLife: 1.2 });
      } else {
        combo = 0;
        if (sfx) sfx.click();
        popups.push({ x: targetX, y: targetY - 16, text: '再靠近海鸥一点!', color: '#FFFDF8', life: 0.65 });
      }
    }

    snapBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      snapNear(cs.w / 2, cs.h * 0.42, Math.min(130, cs.w * 0.34));
    });
    canvas.addEventListener('pointerdown', (e) => {
      snapNear(e.clientX, e.clientY, 68);
    });
    window.addEventListener('resize', resize);

    let lastTs = performance.now();
    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w;
      const H = cs.h;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;
      pillEl.textContent = `🕊️ 抓拍 ${snapped} · ✨ 连击 ${combo}`;

      // 苍山洱海日落全景
      const midY = H * 0.56;
      const sky = ctx.createLinearGradient(0, 0, 0, midY);
      sky.addColorStop(0, '#3782C7');
      sky.addColorStop(0.58, '#9FD4F2');
      sky.addColorStop(1, '#FFE6B8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, midY);

      ctx.fillStyle = '#FFF7C8';
      ctx.beginPath();
      ctx.arc(W * 0.78, midY * 0.38, 34, 0, Math.PI * 2);
      ctx.fill();

      // 苍山十九峰 + 玉带云
      ctx.fillStyle = '#567A9C';
      ctx.beginPath();
      ctx.moveTo(0, midY);
      ctx.lineTo(W * 0.16, midY - 72);
      ctx.lineTo(W * 0.38, midY - 108);
      ctx.lineTo(W * 0.62, midY - 82);
      ctx.lineTo(W * 0.84, midY - 96);
      ctx.lineTo(W, midY - 56);
      ctx.lineTo(W, midY);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 253, 248, 0.78)';
      ctx.beginPath();
      ctx.ellipse(W * 0.42, midY - 54, W * 0.36, 13, 0, 0, Math.PI * 2);
      ctx.fill();

      // 洱海与白色 S 弯廊道
      const lake = ctx.createLinearGradient(0, midY, 0, H);
      lake.addColorStop(0, '#44A6CE');
      lake.addColorStop(1, '#1E698C');
      ctx.fillStyle = lake;
      ctx.fillRect(0, midY, W, H - midY);

      ctx.fillStyle = '#EFE5D1';
      ctx.beginPath();
      ctx.moveTo(0, H);
      ctx.lineTo(0, H * 0.74);
      ctx.quadraticCurveTo(W * 0.32, H * 0.68, W * 0.56, H * 0.76);
      ctx.quadraticCurveTo(W * 0.78, H * 0.84, W, H * 0.72);
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();

      // 主角站在洱海 S 弯前景打卡
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, W * 0.82, H * 0.76, 1.15, {
          mode: 'full',
          cheer: combo >= 2,
          wave: Math.sin(elapsed * 5) * 4,
        });
      }

      // 中央黄金取景框
      const fw = Math.min(230, W * 0.58);
      const fh = 136;
      const fx = W / 2;
      const fy = H * 0.42;
      let gullInside = false;

      gulls.forEach((g) => {
        g.x += g.vx * dt;
        if (g.x > W + 50) g.x = -50;
        if (g.x < -50) g.x = W + 50;
        if (g.snappedCd > 0) g.snappedCd = Math.max(0, g.snappedCd - dt);
        const gy = g.y + Math.sin(elapsed * 4.2 + g.phase) * 14;
        if (g.snappedCd <= 0 && Math.abs(g.x - fx) < fw * 0.52 && Math.abs(gy - fy) < fh * 0.55) {
          gullInside = true;
        }
        ctx.save();
        ctx.translate(g.x, gy);
        const flap = Math.sin(elapsed * 11 + g.phase) * 8;
        ctx.strokeStyle = g.snappedCd > 0 ? '#FFE066' : '#FFFDF8';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(-22, flap);
        ctx.quadraticCurveTo(-10, -10 - flap * 0.4, 0, 0);
        ctx.quadraticCurveTo(10, -10 - flap * 0.4, 22, flap);
        ctx.stroke();
        ctx.fillStyle = '#E05A47';
        ctx.beginPath();
        ctx.arc(g.vx > 0 ? 5 : -5, 1, 2.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      if (gullInside && !wasGullLocked && sfx) sfx.tone(1360, 0.04, 'sine', 0.05);
      wasGullLocked = gullInside;
      snapBtn.classList.toggle('ready-glow', gullInside);
      drawProViewfinder(ctx, {
        x: fx,
        y: fy,
        w: fw,
        h: fh,
        locked: gullInside,
        statusText: gullInside ? '● 红嘴鸥入画 · 快按快门!' : '🕊️ 等海鸥入框或直接点海鸥抓拍',
        film: 'CLASSIC CHROME',
        meta: 'f/2.0  1/2000s  ISO 100',
        elapsed,
        dimOutside: true,
        canvasW: W,
        canvasH: H,
      });
      drawPolaroidSnapToast(ctx, snapToasts, dt, W);

      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 36 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          popups.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 17px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      if (elapsed >= duration) {
        cleanup();
        const grade = snapped >= 6 ? 'SSR' : 'S';
        const score = Math.round((190 + snapped * 32) * (hasCamera ? 1.2 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 34 : 24,
          energy: -5,
          fuel: -8,
          photo: {
            id: 'yn_erhai_gull',
            title: grade === 'SSR' ? '大理洱海S弯红嘴鸥(SSR)' : '苍山洱海落日大片',
            image: 'assets/scene_yn_erhai.svg',
            palette: ['#3E8ED0', '#9BD4F5', '#FFF4DA'],
            icon: '🌊',
            caption: `定格 ${snapped} 只红嘴鸥掠过苍山云海`,
          },
          summary: `洱海生态廊道太治愈！一共抓拍到 ${snapped} 次红嘴鸥与苍山玉带云同框！`,
        });
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 9. 🇨🇳 ☸️ 香格里拉独克宗：全屏转动 21 米巨型鎏金转经筒 ====================
  function runPrayerWheelGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">☸️ 独克宗大转经筒 · 顺时针祈福</div>
          <div id="mg-score-pill" class="mg-pill-glass">已转 0.0 / 3.0 圈</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">👆 在转经筒上向右滑动，或连点下方按钮顺时针推动三圈祈福！</div>
          <button id="mg-spin-btn" class="mg-action-btn fire">☸️ 顺时针用力推动转经筒！</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const spinBtn = overlay.querySelector('#mg-spin-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 14.0;
    let angle = 0; // radians
    let vel = 0.25;
    let turns = 0;
    let lastCompletedTurn = 0;
    let stopped = false;
    const sparks = [];
    const popups = [];

    function pushWheel(power = 2.2) {
      vel = Math.min(9.5, vel + power);
      if (sfx) sfx.tone(520 + Math.min(360, vel * 42), 0.07, 'triangle', 0.08);
      for (let i = 0; i < 4; i++) {
        sparks.push({
          x: cs.w / 2 + (Math.random() - 0.5) * 140,
          y: cs.h * 0.44 + (Math.random() - 0.5) * 120,
          vx: (Math.random() - 0.5) * 80,
          vy: -45 - Math.random() * 65,
          life: 0.9,
        });
      }
    }

    spinBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      pushWheel(2.3);
    });
    let dragX = null;
    canvas.addEventListener('pointerdown', (e) => {
      dragX = e.clientX;
    });
    canvas.addEventListener('pointermove', (e) => {
      if (dragX === null) return;
      const dx = e.clientX - dragX;
      if (dx > 22) {
        pushWheel(Math.min(3.2, dx * 0.05));
        dragX = e.clientX;
      }
    });
    window.addEventListener('pointerup', () => {
      dragX = null;
    });
    window.addEventListener('resize', resize);

    let lastTs = performance.now();
    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      vel = Math.max(0.15, vel * (1 - dt * 1.15));
      angle += vel * dt;
      turns = angle / (Math.PI * 2);

      const whole = Math.floor(turns);
      if (whole > lastCompletedTurn) {
        lastCompletedTurn = whole;
        if (sfx) sfx.pack();
        popups.push({
          x: cs.w / 2,
          y: cs.h * 0.28,
          text: whole >= 3 ? '✨ 圆满三圈 · 吉祥如意!' : `☸️ 完成第 ${whole} 圈祈福!`,
          color: '#FFE066',
          life: 1.2,
        });
      }

      const W = cs.w;
      const H = cs.h;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;
      pillEl.textContent = `已转 ${turns.toFixed(1)} / 3.0 圈`;
      spinBtn.classList.toggle('ready-glow', turns >= 3);

      // 香格里拉蓝天 + 远山 + 五彩经幡
      const sky = ctx.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, '#1D4E89');
      sky.addColorStop(0.55, '#68AEE0');
      sky.addColorStop(1, '#D9C7A3');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 飘扬经幡
      const flagColors = ['#2E86C1', '#FFFDF8', '#D94832', '#3C9A63', '#F4C44E'];
      ctx.strokeStyle = '#3B3530';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, H * 0.14);
      ctx.quadraticCurveTo(W * 0.5, H * 0.22, W, H * 0.13);
      ctx.stroke();
      for (let i = 0; i < 10; i++) {
        const t = (i + 0.5) / 10;
        const fx = t * W;
        const fy = H * 0.14 + Math.sin(t * Math.PI) * (H * 0.045);
        const flutter = Math.sin(elapsed * 6 + i) * 5;
        ctx.fillStyle = flagColors[i % 5];
        ctx.beginPath();
        ctx.moveTo(fx - 12, fy);
        ctx.lineTo(fx + 12, fy);
        ctx.lineTo(fx + 10 + flutter, fy + 28);
        ctx.lineTo(fx - 14 + flutter, fy + 28);
        ctx.closePath();
        ctx.fill();
      }

      // 广场地面
      ctx.fillStyle = '#B89E78';
      ctx.fillRect(0, H * 0.68, W, H * 0.32);

      // 巨型鎏金转经筒（带旋转花纹滚动动画）
      const cx = W / 2;
      const cy = H * 0.48;
      const cylW = Math.min(184, W * 0.46);
      const cylH = Math.min(240, H * 0.34);

      // 顶部宝顶金刹与双重伞盖
      ctx.fillStyle = '#D99622';
      ctx.strokeStyle = '#7A490D';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(cx - cylW * 0.68, cy - cylH / 2);
      ctx.quadraticCurveTo(cx, cy - cylH / 2 - 54, cx + cylW * 0.68, cy - cylH / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 鎏金宝顶塔尖
      ctx.fillStyle = '#FFE484';
      ctx.beginPath();
      ctx.moveTo(cx, cy - cylH / 2 - 74);
      ctx.lineTo(cx + 12, cy - cylH / 2 - 44);
      ctx.lineTo(cx - 12, cy - cylH / 2 - 44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 莲花石雕底座
      ctx.fillStyle = '#C9B393';
      ctx.strokeStyle = '#6E5B43';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cx - cylW * 0.58, cy + cylH / 2 + 12, cylW * 1.16, 26, 8);
      ctx.fill();
      ctx.stroke();

      // 筒身鎏金渐变
      const goldG = ctx.createLinearGradient(cx - cylW / 2, cy, cx + cylW / 2, cy);
      goldG.addColorStop(0, '#9E6814');
      goldG.addColorStop(0.28, '#F6CE5E');
      goldG.addColorStop(0.55, '#FFF2B2');
      goldG.addColorStop(0.82, '#D99622');
      goldG.addColorStop(1, '#8A560F');
      ctx.fillStyle = goldG;
      ctx.beginPath();
      ctx.roundRect(cx - cylW / 2, cy - cylH / 2, cylW, cylH, 10);
      ctx.fill();
      ctx.stroke();

      // 随角度滚动的手绘藏纹竖柱 + 八辐法轮浮雕（不再使用字符符号！）
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx - cylW / 2 + 4, cy - cylH / 2 + 4, cylW - 8, cylH - 8, 8);
      ctx.clip();
      ctx.fillStyle = '#A82F23';
      ctx.fillRect(cx - cylW / 2, cy - cylH / 2 + 14, cylW, 22);
      ctx.fillRect(cx - cylW / 2, cy + cylH / 2 - 36, cylW, 22);
      ctx.fillStyle = '#F6CE5E';
      ctx.fillRect(cx - cylW / 2, cy - cylH / 2 + 34, cylW, 4);
      ctx.fillRect(cx - cylW / 2, cy + cylH / 2 - 40, cylW, 4);
      for (let i = 0; i < 6; i++) {
        const phase = (angle + (i * Math.PI) / 3) % (Math.PI * 2);
        const depth = Math.cos(phase);
        if (depth < -0.05) continue;
        const normX = Math.sin(phase);
        const sx = cx + normX * (cylW * 0.45);
        ctx.strokeStyle = 'rgba(130, 48, 18, 0.52)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx, cy - cylH / 2 + 38);
        ctx.lineTo(sx, cy + cylH / 2 - 40);
        ctx.stroke();
        drawDharmaMedallion(ctx, sx, cy, 18, Math.max(0.28, depth));
      }
      ctx.restore();

      // 底部一圈真实旋转的红木铜环推杆把手（配红绸飘带，随转经筒立体公转！）
      const handleY = cy + cylH / 2 - 6;
      const handleItems = [];
      for (let i = 0; i < 8; i++) {
        const phase = (angle + (i * Math.PI) / 4) % (Math.PI * 2);
        const depth = Math.cos(phase);
        if (depth < -0.12) continue;
        handleItems.push({ phase, depth, sx: cx + Math.sin(phase) * (cylW * 0.56) });
      }
      handleItems.sort((a, b) => a.depth - b.depth);
      handleItems.forEach((h) => {
        const sc = 0.72 + h.depth * 0.32;
        ctx.save();
        ctx.translate(h.sx, handleY + h.depth * 10);
        ctx.scale(sc, sc);
        // 铜固定座 + 红木圆推杆把手
        ctx.fillStyle = '#C98A1C';
        ctx.fillRect(-5, -14, 10, 8);
        ctx.fillStyle = '#6B2C1B';
        ctx.strokeStyle = '#3B150B';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(-6.5, -8, 13, 28, 5);
        ctx.fill();
        ctx.stroke();
        // 把手末端鎏金铜帽 + 飘动祈福红丝带
        ctx.fillStyle = '#F6CE5E';
        ctx.beginPath(); ctx.arc(0, 20, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#D93B2B';
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(0, 22);
        ctx.quadraticCurveTo(-8 - vel * 1.4, 30, -14 - vel * 2.2, 36);
        ctx.stroke();
        ctx.restore();
      });

      // 所选主角站在转经筒右侧推转
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, Math.min(W - 44, cx + cylW * 0.62), cy + cylH * 0.36, 1.08, {
          mode: 'full',
          cheer: turns >= 3,
          wave: Math.sin(elapsed * 5) * 4,
        });
      }

      // 金色祈福星火
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.life -= dt;
        if (s.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `rgba(255, 232, 130, ${s.life})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 34 * dt;
        p.life -= dt;
        if (p.life <= 0) {
          popups.splice(i, 1);
          continue;
        }
        ctx.fillStyle = p.color;
        ctx.font = 'bold 18px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      }

      if (elapsed >= duration || turns >= 4.2) {
        cleanup();
        const grade = turns >= 3 ? 'SSR' : 'S';
        onFinish({
          grade,
          score: Math.round(190 + turns * 48),
          mood: grade === 'SSR' ? 36 : 26,
          energy: -5,
          fuel: 0,
          photo: {
            id: 'yn_shangrila_wheel',
            title: grade === 'SSR' ? '香格里拉转经筒祈福(SSR)' : '松赞林寺五彩经幡',
            image: 'assets/scene_yn_shangrila.svg',
            palette: ['#2763A8', '#F4C44E', '#A8382C'],
            icon: '☸️',
            caption: `顺时针转动 ${turns.toFixed(1)} 圈 · 五彩经幡送福`,
          },
          summary: `伴着悠扬铃声顺时针推动独克宗大转经筒 ${turns.toFixed(1)} 圈，把满满高原好运装进旅途！`,
        });
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 10. 🇨🇳 🌅 梅里雪山飞来寺：拂散高原云海定格「日照金山」 ====================
  function runMeiliSunriseGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div id="mg-flash" class="mg-shutter-flash"></div>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🌅 飞来寺 · 梅里日照金山</div>
          <div id="mg-score-pill" class="mg-pill-glass">云海散去 0%</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div id="mg-tip-text" class="mg-sub-tip">👆 用手指左右划动拨开挡住卡瓦格博峰的晨云，迎接日照金山！</div>
          <button id="mg-snap-btn" class="mg-action-btn snap" disabled>🌅 云海散开后定格日照金山</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const flashEl = overlay.querySelector('#mg-flash');
    const timerEl = overlay.querySelector('#mg-timer');
    const pillEl = overlay.querySelector('#mg-score-pill');
    const tipEl = overlay.querySelector('#mg-tip-text');
    const snapBtn = overlay.querySelector('#mg-snap-btn');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const clouds = Array.from({ length: 20 }, (_, i) => ({
      xf: 0.12 + (i % 5) * 0.19 + (Math.random() - 0.5) * 0.05,
      yf: 0.24 + Math.floor(i / 5) * 0.12 + (Math.random() - 0.5) * 0.04,
      r: 58 + (i % 3) * 18,
      alpha: 0.94,
    }));

    let elapsed = 0;
    const duration = 14.0;
    let clearedPct = 0;
    let wiping = false;
    let stopped = false;

    function wipeAt(x, y) {
      let touched = false;
      clouds.forEach((c) => {
        if (c.alpha <= 0.02) return;
        const cx = c.xf * cs.w;
        const cy = c.yf * cs.h;
        if (Math.hypot(cx - x, cy - y) < c.r + 38) {
          c.alpha = Math.max(0, c.alpha - 0.17);
          touched = true;
        }
      });
      if (touched && sfx && Math.random() < 0.2) sfx.tone(560 + Math.random() * 140, 0.04, 'sine', 0.03);
    }

    canvas.addEventListener('pointerdown', (e) => {
      wiping = true;
      wipeAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointermove', (e) => {
      if (wiping) wipeAt(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', () => {
      wiping = false;
    });
    window.addEventListener('resize', resize);

    function finishMeili(snapped) {
      if (stopped) return;
      if (snapped) {
        flashEl.classList.remove('flash');
        void flashEl.offsetWidth;
        flashEl.classList.add('flash');
        if (sfx) sfx.shutter();
      }
      setTimeout(() => {
        if (stopped) return;
        cleanup();
        const grade = clearedPct >= 80 && snapped ? 'SSR' : 'S';
        const score = Math.round((210 + clearedPct * 1.8 + (snapped ? 70 : 0)) * (hasCamera ? 1.2 : 1));
        onFinish({
          grade,
          score,
          mood: grade === 'SSR' ? 40 : 28,
          energy: -5,
          fuel: -10,
          photo: {
            id: 'yn_meili_gold',
            title: grade === 'SSR' ? '梅里日照金山(SSR)' : '卡瓦格博破晓金峰',
            image: 'assets/scene_yn_meili.svg',
            palette: ['#1E2B52', '#FF9F38', '#FFF2A6'],
            icon: '🌅',
            caption: `清晰度 ${clearedPct}% · 6740m 十三峰全峰放金`,
          },
          summary: `奇迹降临！高原云海散尽（清晰度 ${clearedPct}%），6740 米梅里卡瓦格博峰轰然燃起赤金光芒！`,
        });
      }, snapped ? 380 : 60);
    }

    snapBtn.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (clearedPct < 65) return;
      finishMeili(true);
    });

    let lastTs = performance.now();
    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w;
      const H = cs.h;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const totalAlpha = clouds.reduce((s, c) => s + c.alpha, 0);
      clearedPct = Math.min(100, Math.round((1 - totalAlpha / (clouds.length * 0.94)) * 100));
      pillEl.textContent = `云海散去 ${clearedPct}%`;

      const ready = clearedPct >= 65;
      snapBtn.disabled = !ready;
      snapBtn.textContent = ready ? '📸 立刻定格绝世日照金山！' : `继续拨散云海（${clearedPct}% / 65%）`;
      snapBtn.classList.toggle('ready-glow', ready);
      if (ready) tipEl.textContent = '✨ 日照金山全峰点亮！趁这黄金三分钟，立刻按下 📸 快门！';

      // 1. 电影级高山破晓天幕（深靛青 -> 藏紫 -> 玫瑰金霞光）
      const sunProgress = Math.min(1, 0.15 + (clearedPct / 100) * 0.92);
      const baseY = H * 0.72;
      const peakH = Math.min(H * 0.46, 320);

      const sky = ctx.createLinearGradient(0, 0, 0, baseY);
      sky.addColorStop(0, '#0F1836');
      sky.addColorStop(0.38, '#2C2F5A');
      sky.addColorStop(0.70, '#8A4D65');
      sky.addColorStop(0.92, '#E88B5A');
      sky.addColorStop(1, '#FCD28E');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 微光晨星（随天色变亮渐隐）
      if (sunProgress < 0.85) {
        ctx.fillStyle = `rgba(255, 252, 236, ${(0.85 - sunProgress) * 0.9})`;
        [[0.14, 0.12], [0.28, 0.08], [0.46, 0.14], [0.72, 0.10], [0.86, 0.17]].forEach(([sx, sy]) => {
          ctx.beginPath(); ctx.arc(W * sx, H * sy, 1.6, 0, Math.PI * 2); ctx.fill();
        });
      }

      // 2. 破晓丁达尔金色圣光束（随云散逐步绽放！）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const sunOriginX = W * 0.88;
      const sunOriginY = baseY - peakH * 0.42;
      const sunHalo = ctx.createRadialGradient(W * 0.52, baseY - peakH * 0.78, 12, W * 0.52, baseY - peakH * 0.65, W * 0.58);
      sunHalo.addColorStop(0, `rgba(255, 212, 118, ${0.42 * sunProgress})`);
      sunHalo.addColorStop(0.45, `rgba(240, 118, 66, ${0.22 * sunProgress})`);
      sunHalo.addColorStop(1, 'rgba(240, 118, 66, 0)');
      ctx.fillStyle = sunHalo;
      ctx.fillRect(0, 0, W, baseY);

      for (let i = 0; i < 6; i++) {
        const ang = -0.35 - i * 0.11;
        const rayGrad = ctx.createLinearGradient(sunOriginX, sunOriginY, W * 0.15, H * 0.06);
        rayGrad.addColorStop(0, `rgba(255, 218, 130, ${0.14 * sunProgress})`);
        rayGrad.addColorStop(1, 'rgba(255, 218, 130, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(sunOriginX, sunOriginY);
        ctx.lineTo(sunOriginX + Math.cos(ang - 0.03) * W * 1.2, sunOriginY + Math.sin(ang - 0.03) * W * 1.2);
        ctx.lineTo(sunOriginX + Math.cos(ang + 0.03) * W * 1.2, sunOriginY + Math.sin(ang + 0.03) * W * 1.2);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 3. 立体多面体梅里十三峰（背阴冷蓝冰川面 + 受光赤金火烧雪脊，随云散金线自峰顶向下铺开！）
      const peaks = [
        { x: 0.09, h: 0.52, lw: 0.13, rw: 0.12 },
        { x: 0.23, h: 0.68, lw: 0.13, rw: 0.11 },
        { x: 0.37, h: 0.84, lw: 0.14, rw: 0.13 }, // 缅茨姆神女峰
        { x: 0.53, h: 1.00, lw: 0.16, rw: 0.16 }, // 6740m 卡瓦格博主峰
        { x: 0.70, h: 0.82, lw: 0.14, rw: 0.13 }, // 五冠峰
        { x: 0.85, h: 0.62, lw: 0.13, rw: 0.16 },
      ];

      // 远山雪脉暗底
      ctx.fillStyle = '#252B49';
      ctx.beginPath();
      ctx.moveTo(0, baseY);
      peaks.forEach((p) => {
        ctx.lineTo(W * (p.x - p.lw * 0.6), baseY - peakH * p.h * 0.42);
        ctx.lineTo(W * p.x, baseY - peakH * p.h);
        ctx.lineTo(W * (p.x + p.rw * 0.6), baseY - peakH * p.h * 0.45);
      });
      ctx.lineTo(W, baseY);
      ctx.closePath();
      ctx.fill();

      // 逐峰绘制：左侧冰川冷阴影面 + 右侧被朝阳点亮的熔金雪坡 + 炽白金脊反光
      const goldLineFrac = 0.22 + sunProgress * 0.56; // 金光自峰顶向下蔓延的深度！
      peaks.forEach((p) => {
        const px = W * p.x;
        const py = baseY - peakH * p.h;
        const lx = W * (p.x - p.lw);
        const rx = W * (p.x + p.rw);
        const ridgeMidX = px - W * 0.012;
        const ridgeMidY = py + peakH * p.h * 0.68;

        // 左侧冷蓝背阴冰川面
        const shadowG = ctx.createLinearGradient(px, py, lx, baseY);
        shadowG.addColorStop(0, '#5A6D99');
        shadowG.addColorStop(0.55, '#344169');
        shadowG.addColorStop(1, '#1E233C');
        ctx.fillStyle = shadowG;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(ridgeMidX, ridgeMidY);
        ctx.lineTo(lx, baseY);
        ctx.closePath();
        ctx.fill();

        // 右侧受光雪面基底（暗紫红到暖金过渡）
        const litBase = ctx.createLinearGradient(px, py, rx, baseY);
        litBase.addColorStop(0, '#855A7A');
        litBase.addColorStop(1, '#2B2640');
        ctx.fillStyle = litBase;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(rx, baseY);
        ctx.lineTo(ridgeMidX, ridgeMidY);
        ctx.closePath();
        ctx.fill();

        // 核心日照金山熔金受光面（随 sunProgress 自峰顶向下蔓延！）
        const reachY = py + peakH * p.h * goldLineFrac;
        const fireG = ctx.createLinearGradient(px, py, px + W * p.rw * 0.55, reachY);
        fireG.addColorStop(0, `rgba(255, 252, 212, ${Math.min(1, sunProgress * 1.15)})`);
        fireG.addColorStop(0.28, `rgba(255, 198, 76, ${Math.min(1, sunProgress * 1.1)})`);
        fireG.addColorStop(0.68, `rgba(236, 98, 56, ${0.94 * sunProgress})`);
        fireG.addColorStop(1, `rgba(176, 52, 62, ${0.18 * sunProgress})`);
        ctx.fillStyle = fireG;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + (rx - px) * goldLineFrac, reachY);
        ctx.lineTo(px + (rx - px) * goldLineFrac * 0.52, reachY - peakH * 0.04);
        ctx.lineTo(px + (ridgeMidX - px) * goldLineFrac * 1.05, reachY + peakH * 0.02);
        ctx.closePath();
        ctx.fill();

        // 左侧雪脊边缘也被朝阳镀上一缕灼热金边
        ctx.strokeStyle = `rgba(255, 240, 170, ${0.88 * sunProgress})`;
        ctx.lineWidth = p.h >= 0.9 ? 2.6 : 1.7;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - W * p.lw * 0.28, py + peakH * p.h * 0.26);
        ctx.stroke();

        // 冰川细碎雪纹刻线
        ctx.strokeStyle = 'rgba(255, 245, 220, 0.22)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(px + 2, py + 12);
        ctx.lineTo(px + W * p.rw * 0.32, py + peakH * p.h * 0.36);
        ctx.stroke();
      });

      // 峰顶金色大气辉光（Additive Bloom）
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const peakGlow = ctx.createRadialGradient(W * 0.53, baseY - peakH, 8, W * 0.53, baseY - peakH * 0.85, 130);
      peakGlow.addColorStop(0, `rgba(255, 232, 145, ${0.42 * sunProgress})`);
      peakGlow.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = peakGlow;
      ctx.beginPath(); ctx.arc(W * 0.53, baseY - peakH * 0.9, 130, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // 4. 澜沧江深谷层叠翻涌云海（位于雪山脚下与观景台之间）
      for (let i = 0; i < 7; i++) {
        const vx = ((i / 6) * W) + Math.sin(elapsed * 0.4 + i) * 18;
        const vy = baseY - 12 + (i % 2) * 10;
        const vg = ctx.createRadialGradient(vx, vy, 12, vx, vy, 110);
        vg.addColorStop(0, `rgba(255, 218, 192, ${0.55 + sunProgress * 0.2})`);
        vg.addColorStop(1, 'rgba(120, 88, 112, 0)');
        ctx.fillStyle = vg;
        ctx.beginPath(); ctx.ellipse(vx, vy, 125, 34, 0, 0, Math.PI * 2); ctx.fill();
      }

      // 5. 前景飞来寺观景台 + 镀金五白塔 + 经幡 + 欢呼的所选主角
      ctx.fillStyle = '#1D1824';
      ctx.fillRect(0, baseY, W, H - baseY);
      [0.10, 0.19, 0.28, 0.37].forEach((xf, idx) => {
        const sx = W * xf;
        const sc = 0.72 + (idx % 2) * 0.22;
        ctx.save();
        ctx.translate(sx, baseY + 8);
        ctx.scale(sc, sc);
        ctx.fillStyle = '#F7EFE4';
        ctx.fillRect(-14, -14, 28, 14);
        ctx.beginPath(); ctx.arc(0, -16, 11, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#FFCA57';
        ctx.beginPath(); ctx.moveTo(0, -46); ctx.lineTo(5, -26); ctx.lineTo(-5, -26); ctx.closePath(); ctx.fill();
        // 金色朝阳勾边
        ctx.strokeStyle = `rgba(255, 214, 110, ${0.75 * sunProgress})`;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(0, -16, 11, -Math.PI * 0.5, 0); ctx.stroke();
        ctx.restore();
      });

      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, Math.min(W - 56, W * 0.8), baseY + 6, 1.12, {
          mode: 'full',
          cheer: ready,
          wave: Math.sin(elapsed * 4.5) * 4,
        });
      }

      // 飘浮高原云海
      clouds.forEach((c, idx) => {
        if (c.alpha <= 0.02) return;
        const cx = c.xf * W + Math.sin(elapsed * 0.9 + idx) * 12;
        const cy = c.yf * H;
        ctx.save();
        ctx.globalAlpha = c.alpha;
        ctx.fillStyle = '#F7DFD2';
        ctx.beginPath();
        ctx.arc(cx, cy, c.r, 0, Math.PI * 2);
        ctx.arc(cx + c.r * 0.55, cy + 6, c.r * 0.72, 0, Math.PI * 2);
        ctx.arc(cx - c.r * 0.5, cy + 8, c.r * 0.68, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      // 梅里日照金山风光相机取景框
      drawProViewfinder(ctx, {
        x: W / 2,
        y: baseY - peakH * 0.45,
        w: Math.min(W * 0.84, 430),
        h: Math.min(H * 0.42, 290),
        locked: ready,
        statusText: ready ? '● 日照金山全峰点亮 · 快按快门!' : `👆 拨开高原云海（清晰度 ${clearedPct}%）`,
        film: 'KODAK PORTRA',
        meta: 'f/5.6  1/320s  ISO 200',
        progress: clearedPct / 100,
        elapsed,
        dimOutside: false,
        accentColor: '#FFE066',
      });

      if (elapsed >= duration) {
        finishMeili(clearedPct >= 65);
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 11. 🇮🇸 🖤 维克黑沙滩：异星玄武岩与极地海鹦摄影 ====================
  function runIcelandBlackSandPhotoGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🖤 维克 · 雷尼斯黑沙滩</div>
          <div id="mg-score-pill" class="mg-pill-glass">📸 成片 0/3</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">16.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">拖动画面移动取景框，对准飞掠的极地海鹦与玄武岩柱变绿立刻按快门！</div>
          <button id="btn-snap-vik" class="mg-action-btn snap">📸 按下快门定格黑沙滩大片</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#btn-snap-vik');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 16.0;
    let vfX = 0.5;
    let vfY = 0.44;
    let shots = 0;
    let perfectShots = 0;
    let flash = 0;
    let snapToast = null;
    let stopped = false;

    const puffin = { xf: 0.25, yf: 0.36, vx: 0.22, phase: 0 };

    function moveVF(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      vfX = Math.max(0.18, Math.min(0.82, (clientX - rect.left) / rect.width));
      vfY = Math.max(0.24, Math.min(0.68, (clientY - rect.top) / rect.height));
    }

    let dragging = false;
    const onDown = (e) => { dragging = true; moveVF(e.clientX, e.clientY); };
    const onMove = (e) => { if (dragging) moveVF(e.clientX, e.clientY); };
    const onUp = () => { dragging = false; };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function isLocked() {
      const dx = Math.abs(vfX - puffin.xf);
      const dy = Math.abs(vfY - puffin.yf);
      return dx < 0.14 && dy < 0.13;
    }

    function takeShot() {
      if (stopped) return;
      flash = 1;
      const locked = isLocked();
      shots++;
      if (locked) {
        perfectShots++;
        if (sfx) sfx.shutter();
        snapToast = { title: '维克黑沙滩 · 海鹦掠影', sub: '玄武岩柱与北大西洋白浪完美构图', badge: 'PERFECT', life: 1.4 };
      } else {
        if (sfx) sfx.click();
        snapToast = { title: '黑沙滩纪实随拍', sub: '再往极地海鹦方向微调一点会更绝', badge: 'GOOD', life: 1.2 };
      }
      scoreEl.textContent = `📸 成片 ${shots}/3`;
      if (shots >= 3) {
        setTimeout(() => finishVik(), 420);
      }
    }

    snapBtn.addEventListener('click', takeShot);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishVik() {
      if (stopped) return;
      cleanup();
      const base = 180 + perfectShots * 75 + shots * 30;
      const score = Math.round(base * (hasCamera ? 1.25 : 1));
      const grade = perfectShots >= 2 ? 'S' : shots >= 2 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 22 + perfectShots * 4,
        energy: -4,
        summary:
          grade === 'S'
            ? `异星大片出炉！精准定格 ${perfectShots} 张极地海鹦飞掠玄武岩柱的末日构图，随手一发都是冰岛杂志封面！`
            : `拍下了维克黑沙滩与北大西洋巨浪的冷峻氛围，玄武岩柱质感拉满！`,
        photo: {
          id: 'is_vik_blacksand',
          title: grade === 'S' ? '雷尼斯黑沙滩·海鹦掠影' : '维克玄武岩与白浪',
          location: 'Reynisfjara Black Sand Beach',
          image: 'assets/scene_is_blacksand.svg',
          caption: grade === 'S' ? '六角玄武岩柱、翻涌白浪与极地海鹦同框的异星电影感大片。' : '踩在乌黑火山沙滩上直面北大西洋的凛冽海风。',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;

      // 海鹦巡飞运动
      puffin.phase += dt * 5.2;
      puffin.xf += puffin.vx * dt;
      if (puffin.xf > 0.80) { puffin.xf = 0.80; puffin.vx = -0.22 - Math.random() * 0.06; }
      if (puffin.xf < 0.20) { puffin.xf = 0.20; puffin.vx = 0.22 + Math.random() * 0.06; }
      puffin.yf = 0.36 + Math.sin(elapsed * 2.1) * 0.08;

      // 天空
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.56);
      sky.addColorStop(0, '#3C5264');
      sky.addColorStop(0.6, '#7C93A3');
      sky.addColorStop(1, '#CED6DC');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 丁达尔冷光束
      ctx.save();
      ctx.globalAlpha = 0.14 + Math.sin(elapsed * 1.4) * 0.04;
      ctx.fillStyle = '#FFF7E0';
      ctx.beginPath();
      ctx.moveTo(W * 0.58, 0);
      ctx.lineTo(W * 0.72, 0);
      ctx.lineTo(W * 0.52, H * 0.62);
      ctx.lineTo(W * 0.34, H * 0.62);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 深海
      const seaY = H * 0.50;
      ctx.fillStyle = '#203848';
      ctx.fillRect(0, seaY, W, H * 0.24);

      // 三座雷尼斯海蚀柱
      ctx.fillStyle = '#1B2228';
      ctx.beginPath(); ctx.moveTo(W * 0.56, seaY + 34); ctx.lineTo(W * 0.59, seaY - 72); ctx.lineTo(W * 0.62, seaY + 34); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.63, seaY + 38); ctx.lineTo(W * 0.67, seaY - 96); ctx.lineTo(W * 0.71, seaY + 38); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W * 0.72, seaY + 34); ctx.lineTo(W * 0.75, seaY - 52); ctx.lineTo(W * 0.78, seaY + 34); ctx.fill();

      // 左侧六角玄武岩柱群
      const colW = Math.max(18, W * 0.055);
      for (let i = 0; i < 6; i++) {
        const cx = i * colW;
        const topY = H * (0.24 + i * 0.055);
        ctx.fillStyle = i % 2 === 0 ? '#2A3238' : '#364048';
        ctx.strokeStyle = '#14191D';
        ctx.lineWidth = 1.4;
        ctx.fillRect(cx, topY, colW, H * 0.48 - topY + H * 0.22);
        ctx.strokeRect(cx, topY, colW, H * 0.48 - topY + H * 0.22);
      }

      // 动态大西洋白浪
      const waveOffset = Math.sin(elapsed * 2.2) * 14;
      ctx.fillStyle = 'rgba(236, 245, 249, 0.88)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.68 + waveOffset);
      ctx.quadraticCurveTo(W * 0.35, H * 0.64 - waveOffset * 0.5, W * 0.7, H * 0.69 + waveOffset);
      ctx.lineTo(W, H * 0.67);
      ctx.lineTo(W, H * 0.75);
      ctx.lineTo(0, H * 0.75);
      ctx.closePath();
      ctx.fill();

      // 黑色火山沙滩
      ctx.fillStyle = '#191D21';
      ctx.fillRect(0, H * 0.70, W, H * 0.30);

      // 主角站在黑沙滩岩石上眺望
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, W * 0.24, H * 0.72, 1.0, {
          mode: 'full',
          cheer: isLocked(),
          wave: Math.sin(elapsed * 4) * 3,
        });
      }

      // 手绘极地海鹦（Puffin）矢量造型（零 emoji！）
      const px = puffin.xf * W;
      const py = puffin.yf * H;
      const dir = puffin.vx >= 0 ? 1 : -1;
      const flap = Math.sin(puffin.phase) * 14;
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(dir, 1);
      // 翅膀
      ctx.fillStyle = '#1C2228';
      ctx.beginPath();
      ctx.moveTo(-4, -2);
      ctx.quadraticCurveTo(-22, -18 + flap, -30, -4 + flap);
      ctx.quadraticCurveTo(-16, 6, -4, 4);
      ctx.fill();
      // 黑背白肚身体
      ctx.fillStyle = '#1E242B';
      ctx.beginPath(); ctx.ellipse(0, 0, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F7F9FA';
      ctx.beginPath(); ctx.ellipse(2, 4, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
      // 头部 + 白脸颊
      ctx.fillStyle = '#1E242B';
      ctx.beginPath(); ctx.arc(14, -6, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F7F9FA';
      ctx.beginPath(); ctx.arc(16, -5, 5.5, 0, Math.PI * 2); ctx.fill();
      // 标志性红橙彩喙
      ctx.fillStyle = '#F0652F';
      ctx.beginPath(); ctx.moveTo(21, -9); ctx.lineTo(32, -5); ctx.lineTo(21, -1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#F7C948';
      ctx.beginPath(); ctx.moveTo(21, -8); ctx.lineTo(25, -6); ctx.lineTo(21, -3); ctx.closePath(); ctx.fill();
      // 眼睛
      ctx.fillStyle = '#121518';
      ctx.beginPath(); ctx.arc(16, -6, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const locked = isLocked();
      drawProViewfinder(ctx, {
        x: vfX * W,
        y: vfY * H,
        w: Math.min(W * 0.56, 250),
        h: Math.min(H * 0.28, 180),
        locked,
        statusText: locked ? '● 锁定极地海鹦 · 立刻按快门!' : '拖动对准飞掠的极地海鹦',
        film: 'ILFORD NORDIC',
        meta: 'f/2.8  1/1000s  ISO 400',
        progress: shots / 3,
        elapsed,
        dimOutside: true,
        accentColor: '#66E3C4',
      });

      if (flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flash * 0.72})`;
        ctx.fillRect(0, 0, W, H);
        flash = Math.max(0, flash - dt * 3.8);
      }

      if (snapToast) {
        snapToast.life -= dt;
        drawPolaroidSnapToast(ctx, W, H, snapToast);
        if (snapToast.life <= 0) snapToast = null;
      }

      if (elapsed >= duration) {
        finishVik();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 12. 🇮🇸 🧊 杰古沙龙冰河湖：皮划艇穿梭浮冰寻海豹 ====================
  function runIcelandIcebergGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🧊 杰古沙龙 · 蓝冰河湖</div>
          <div id="mg-score-pill" class="mg-pill-glass">💎 蓝冰 0 · 🦭 海豹 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">15.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">左右切道躲避巨型冰山，收集晶莹蓝冰钻、靠近探头小海豹打卡！</div>
          <div class="mg-dual-btns">
            <button id="ice-left" class="mg-action-btn snap">⬅️ 左划桨</button>
            <button id="ice-right" class="mg-action-btn fire">右划桨 ➡️</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const btnLeft = overlay.querySelector('#ice-left');
    const btnRight = overlay.querySelector('#ice-right');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const laneX = [0.24, 0.5, 0.76];
    let lane = 1;
    let boatX = 0.5;
    let elapsed = 0;
    const duration = 15.0;
    let crystals = 0;
    let seals = 0;
    let bumps = 0;
    let spawnTimer = 0.5;
    let stopped = false;
    const objects = [];
    const popups = [];

    function shift(dir) {
      lane = Math.max(0, Math.min(2, lane + dir));
      if (sfx) sfx.click();
    }
    btnLeft.addEventListener('click', () => shift(-1));
    btnRight.addEventListener('click', () => shift(1));

    const onCanvasTap = (e) => {
      const rect = canvas.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      if (rx < 0.45) shift(-1);
      else if (rx > 0.55) shift(1);
    };
    canvas.addEventListener('pointerdown', onCanvasTap);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onCanvasTap);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishIceberg() {
      if (stopped) return;
      cleanup();
      const score = Math.max(120, 170 + crystals * 38 + seals * 65 - bumps * 25);
      const grade = score >= 360 ? 'S' : score >= 260 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 24 + seals * 3,
        energy: -5,
        summary: `冰河湖破冰航行完成！收集 ${crystals} 颗千年蓝冰钻、近距离偶遇 ${seals} 只冰湖小海豹${bumps ? `（轻碰浮冰 ${bumps} 次）` : '（零碰撞丝滑穿行！）'}`,
        photo: {
          id: 'is_jokulsarlon_blueice',
          title: seals > 0 ? '杰古沙龙蓝冰与小海豹' : '瓦特纳千年蓝冰河湖',
          location: 'Jökulsárlón Glacier Lagoon',
          image: 'assets/scene_is_glacier.svg',
          caption: '划着皮划艇穿梭在万年瓦特纳蓝冰山之间，仿佛驶入异星秘境。',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;
      boatX += (laneX[lane] - boatX) * Math.min(1, dt * 12);

      // 生成冰山 / 蓝冰晶 / 海豹
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 0.62;
        const r = Math.random();
        const kind = r < 0.44 ? 'berg' : r < 0.78 ? 'crystal' : 'seal';
        objects.push({
          lane: Math.floor(Math.random() * 3),
          y: 0.24,
          kind,
          speed: 0.40 + Math.random() * 0.14,
          hit: false,
        });
      }

      // 顶部瓦特纳冰川天际线
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.30);
      sky.addColorStop(0, '#4682B4');
      sky.addColorStop(1, '#DDF3FC');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.30);

      // 远景冰川墙
      ctx.fillStyle = '#EBF8FF';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.30);
      ctx.lineTo(W * 0.18, H * 0.18);
      ctx.lineTo(W * 0.40, H * 0.24);
      ctx.lineTo(W * 0.62, H * 0.15);
      ctx.lineTo(W * 0.84, H * 0.22);
      ctx.lineTo(W, H * 0.17);
      ctx.lineTo(W, H * 0.30);
      ctx.closePath();
      ctx.fill();

      // 冰河湖水域
      const water = ctx.createLinearGradient(0, H * 0.28, 0, H);
      water.addColorStop(0, '#4CA8CE');
      water.addColorStop(0.55, '#256F90');
      water.addColorStop(1, '#14445B');
      ctx.fillStyle = water;
      ctx.fillRect(0, H * 0.28, W, H * 0.72);

      // 航道水波纹
      ctx.strokeStyle = 'rgba(210, 245, 255, 0.22)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const wy = H * 0.32 + (((elapsed * 110 + i * 75) % (H * 0.68)));
        ctx.beginPath();
        ctx.moveTo(W * 0.12, wy);
        ctx.quadraticCurveTo(W * 0.5, wy + 8, W * 0.88, wy);
        ctx.stroke();
      }

      const boatPy = H * 0.73;

      // 更新并绘制漂浮物（全手绘矢量）
      objects.forEach((o) => {
        o.y += o.speed * dt;
        const ox = laneX[o.lane] * W;
        const oy = o.y * H;

        if (!o.hit && Math.abs(oy - boatPy) < 34 && Math.abs(ox - boatX * W) < 38) {
          o.hit = true;
          if (o.kind === 'berg') {
            bumps++;
            if (sfx) sfx.tone(150, 0.12, 'sawtooth', 0.08);
            popups.push({ x: ox, y: oy - 24, text: '🧊 擦碰浮冰!', color: '#FFD6A5', life: 0.8 });
          } else if (o.kind === 'crystal') {
            crystals++;
            if (sfx) sfx.pack();
            popups.push({ x: ox, y: oy - 24, text: '💎 蓝冰钻 +1', color: '#B8F2FF', life: 0.85 });
          } else {
            seals++;
            if (sfx) sfx.shutter();
            popups.push({ x: ox, y: oy - 28, text: '📸 抓拍小海豹 +65', color: '#FFF9C4', life: 0.95 });
          }
          scoreEl.textContent = `💎 蓝冰 ${crystals} · 🦭 海豹 ${seals}`;
        }

        if (o.hit) return;

        ctx.save();
        ctx.translate(ox, oy);
        if (o.kind === 'berg') {
          // 锯齿状蓝冰山
          ctx.fillStyle = '#E8FAFF';
          ctx.beginPath(); ctx.moveTo(-28, 12); ctx.lineTo(-14, -22); ctx.lineTo(6, -14); ctx.lineTo(20, -26); ctx.lineTo(30, 12); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#5CC5EA';
          ctx.beginPath(); ctx.moveTo(-6, 12); ctx.lineTo(6, -14); ctx.lineTo(20, -26); ctx.lineTo(26, 12); ctx.closePath(); ctx.fill();
          ctx.fillStyle = 'rgba(200, 245, 255, 0.35)';
          ctx.beginPath(); ctx.ellipse(0, 14, 30, 5, 0, 0, Math.PI * 2); ctx.fill();
        } else if (o.kind === 'crystal') {
          // 透亮钻石蓝冰晶
          ctx.fillStyle = '#B8F2FF';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(13, 0); ctx.lineTo(0, 16); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
        } else {
          // 探出水面圆滚滚小海豹
          ctx.fillStyle = 'rgba(200, 245, 255, 0.45)';
          ctx.beginPath(); ctx.ellipse(0, 10, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#7F8C96';
          ctx.beginPath(); ctx.arc(0, -2, 13, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#CFD8DC';
          ctx.beginPath(); ctx.ellipse(0, 3, 8, 5.5, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#1E2429';
          ctx.beginPath(); ctx.arc(-4.5, -4, 2, 0, Math.PI * 2); ctx.arc(4.5, -4, 2, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(0, 1, 2.2, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // 绘制探险橙色皮划艇 + 旅行主角
      const bx = boatX * W;
      ctx.save();
      ctx.translate(bx, boatPy);
      // 划桨水花
      ctx.strokeStyle = 'rgba(220, 248, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(-16, 26); ctx.lineTo(-24, 42); ctx.moveTo(16, 26); ctx.lineTo(24, 42); ctx.stroke();
      // 船桨
      const paddleAng = Math.sin(elapsed * 8) * 0.22;
      ctx.save();
      ctx.rotate(paddleAng);
      ctx.strokeStyle = '#2C353D';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(-36, 4); ctx.lineTo(36, 4); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.ellipse(-38, 4, 8, 4, 0, 0, Math.PI * 2); ctx.ellipse(38, 4, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // 皮划艇船体
      ctx.fillStyle = '#E86A33';
      ctx.strokeStyle = '#8F3312';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -34);
      ctx.quadraticCurveTo(18, -8, 15, 28);
      ctx.quadraticCurveTo(0, 36, -15, 28);
      ctx.quadraticCurveTo(-18, -8, 0, -34);
      ctx.fill();
      ctx.stroke();
      // 主角头像坐舱
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, -2, 0.92, { mode: 'head' });
      }
      ctx.restore();

      // 飘字提示
      popups.forEach((p) => {
        p.life -= dt;
        p.y -= 28 * dt;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life * 1.4);
          ctx.font = 'bold 14px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }
      });

      if (elapsed >= duration) {
        finishIceberg();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 13. 🇮🇸 🌌 草帽山极光：长曝光追踪欧若拉大爆发 ====================
  function runIcelandAuroraGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🌌 草帽山 · 欧若拉极光大爆发</div>
          <div id="mg-score-pill" class="mg-pill-glass">⚡ 长曝光 0%</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">15.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">左右拖动取景框紧跟最亮的绿紫极光核心，曝光攒满 100% 立刻按快门！</div>
          <button id="btn-snap-aurora" class="mg-action-btn fire">🌌 释放长曝光快门（需先追光）</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#btn-snap-aurora');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 15.0;
    let vfX = 0.5;
    let exposure = 0;
    let ready = false;
    let stopped = false;

    const stars = Array.from({ length: 42 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 37) % 52) / 100,
      r: 0.9 + (i % 3) * 0.5,
      tw: i * 0.7,
    }));

    function moveX(clientX) {
      const rect = canvas.getBoundingClientRect();
      vfX = Math.max(0.20, Math.min(0.80, (clientX - rect.left) / rect.width));
    }

    let dragging = false;
    const onDown = (e) => { dragging = true; moveX(e.clientX); };
    const onMove = (e) => { if (dragging) moveX(e.clientX); };
    const onUp = () => { dragging = false; };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishAurora(perfect) {
      if (stopped) return;
      cleanup();
      const pct = Math.min(100, Math.round(exposure));
      const base = perfect ? 340 : 190 + Math.round(pct * 1.1);
      const score = Math.round(base * (hasCamera ? 1.25 : 1));
      const grade = perfect ? 'S' : pct >= 70 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: perfect ? 34 : 24,
        energy: -4,
        summary: perfect
          ? '天选欧若拉时刻！在草帽山教会瀑布前完成 100% 完美长曝光，翡翠绿与紫罗兰极光漫天倾泻！'
          : `记录下了草帽山夜空的流动极光（曝光完成度 ${pct}%），冰岛此行无憾！`,
        photo: {
          id: 'is_aurora_ssr',
          title: perfect ? 'SSR · 草帽山欧若拉大爆发' : '斯奈山极光守候夜',
          location: 'Kirkjufellsfoss · Iceland',
          image: 'assets/scene_is_kirkjufell.svg',
          caption: perfect ? 'KP5 极光大爆发，绿紫光帘与草帽山瀑布交相辉映的人生级大片。' : '极地繁星之下，翡翠色极光轻轻掠过草帽山巅。',
        },
      });
    }

    snapBtn.addEventListener('click', () => {
      if (stopped) return;
      if (sfx) sfx.shutter();
      finishAurora(exposure >= 95);
    });

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;

      // 极光爆发核心水平游走
      const coreX = 0.5 + Math.sin(elapsed * 0.95) * 0.24 + Math.cos(elapsed * 0.45) * 0.08;
      const locked = Math.abs(vfX - coreX) < 0.14;
      if (locked) {
        exposure = Math.min(100, exposure + dt * 24);
      }
      const pct = Math.round(exposure);
      scoreEl.textContent = `⚡ 长曝光 ${pct}%`;
      if (pct >= 98 && !ready) {
        ready = true;
        snapBtn.textContent = '📸 极光满曝光！立刻按下快门！';
        if (sfx) sfx.win();
      }

      // 极地深空
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.72);
      sky.addColorStop(0, '#050C1B');
      sky.addColorStop(0.55, '#0D243C');
      sky.addColorStop(1, '#1A4054');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 繁星闪烁
      stars.forEach((s) => {
        ctx.fillStyle = `rgba(235, 248, 255, ${0.45 + Math.sin(elapsed * 2.4 + s.tw) * 0.4})`;
        ctx.beginPath();
        ctx.arc(s.x * W, s.y * H, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 多层舞动欧若拉光帘
      for (let layer = 0; layer < 3; layer++) {
        ctx.save();
        const grad = ctx.createLinearGradient(0, H * 0.12, 0, H * 0.48);
        grad.addColorStop(0, layer === 2 ? 'rgba(162, 107, 255, 0.05)' : 'rgba(130, 92, 255, 0.35)');
        grad.addColorStop(0.5, 'rgba(67, 233, 123, 0.68)');
        grad.addColorStop(1, 'rgba(56, 249, 215, 0.02)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        const baseY = H * (0.24 + layer * 0.05);
        ctx.moveTo(0, baseY);
        for (let x = 0; x <= W; x += 24) {
          const nx = x / W;
          const dist = Math.abs(nx - coreX);
          const boost = Math.max(0, 1 - dist * 2.6) * 48;
          const wave = Math.sin(nx * 6 + elapsed * (1.6 + layer * 0.4) + layer) * 22;
          ctx.lineTo(x, baseY + wave - boost);
        }
        ctx.lineTo(W, baseY + 115);
        ctx.lineTo(0, baseY + 115);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // 极光爆发核心垂直光柱
      const cx = coreX * W;
      const coreGrad = ctx.createRadialGradient(cx, H * 0.28, 6, cx, H * 0.28, 95);
      coreGrad.addColorStop(0, 'rgba(182, 255, 218, 0.82)');
      coreGrad.addColorStop(0.5, 'rgba(67, 233, 123, 0.36)');
      coreGrad.addColorStop(1, 'rgba(67, 233, 123, 0)');
      ctx.fillStyle = coreGrad;
      ctx.beginPath(); ctx.arc(cx, H * 0.28, 95, 0, Math.PI * 2); ctx.fill();

      // 草帽山剪影 + 瀑布水面
      const baseY = H * 0.68;
      ctx.fillStyle = '#182A38';
      ctx.beginPath();
      ctx.moveTo(W * 0.24, baseY);
      ctx.lineTo(W * 0.48, baseY - H * 0.22);
      ctx.lineTo(W * 0.52, baseY - H * 0.22);
      ctx.lineTo(W * 0.76, baseY);
      ctx.closePath();
      ctx.fill();

      // 瀑布与水面反光
      ctx.fillStyle = '#0E2434';
      ctx.fillRect(0, baseY, W, H - baseY);
      ctx.fillStyle = 'rgba(72, 238, 155, 0.22)';
      ctx.beginPath(); ctx.ellipse(cx, baseY + 26, 90, 14, 0, 0, Math.PI * 2); ctx.fill();

      // 主角站在前景看极光
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, W * 0.78, H * 0.73, 1.0, {
          mode: 'full',
          cheer: ready,
          wave: Math.sin(elapsed * 3.5) * 3,
        });
      }

      drawProViewfinder(ctx, {
        x: vfX * W,
        y: H * 0.34,
        w: Math.min(W * 0.62, 270),
        h: Math.min(H * 0.30, 195),
        locked,
        statusText: ready ? '● 100% 满曝光 · 立刻按快门!' : locked ? `● 正在追踪欧若拉光核 (${pct}%)` : '左右拖动追住最亮极光核心',
        film: 'ASTRA 3200',
        meta: 'f/1.4  8.0s  ISO 1600',
        progress: pct / 100,
        elapsed,
        dimOutside: false,
        accentColor: '#5CF29F',
      });

      if (elapsed >= duration) {
        finishAurora(exposure >= 80);
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 14. ❄️ ⛷️ 二世古粉雪冲坡：迎着羊蹄山放肆刻滑 ====================
  function runHokkaidoSkiGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">⛷️ 二世古 · 羊蹄山粉雪道</div>
          <div id="mg-score-pill" class="mg-pill-glass">❄️ 粉雪星 0 · 🔥 飞跃 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">15.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">左右切道躲避雪松，冲过粉雪跳台飞跃并收集冰晶雪花！</div>
          <div class="mg-dual-btns">
            <button id="ski-left" class="mg-action-btn snap">⬅️ 左刻滑</button>
            <button id="ski-right" class="mg-action-btn fire">右刻滑 ➡️</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const btnLeft = overlay.querySelector('#ski-left');
    const btnRight = overlay.querySelector('#ski-right');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    const laneX = [0.24, 0.5, 0.76];
    let lane = 1;
    let skierX = 0.5;
    let jumpH = 0;
    let jumpV = 0;
    let elapsed = 0;
    const duration = 15.0;
    let stars = 0;
    let jumps = 0;
    let hits = 0;
    let spawnTimer = 0.45;
    let stopped = false;
    const objects = [];
    const popups = [];
    const snowFlakes = Array.from({ length: 34 }, (_, i) => ({
      x: ((i * 53) % 100) / 100,
      y: ((i * 31) % 100) / 100,
      r: 1.4 + (i % 3) * 0.9,
      sp: 0.14 + (i % 4) * 0.05,
    }));

    function shift(dir) {
      lane = Math.max(0, Math.min(2, lane + dir));
      if (sfx) sfx.click();
    }
    btnLeft.addEventListener('click', () => shift(-1));
    btnRight.addEventListener('click', () => shift(1));

    const onTap = (e) => {
      const rect = canvas.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      if (rx < 0.45) shift(-1);
      else if (rx > 0.55) shift(1);
    };
    canvas.addEventListener('pointerdown', onTap);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onTap);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishSki() {
      if (stopped) return;
      cleanup();
      const score = Math.max(130, 180 + stars * 34 + jumps * 60 - hits * 24);
      const grade = score >= 380 ? 'S' : score >= 270 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 26 + jumps * 3,
        energy: -5,
        summary: `二世古粉雪冲坡完成！收集 ${stars} 枚粉雪冰晶、完成 ${jumps} 次帅气跳台腾空${hits ? `（滚进粉雪堆 ${hits} 次，一点不疼！）` : '（全程丝滑刻滑零失误！）'}`,
        photo: {
          id: 'hk_niseko_powder',
          title: grade === 'S' ? '二世古粉雪·羊蹄山飞跃' : '二世古香槟粉雪刻滑',
          location: 'Niseko Powder Snow',
          image: 'assets/scene_hk_niseko.svg',
          caption: '迎着纯白羊蹄山切开齐膝干粉雪，漫天雪浪飞扬！',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;
      const prevX = skierX;
      skierX += (laneX[lane] - skierX) * Math.min(1, dt * 13);
      const tilt = Math.max(-0.32, Math.min(0.32, (skierX - prevX) * 18));

      if (jumpH > 0 || jumpV > 0) {
        jumpH += jumpV * dt;
        jumpV -= 420 * dt;
        if (jumpH < 0) { jumpH = 0; jumpV = 0; }
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 0.56;
        const r = Math.random();
        const kind = r < 0.42 ? 'pine' : r < 0.78 ? 'flake' : 'ramp';
        objects.push({
          lane: Math.floor(Math.random() * 3),
          y: 0.27,
          kind,
          speed: 0.48 + Math.random() * 0.14,
          hit: false,
        });
      }

      // 晴朗蓝天 + 羊蹄山远景
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.32);
      sky.addColorStop(0, '#367EC0');
      sky.addColorStop(1, '#DDF2FF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H * 0.32);

      // 羊蹄山雪峰
      ctx.fillStyle = '#F7FBFF';
      ctx.beginPath();
      ctx.moveTo(W * 0.12, H * 0.31);
      ctx.lineTo(W * 0.47, H * 0.10);
      ctx.lineTo(W * 0.53, H * 0.10);
      ctx.lineTo(W * 0.88, H * 0.31);
      ctx.closePath();
      ctx.fill();

      // 纯白粉雪雪道
      const snowG = ctx.createLinearGradient(0, H * 0.29, 0, H);
      snowG.addColorStop(0, '#FFFFFF');
      snowG.addColorStop(1, '#D3E8F6');
      ctx.fillStyle = snowG;
      ctx.fillRect(0, H * 0.29, W, H * 0.71);

      // 速度雪道线
      ctx.strokeStyle = 'rgba(130, 178, 212, 0.26)';
      ctx.lineWidth = 2;
      [0.37, 0.63].forEach((lx) => {
        ctx.beginPath();
        ctx.moveTo(W * lx, H * 0.30);
        ctx.lineTo(W * lx, H);
        ctx.stroke();
      });

      const skierPy = H * 0.74;

      objects.forEach((o) => {
        o.y += o.speed * dt;
        const ox = laneX[o.lane] * W;
        const oy = o.y * H;

        if (!o.hit && Math.abs(oy - skierPy) < 32 && Math.abs(ox - skierX * W) < 38) {
          o.hit = true;
          if (o.kind === 'pine' && jumpH < 18) {
            hits++;
            if (sfx) sfx.tone(160, 0.11, 'sawtooth', 0.07);
            popups.push({ x: ox, y: oy - 24, text: '⛄ 扑进粉雪堆!', color: '#E05A47', life: 0.8 });
          } else if (o.kind === 'flake') {
            stars++;
            if (sfx) sfx.pack();
            popups.push({ x: ox, y: oy - 24, text: '❄️ 粉雪晶 +1', color: '#2E86C1', life: 0.85 });
          } else if (o.kind === 'ramp') {
            jumps++;
            jumpV = 210;
            if (sfx) sfx.win();
            popups.push({ x: ox, y: oy - 34, text: '🔥 粉雪大飞跃 +60!', color: '#D97706', life: 0.95 });
          }
          scoreEl.textContent = `❄️ 粉雪星 ${stars} · 🔥 飞跃 ${jumps}`;
        }

        if (o.hit) return;

        ctx.save();
        ctx.translate(ox, oy);
        if (o.kind === 'pine') {
          // 积雪北海道冷杉
          ctx.fillStyle = '#5C4033'; ctx.fillRect(-4, 8, 8, 10);
          ctx.fillStyle = '#254C3E';
          ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(-22, 10); ctx.lineTo(22, 10); ctx.closePath(); ctx.fill();
          ctx.fillStyle = '#F2F9FF';
          ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(-12, -8); ctx.lineTo(12, -8); ctx.closePath(); ctx.fill();
        } else if (o.kind === 'flake') {
          // 六角星形冰晶
          ctx.strokeStyle = '#38A3E0';
          ctx.lineWidth = 2.6;
          for (let a = 0; a < 3; a++) {
            ctx.save();
            ctx.rotate((a * Math.PI) / 3 + elapsed * 2);
            ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(12, 0); ctx.stroke();
            ctx.restore();
          }
          ctx.fillStyle = '#FFFFFF';
          ctx.beginPath(); ctx.arc(0, 0, 4, 0, Math.PI * 2); ctx.fill();
        } else {
          // 粉雪跳台
          ctx.fillStyle = '#9BD0F2';
          ctx.strokeStyle = '#3D7EA6';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(-26, 12);
          ctx.quadraticCurveTo(0, -14, 26, 12);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#FFFDF8';
          ctx.font = 'bold 11px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('JUMP', 0, 8);
        }
        ctx.restore();
      });

      // 绘制滑雪板 + 喷射粉雪浪花 + 主角
      const sx = skierX * W;
      ctx.save();
      ctx.translate(sx, skierPy - jumpH);
      ctx.rotate(tilt);
      // 投影
      ctx.fillStyle = 'rgba(30, 58, 82, 0.22)';
      ctx.beginPath(); ctx.ellipse(0, 32 + jumpH * 0.6, 22, 6, 0, 0, Math.PI * 2); ctx.fill();
      // 粉雪喷雾尾迹
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(-14, 26, 9, 0, Math.PI * 2);
      ctx.arc(14, 28, 8, 0, Math.PI * 2);
      ctx.arc(0, 32, 10, 0, Math.PI * 2);
      ctx.fill();
      // 双色单板
      ctx.fillStyle = '#E05A47';
      ctx.strokeStyle = '#8F261A';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(-24, 18, 48, 11, 5.5); ctx.fill(); ctx.stroke();
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, -4, 0.96, {
          mode: 'full',
          cheer: jumpH > 10,
          wave: Math.sin(elapsed * 7) * 4,
        });
      }
      ctx.restore();

      // 飘雪氛围
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      snowFlakes.forEach((f) => {
        f.y = (f.y + f.sp * dt) % 1;
        f.x = (f.x + Math.sin(elapsed * 2 + f.r) * 0.02 * dt + 1) % 1;
        ctx.beginPath();
        ctx.arc(f.x * W, f.y * H, f.r, 0, Math.PI * 2);
        ctx.fill();
      });

      popups.forEach((p) => {
        p.life -= dt;
        p.y -= 28 * dt;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life * 1.4);
          ctx.font = 'bold 14px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }
      });

      if (elapsed >= duration) {
        finishSki();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 15. ❄️ 🌃 函馆山百万夜景：蓝调时刻缆车与双湾灯火摄影 ====================
  function runHakodateNightPhotoGame(overlay, { hasCamera, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🌃 函馆山 · 百万美元夜景</div>
          <div id="mg-score-pill" class="mg-pill-glass">📸 成片 0/3</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">16.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">拖动取景框对准滑过的函馆空中缆车与璀璨双海湾灯火，变绿立刻按快门！</div>
          <button id="btn-snap-hkd" class="mg-action-btn fire">📸 定格函馆山百万夜景大片</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const snapBtn = overlay.querySelector('#btn-snap-hkd');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 16.0;
    let vfX = 0.5;
    let vfY = 0.44;
    let shots = 0;
    let perfectShots = 0;
    let flash = 0;
    let snapToast = null;
    let stopped = false;

    const cityLights = Array.from({ length: 72 }, (_, i) => {
      const t = i / 72;
      const yf = 0.38 + t * 0.34;
      // 模拟函馆双海湾“小蛮腰”宽度曲线
      const waist = 0.13 + Math.pow((yf - 0.54) / 0.18, 2) * 0.18;
      const spread = (((i * 37) % 100) / 100 - 0.5) * 2 * waist;
      return {
        xf: 0.5 + spread,
        yf,
        r: 1.5 + (i % 3) * 0.9,
        col: i % 5 === 0 ? '#FFF9D6' : i % 3 === 0 ? '#FFD166' : '#FFB347',
        tw: i * 0.6,
      };
    });

    function moveVF(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      vfX = Math.max(0.18, Math.min(0.82, (clientX - rect.left) / rect.width));
      vfY = Math.max(0.24, Math.min(0.68, (clientY - rect.top) / rect.height));
    }

    let dragging = false;
    const onDown = (e) => { dragging = true; moveVF(e.clientX, e.clientY); };
    const onMove = (e) => { if (dragging) moveVF(e.clientX, e.clientY); };
    const onUp = () => { dragging = false; };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function getCablePos() {
      const t = (Math.sin(elapsed * 0.72) + 1) / 2;
      return {
        xf: 0.22 + t * 0.56,
        yf: 0.52 - t * 0.18,
      };
    }

    function isLocked() {
      const cp = getCablePos();
      return Math.abs(vfX - cp.xf) < 0.14 && Math.abs(vfY - cp.yf) < 0.13;
    }

    snapBtn.addEventListener('click', () => {
      if (stopped) return;
      flash = 1;
      const locked = isLocked();
      shots++;
      if (locked) {
        perfectShots++;
        if (sfx) sfx.shutter();
        snapToast = { title: '函馆山 · 百万夜景缆车', sub: '双海湾金色银河与空中缆车绝美同框', badge: 'MILLION $', life: 1.4 };
      } else {
        if (sfx) sfx.click();
        snapToast = { title: '函馆湾蓝调雪夜', sub: '再框住空中缆车就更梦幻了', badge: 'GOOD', life: 1.2 };
      }
      scoreEl.textContent = `📸 成片 ${shots}/3`;
      if (shots >= 3) {
        setTimeout(() => finishHakodate(), 420);
      }
    });

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishHakodate() {
      if (stopped) return;
      cleanup();
      const base = 190 + perfectShots * 85 + shots * 30;
      const score = Math.round(base * (hasCamera ? 1.25 : 1));
      const grade = perfectShots >= 2 ? 'S' : shots >= 2 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 28 + perfectShots * 4,
        energy: -3,
        summary:
          grade === 'S'
            ? `世界三大夜景封神！蓝调时刻精准抓拍 ${perfectShots} 张函馆缆车掠过双海湾金色银河的百万大片！`
            : `在漫天飞雪的函馆山顶定格了璀璨双海湾灯火，浪漫值直接拉满！`,
        photo: {
          id: 'hk_hakodate_million',
          title: grade === 'S' ? 'SSR · 函馆百万美元夜景' : '函馆山雪夜双湾灯火',
          location: 'Mt. Hakodate Observatory',
          image: 'assets/scene_hk_hakodate.svg',
          caption: grade === 'S' ? '蓝调魔幻时刻，双海湾对称灯海与空中缆车同框的人生级夜景。' : '站在海拔 334 米函馆山顶，看万家灯火在飘雪中闪耀。',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;

      // 深蓝雪夜天空
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.40);
      sky.addColorStop(0, '#061126');
      sky.addColorStop(0.65, '#12294A');
      sky.addColorStop(1, '#264870');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      // 津轻海峡深蓝海面
      ctx.fillStyle = '#0A1C33';
      ctx.fillRect(0, H * 0.36, W, H * 0.64);

      // 函馆双海湾“小蛮腰”半岛暗影与暖金光晕
      ctx.fillStyle = '#141E2B';
      ctx.beginPath();
      ctx.moveTo(W * 0.20, H * 0.36);
      ctx.lineTo(W * 0.80, H * 0.36);
      ctx.bezierCurveTo(W * 0.66, H * 0.48, W * 0.62, H * 0.56, W * 0.78, H * 0.74);
      ctx.lineTo(W * 0.22, H * 0.74);
      ctx.bezierCurveTo(W * 0.38, H * 0.56, W * 0.34, H * 0.48, W * 0.20, H * 0.36);
      ctx.closePath();
      ctx.fill();

      const glow = ctx.createRadialGradient(W * 0.5, H * 0.55, 10, W * 0.5, H * 0.55, W * 0.32);
      glow.addColorStop(0, 'rgba(255, 214, 112, 0.55)');
      glow.addColorStop(0.55, 'rgba(246, 168, 68, 0.18)');
      glow.addColorStop(1, 'rgba(246, 168, 68, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.55, W * 0.32, 0, Math.PI * 2); ctx.fill();

      // 璀璨闪烁万家灯火
      cityLights.forEach((l) => {
        const alpha = 0.65 + Math.sin(elapsed * 3.5 + l.tw) * 0.32;
        ctx.fillStyle = l.col;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        ctx.arc(l.xf * W, l.yf * H, l.r, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      // 空中缆车索道与滑行缆车
      ctx.strokeStyle = 'rgba(176, 206, 232, 0.55)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(W * 0.08, H * 0.57);
      ctx.lineTo(W * 0.92, H * 0.30);
      ctx.stroke();

      const cp = getCablePos();
      const cx = cp.xf * W;
      const cy = cp.yf * H;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.strokeStyle = '#DCEAF6'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(0, 2); ctx.stroke();
      ctx.fillStyle = '#1E3147'; ctx.strokeStyle = '#9BC0DE'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(-22, 2, 44, 22, 5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE699';
      ctx.fillRect(-16, 7, 12, 9);
      ctx.fillRect(4, 7, 12, 9);
      ctx.restore();

      // 前景展望台护栏 + 主角欣赏百万夜景
      ctx.fillStyle = '#0D1726';
      ctx.fillRect(0, H * 0.72, W, H * 0.28);
      ctx.strokeStyle = 'rgba(220, 238, 255, 0.65)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H * 0.72); ctx.lineTo(W, H * 0.72); ctx.stroke();

      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, W * 0.80, H * 0.74, 1.0, {
          mode: 'full',
          cheer: isLocked(),
          wave: Math.sin(elapsed * 3.8) * 3,
        });
      }

      const locked = isLocked();
      drawProViewfinder(ctx, {
        x: vfX * W,
        y: vfY * H,
        w: Math.min(W * 0.58, 260),
        h: Math.min(H * 0.28, 185),
        locked,
        statusText: locked ? '● 锁定函馆缆车与百万夜景 · 按快门!' : '拖动对准滑行的函馆山空中缆车',
        film: 'CINESTILL 800T',
        meta: 'f/2.0  1/30s  ISO 800',
        progress: shots / 3,
        elapsed,
        dimOutside: true,
        accentColor: '#FFD166',
      });

      if (flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flash * 0.72})`;
        ctx.fillRect(0, 0, W, H);
        flash = Math.max(0, flash - dt * 3.8);
      }

      if (snapToast) {
        snapToast.life -= dt;
        drawPolaroidSnapToast(ctx, W, H, snapToast);
        if (snapToast.life <= 0) snapToast = null;
      }

      if (elapsed >= duration) {
        finishHakodate();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 16. ❄️ 🐧 旭山动物园：企鹅雪地漫步与玩雪互动 ====================
  function runHokkaidoPenguinWalkGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🐧 旭山动物园 · 企鹅雪地游行</div>
          <div id="mg-score-pill" class="mg-pill-glass">🐧 互动 0 · ⛄ 堆雪人 0%</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">14.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">点一点摇摆走过的小企鹅打招呼拍萌照，接住飘落大雪球一起堆雪人！</div>
          <div class="mg-dual-btns">
            <button id="btn-cheer-peng" class="mg-action-btn snap">🐧 挥手招企鹅</button>
            <button id="btn-roll-snow" class="mg-action-btn fire">⛄ 滚雪球玩雪</button>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const btnCheer = overlay.querySelector('#btn-cheer-peng');
    const btnSnow = overlay.querySelector('#btn-roll-snow');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 14.0;
    let cheers = 0;
    let snowmanPct = 0;
    let stopped = false;
    const popups = [];

    const penguins = [
      { xf: 0.16, yf: 0.60, vx: 0.12, waddle: 0, happy: 0 },
      { xf: 0.44, yf: 0.64, vx: 0.10, waddle: 1.8, happy: 0 },
      { xf: 0.72, yf: 0.58, vx: 0.11, waddle: 3.4, happy: 0 },
    ];

    function cheerNearest(targetX = 0.5) {
      let best = penguins[0];
      let bestD = 9;
      penguins.forEach((p) => {
        const d = Math.abs(p.xf - targetX);
        if (d < bestD) { bestD = d; best = p; }
      });
      best.happy = 1.0;
      cheers++;
      if (sfx) sfx.pack();
      popups.push({ x: best.xf * cs.w, y: best.yf * cs.h - 42, text: '🐧 企鹅挥翅卖萌 +1!', color: '#1B4965', life: 0.85 });
      scoreEl.textContent = `🐧 互动 ${cheers} · ⛄ 堆雪人 ${Math.min(100, snowmanPct)}%`;
    }

    function rollSnowball() {
      snowmanPct = Math.min(100, snowmanPct + 14);
      if (sfx) sfx.shutter();
      popups.push({ x: cs.w * 0.24, y: cs.h * 0.56, text: snowmanPct >= 100 ? '⛄ 北海道大雪人完工!' : '❄️ 滚雪球 +14%', color: '#2E86C1', life: 0.85 });
      scoreEl.textContent = `🐧 互动 ${cheers} · ⛄ 堆雪人 ${snowmanPct}%`;
    }

    btnCheer.addEventListener('click', () => cheerNearest(0.5));
    btnSnow.addEventListener('click', rollSnowball);

    const onTap = (e) => {
      const rect = canvas.getBoundingClientRect();
      const rx = (e.clientX - rect.left) / rect.width;
      if (rx < 0.32) rollSnowball();
      else cheerNearest(rx);
    };
    canvas.addEventListener('pointerdown', onTap);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onTap);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishPenguin() {
      if (stopped) return;
      cleanup();
      const score = 160 + cheers * 22 + Math.round(snowmanPct * 1.4);
      const grade = score >= 360 ? 'S' : score >= 260 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 30,
        energy: -2,
        summary: `旭山雪地玩雪大满足！和 ${cheers} 次摇摆走过的王企鹅亲密互动，还把北海道大雪人堆到了 ${snowmanPct}%！`,
        photo: {
          id: 'hk_asahiyama_penguin',
          title: '旭山雪道·企鹅漫步与大雪人',
          location: 'Asahiyama Zoo · Hokkaido',
          image: 'assets/scene_hk_penguin.svg',
          caption: '呆萌王企鹅排着队摇摇摆摆走过雪地，冬日北海道治愈满分！',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;

      // 冬日晴空 + 纯白雪场
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.45);
      sky.addColorStop(0, '#62A3D6');
      sky.addColorStop(1, '#EAF6FF');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, H);

      ctx.fillStyle = '#F5FBFF';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.44);
      ctx.quadraticCurveTo(W * 0.5, H * 0.39, W, H * 0.45);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 雪地游行红白护绳
      ctx.strokeStyle = '#E05A47';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, H * 0.52); ctx.lineTo(W, H * 0.52); ctx.stroke();

      // 左侧越堆越大的北海道雪人（手绘矢量）
      const smX = W * 0.22;
      const smY = H * 0.68;
      const prog = snowmanPct / 100;
      if (prog > 0.05) {
        ctx.save();
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#B8D4E8'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(smX, smY, 24 + prog * 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (prog > 0.35) {
          ctx.beginPath(); ctx.arc(smX, smY - 38, 16 + prog * 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // 红围巾 + 胡萝卜鼻子 + 小眼睛
          ctx.fillStyle = '#E05A47'; ctx.fillRect(smX - 18, smY - 22, 36, 7);
          ctx.fillStyle = '#232629';
          ctx.beginPath(); ctx.arc(smX - 6, smY - 42, 2.2, 0, Math.PI * 2); ctx.arc(smX + 6, smY - 42, 2.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#F2852A';
          ctx.beginPath(); ctx.moveTo(smX, smY - 39); ctx.lineTo(smX + 12, smY - 36); ctx.lineTo(smX, smY - 34); ctx.closePath(); ctx.fill();
        }
        if (prog >= 0.85) {
          // 红色绒球针织帽
          ctx.fillStyle = '#D94832';
          ctx.beginPath(); ctx.arc(smX, smY - 54, 15, Math.PI, 0); ctx.fill();
          ctx.fillStyle = '#FFFDF8';
          ctx.beginPath(); ctx.arc(smX, smY - 70, 5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }

      // 主角在右侧挥手看企鹅
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, W * 0.80, H * 0.69, 1.0, {
          mode: 'full',
          cheer: cheers > 0,
          wave: Math.sin(elapsed * 4.5) * 4,
        });
      }

      // 手绘呆萌王企鹅摇摆游行
      penguins.forEach((p) => {
        p.xf += p.vx * dt;
        if (p.xf > 0.84) { p.xf = 0.84; p.vx = -Math.abs(p.vx); }
        if (p.xf < 0.30) { p.xf = 0.30; p.vx = Math.abs(p.vx); }
        p.waddle += dt * 7;
        if (p.happy > 0) p.happy = Math.max(0, p.happy - dt * 1.4);

        const px = p.xf * W;
        const py = p.yf * H - p.happy * 12;
        const tilt = Math.sin(p.waddle) * 0.14;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(tilt);
        // 阴影
        ctx.fillStyle = 'rgba(42, 74, 102, 0.18)';
        ctx.beginPath(); ctx.ellipse(0, 24, 16, 5, 0, 0, Math.PI * 2); ctx.fill();
        // 企鹅黑白胖身体 + 橘黄脖颈
        ctx.fillStyle = '#222831';
        ctx.beginPath(); ctx.ellipse(0, 0, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath(); ctx.ellipse(0, 3, 10, 16, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFB703';
        ctx.beginPath(); ctx.ellipse(0, -10, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
        // 小翅膀
        const wingAng = p.happy > 0 ? -0.9 : -0.25;
        ctx.save(); ctx.translate(-14, -4); ctx.rotate(wingAng);
        ctx.fillStyle = '#222831'; ctx.beginPath(); ctx.ellipse(0, 8, 4, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        ctx.save(); ctx.translate(14, -4); ctx.rotate(-wingAng);
        ctx.fillStyle = '#222831'; ctx.beginPath(); ctx.ellipse(0, 8, 4, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        // 眼睛与尖嘴
        ctx.fillStyle = '#FFFDF8';
        ctx.beginPath(); ctx.arc(-4.5, -15, 2.2, 0, Math.PI * 2); ctx.arc(4.5, -15, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#111';
        ctx.beginPath(); ctx.arc(-4.5, -15, 1.1, 0, Math.PI * 2); ctx.arc(4.5, -15, 1.1, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#F2852A';
        ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(3, -12); ctx.lineTo(0, -7); ctx.closePath(); ctx.fill();
        ctx.restore();
      });

      popups.forEach((p) => {
        p.life -= dt;
        p.y -= 28 * dt;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life * 1.4);
          ctx.font = 'bold 14px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }
      });

      if (elapsed >= duration) {
        finishPenguin();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 17. 🇵🇭 🤿 墨宝深潜：潜水面罩鱼式呼吸 + 水下身体游动 ====================
  function runPhilippinesDivingGame(overlay, { hasSnorkel, character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🤿 墨宝 · 沙丁鱼风暴深潜</div>
          <div id="mg-score-pill" class="mg-pill-glass">🐟 鱼群 0 · 🫧 心流 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">18.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">拖动画面控制身体游动追鱼群/海龟！长按「吸气」上浮充氧，松开「吐泡」下潜保持绿色鱼式呼吸区！</div>
          <button id="btn-dive-breath" class="mg-action-btn fire">🤿 按住面罩吸气 ↑ · 松开吐泡呼气 ↓</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const breathBtn = overlay.querySelector('#btn-dive-breath');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 18.0;
    let inhaling = false;
    let lungAir = 58; // 0~100，35~78 为最佳鱼式呼吸中性浮力心流区
    let breathCycles = 0;
    let wasHigh = false;
    let zenSec = 0;
    let encountered = 0;
    let stopped = false;

    const diver = {
      x: 0.32,
      y: 0.48,
      tx: 0.32,
      ty: 0.48,
      vx: 0,
      vy: 0,
      facing: 1,
      kick: 0,
    };

    const bubbles = [];
    const popups = [];
    const seaLife = [
      { kind: 'sardine', x: 0.72, y: 0.34, vx: -0.06, phase: 0.2, cooldown: 0 },
      { kind: 'sardine', x: 0.25, y: 0.64, vx: 0.055, phase: 1.8, cooldown: 0 },
      { kind: 'turtle', x: 0.78, y: 0.56, vx: -0.045, phase: 0.9, cooldown: 0 },
      { kind: 'clown', x: 0.54, y: 0.72, vx: -0.035, phase: 2.6, cooldown: 0 },
    ];

    let bubbleEmitTimer = 0;
    let breathToneTimer = 0;

    const startInhale = (e) => {
      e.preventDefault();
      inhaling = true;
      breathBtn.textContent = '🫁 面罩吸气中 ↑（浮力上升…松开吐泡）';
      if (sfx) sfx.tone(240, 0.08, 'sine', 0.06);
    };
    const stopInhale = () => {
      if (!inhaling) return;
      inhaling = false;
      breathBtn.textContent = '🤿 按住面罩吸气 ↑ · 松开吐泡呼气 ↓';
      if (sfx) sfx.tone(360, 0.06, 'triangle', 0.05);
      // 呼气瞬间从面罩吐出一串清脆银泡
      for (let i = 0; i < 6; i++) {
        bubbles.push({
          x: diver.x * cs.w + diver.facing * 20 + (Math.random() - 0.5) * 10,
          y: diver.y * cs.h - 4 + (Math.random() - 0.5) * 8,
          r: 3 + Math.random() * 5,
          vy: 48 + Math.random() * 38,
          wob: Math.random() * 6,
        });
      }
    };

    breathBtn.addEventListener('pointerdown', startInhale);
    window.addEventListener('pointerup', stopInhale);
    window.addEventListener('pointercancel', stopInhale);

    let steering = false;
    function setSwimTarget(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      diver.tx = Math.max(0.10, Math.min(0.90, (clientX - rect.left) / rect.width));
      diver.ty = Math.max(0.18, Math.min(0.80, (clientY - rect.top) / rect.height));
    }
    const onDown = (e) => { steering = true; setSwimTarget(e.clientX, e.clientY); };
    const onMove = (e) => { if (steering) setSwimTarget(e.clientX, e.clientY); };
    const onUp = () => { steering = false; };
    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);

    function cleanup() {
      stopped = true;
      breathBtn.removeEventListener('pointerdown', startInhale);
      window.removeEventListener('pointerup', stopInhale);
      window.removeEventListener('pointercancel', stopInhale);
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishDive() {
      if (stopped) return;
      cleanup();
      const base = 170 + encountered * 42 + Math.round(zenSec * 14) + breathCycles * 18;
      const score = Math.round(base * (hasSnorkel ? 1.2 : 1));
      const grade = score >= 400 ? 'S' : score >= 280 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 28 + Math.min(8, encountered),
        energy: -4,
        summary: `墨宝深潜完成！像鱼一样完成 ${breathCycles} 次平稳面罩呼吸（心流浮力 ${zenSec.toFixed(1)}s），在水下近距离邂逅 ${encountered} 次沙丁鱼风暴与海龟！`,
        photo: {
          id: 'ph_moalboal_sardines',
          title: grade === 'S' ? 'SSR · 墨宝沙丁鱼风暴深潜' : '墨宝珊瑚海龟潜游',
          location: 'Moalboal · Cebu',
          image: 'assets/scene_ph_dive.svg',
          caption: '透过潜水面罩听见自己的气泡呼吸声，与百万沙丁鱼和绿海龟自在共舞。',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;

      // 潜水面罩呼吸模拟：吸气肺气上升+轻微正浮力，呼气吐泡肺气下降+轻微负浮力
      if (inhaling) {
        lungAir = Math.min(100, lungAir + dt * 36);
        diver.ty = Math.max(0.18, diver.ty - dt * 0.085);
        if (lungAir > 68) wasHigh = true;
        breathToneTimer -= dt;
        if (breathToneTimer <= 0) {
          breathToneTimer = 0.45;
          if (sfx) sfx.tone(210 + lungAir * 1.4, 0.06, 'sine', 0.03);
        }
      } else {
        lungAir = Math.max(8, lungAir - dt * 24);
        diver.ty = Math.min(0.80, diver.ty + dt * 0.055);
        if (wasHigh && lungAir < 48) {
          wasHigh = false;
          breathCycles++;
          popups.push({ x: diver.x * W, y: diver.y * H - 34, text: '🫧 鱼式呼吸节拍 +18', color: '#A5F3FC', life: 0.9 });
        }
        // 呼气持续吐出细腻气泡
        bubbleEmitTimer -= dt;
        if (bubbleEmitTimer <= 0) {
          bubbleEmitTimer = 0.16;
          bubbles.push({
            x: diver.x * W + diver.facing * 20,
            y: diver.y * H - 4,
            r: 2.5 + Math.random() * 4,
            vy: 52 + Math.random() * 32,
            wob: Math.random() * 6,
          });
        }
      }

      const inZen = lungAir >= 34 && lungAir <= 78;
      if (inZen) zenSec += dt;

      // 潜水员身体顺滑游动物理 + 脚蹼摆动频率随速度变化
      const dx = diver.tx - diver.x;
      const dy = diver.ty - diver.y;
      diver.vx += (dx * 4.5 - diver.vx) * Math.min(1, dt * 6);
      diver.vy += (dy * 4.5 - diver.vy) * Math.min(1, dt * 6);
      diver.x = Math.max(0.08, Math.min(0.92, diver.x + diver.vx * dt));
      diver.y = Math.max(0.16, Math.min(0.82, diver.y + diver.vy * dt));
      if (Math.abs(diver.vx) > 0.02) diver.facing = diver.vx >= 0 ? 1 : -1;
      const spd = Math.hypot(diver.vx, diver.vy);
      diver.kick += dt * (4.5 + spd * 14);

      // 深海渐变背景 + 动态水下丁达尔光柱
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#1CC7D8');
      bg.addColorStop(0.45, '#0D789C');
      bg.addColorStop(1, '#062C4A');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.save();
      for (let i = 0; i < 3; i++) {
        const rx = W * (0.2 + i * 0.3) + Math.sin(elapsed * 0.6 + i) * 24;
        const rg = ctx.createLinearGradient(rx, 0, rx, H * 0.8);
        rg.addColorStop(0, 'rgba(225, 255, 255, 0.28)');
        rg.addColorStop(1, 'rgba(225, 255, 255, 0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.moveTo(rx - 32, 0); ctx.lineTo(rx + 36, 0);
        ctx.lineTo(rx - 38, H * 0.85); ctx.lineTo(rx - 108, H * 0.85);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // 海底多彩珊瑚礁
      ctx.fillStyle = '#073552';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.86);
      ctx.quadraticCurveTo(W * 0.35, H * 0.81, W * 0.65, H * 0.87);
      ctx.lineTo(W, H * 0.83); ctx.lineTo(W, H); ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 更新并绘制海洋生物（沙丁鱼群 / 绿海龟 / 小丑鱼，全手绘矢量）
      seaLife.forEach((s) => {
        s.x += s.vx * dt;
        s.phase += dt * 3.2;
        if (s.cooldown > 0) s.cooldown -= dt;
        if (s.x < 0.08) { s.x = 0.08; s.vx = Math.abs(s.vx); }
        if (s.x > 0.92) { s.x = 0.92; s.vx = -Math.abs(s.vx); }
        const sx = s.x * W;
        const sy = s.y * H + Math.sin(s.phase) * 10;

        if (s.cooldown <= 0 && Math.hypot(sx - diver.x * W, sy - diver.y * H) < 58) {
          s.cooldown = 2.4;
          encountered++;
          if (sfx) sfx.pack();
          const msg = s.kind === 'turtle' ? '🐢 与绿海龟共游 +42' : s.kind === 'sardine' ? '🐟 穿过沙丁鱼风暴 +42' : '🐠 偶遇珊瑚小丑鱼 +42';
          popups.push({ x: sx, y: sy - 26, text: msg, color: '#FFF9C4', life: 1.0 });
          scoreEl.textContent = `🐟 鱼群 ${encountered} · 🫧 心流 ${Math.round(zenSec)}s`;
        }

        ctx.save();
        ctx.translate(sx, sy);
        ctx.scale(s.vx >= 0 ? 1 : -1, 1);
        if (s.kind === 'sardine') {
          // 银色沙丁鱼小旋涡（7 条银鱼齐游）
          ctx.fillStyle = 'rgba(220, 248, 255, 0.88)';
          [[-18, -10], [0, -14], [18, -6], [-12, 4], [8, 2], [22, 10], [-2, 14]].forEach(([fx, fy]) => {
            ctx.beginPath(); ctx.ellipse(fx, fy, 11, 3.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.beginPath(); ctx.moveTo(fx - 10, fy); ctx.lineTo(fx - 16, fy - 4); ctx.lineTo(fx - 16, fy + 4); ctx.closePath(); ctx.fill();
          });
        } else if (s.kind === 'turtle') {
          ctx.fillStyle = '#2E7D63'; ctx.strokeStyle = '#174A39'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.ellipse(0, 0, 28, 17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#62B886';
          ctx.beginPath(); ctx.ellipse(30, -2, 10, 6.5, 0, 0, Math.PI * 2); ctx.fill();
          const finAng = Math.sin(s.phase * 1.4) * 0.35;
          ctx.save(); ctx.rotate(finAng);
          ctx.beginPath(); ctx.ellipse(6, 16, 14, 6, 0.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
          ctx.fillStyle = '#0F1F24'; ctx.beginPath(); ctx.arc(34, -3, 1.8, 0, Math.PI * 2); ctx.fill();
        } else {
          ctx.fillStyle = '#F26B3A';
          ctx.beginPath(); ctx.ellipse(0, 0, 15, 9, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(-3, -8, 4.5, 16);
          ctx.fillStyle = '#141B22'; ctx.beginPath(); ctx.arc(8, -2, 1.8, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      });

      // 绘制潜水员全身（带踢水脚蹼、氧气瓶、潜水面罩呼吸管 + 所选主角头像！）
      const dxPx = diver.x * W;
      const dyPx = diver.y * H;
      const tilt = Math.max(-0.32, Math.min(0.32, diver.vy * 0.9 * diver.facing));
      ctx.save();
      ctx.translate(dxPx, dyPx);
      ctx.scale(diver.facing, 1);
      ctx.rotate(tilt);

      // 踢水双脚蹼
      const k1 = Math.sin(diver.kick) * 11;
      const k2 = Math.sin(diver.kick + Math.PI) * 11;
      ctx.strokeStyle = '#1C2B36'; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-16, 4); ctx.lineTo(-34, 6 + k1 * 0.5); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-34, -2 + k2 * 0.5); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.ellipse(-42, 6 + k1 * 0.6, 11, 4.5, 0.15, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(-42, -2 + k2 * 0.6, 11, 4.5, -0.15, 0, Math.PI * 2); ctx.fill();

      // 黄色水肺氧气瓶
      ctx.fillStyle = '#F6C85F'; ctx.strokeStyle = '#9C6F1C'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-18, -18, 26, 9, 4.5); ctx.fill(); ctx.stroke();

      // 湿衣躯干（吸气时胸腔微微舒展！）
      const chest = inhaling ? 1.5 : 0;
      ctx.fillStyle = '#1E3446'; ctx.strokeStyle = '#56CFE1'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.ellipse(-4, 0, 20, 10 + chest, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // 主角头像 + 透明潜水面罩 + 呼吸调节器
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, 18, -4, 0.85, { mode: 'head' });
      }
      ctx.fillStyle = inhaling ? 'rgba(170, 250, 255, 0.42)' : 'rgba(130, 230, 255, 0.28)';
      ctx.strokeStyle = '#FFE066'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(14, -13, 14, 10, 4); ctx.fill(); ctx.stroke();
      // 调节器呼吸嘴管
      ctx.strokeStyle = '#25323D'; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(4, -14); ctx.quadraticCurveTo(22, -12, 23, 3); ctx.stroke();
      ctx.restore();

      // 上升银色呼吸气泡
      ctx.strokeStyle = 'rgba(240, 255, 255, 0.82)';
      ctx.fillStyle = 'rgba(210, 250, 255, 0.34)';
      ctx.lineWidth = 1.3;
      for (let i = bubbles.length - 1; i >= 0; i--) {
        const b = bubbles[i];
        b.y -= b.vy * dt;
        b.x += Math.sin(elapsed * 5 + b.wob) * 14 * dt;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (b.y < -15) bubbles.splice(i, 1);
      }

      // 右侧潜水面罩「鱼式呼吸浮力表」HUD
      const gaugeX = W - 26;
      const gaugeTop = H * 0.22;
      const gaugeH = H * 0.44;
      ctx.save();
      ctx.fillStyle = 'rgba(6, 26, 44, 0.56)';
      ctx.beginPath(); ctx.roundRect(gaugeX - 10, gaugeTop, 20, gaugeH, 10); ctx.fill();
      // 绿色鱼式心流呼吸区（34%~78%）
      const zenTop = gaugeTop + (1 - 0.78) * gaugeH;
      const zenH = (0.78 - 0.34) * gaugeH;
      ctx.fillStyle = inZen ? 'rgba(72, 238, 155, 0.55)' : 'rgba(72, 238, 155, 0.26)';
      ctx.fillRect(gaugeX - 7, zenTop, 14, zenH);
      // 当前肺部含气量指示球
      const airY = gaugeTop + (1 - lungAir / 100) * gaugeH;
      ctx.fillStyle = inZen ? '#5CF29F' : '#FFE066';
      ctx.beginPath(); ctx.arc(gaugeX, airY, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E6FFFF';
      ctx.font = 'bold 10px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(inhaling ? '吸气' : '吐泡', gaugeX, gaugeTop - 8);
      ctx.restore();

      popups.forEach((p) => {
        p.life -= dt;
        p.y -= 26 * dt;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life * 1.4);
          ctx.font = 'bold 14px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }
      });

      if (elapsed >= duration) {
        finishDive();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 18. 🇵🇭 🌿 嘉华山瀑布：热带藤条荡秋千跳水 ====================
  function runPhilippinesVineJumpGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">🌿 嘉华山 · 藤条瀑布跳水</div>
          <div id="mg-score-pill" class="mg-pill-glass">🌊 第 1/3 跳 · 得分 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">准备跃入</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">抓住藤条荡向前方发光高点，瞄准最佳入水弧线立刻点「撒手跃入」！</div>
          <button id="btn-vine-release" class="mg-action-btn fire">🌊 荡到高点，撒手跃入果冻潭！</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const timerEl = overlay.querySelector('#mg-timer');
    const releaseBtn = overlay.querySelector('#btn-vine-release');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let round = 1;
    let totalJumpScore = 0;
    let phase = 'swing'; // swing | fly | splash
    let elapsed = 0;
    let swingT = 0;
    let angle = -0.7;
    let jumper = { x: 0, y: 0, vx: 0, vy: 0, rot: 0 };
    let splashTimer = 0;
    let splashX = 0;
    let splashText = '';
    const drops = [];
    let stopped = false;

    function launchJump() {
      if (stopped || phase !== 'swing') return;
      const W = cs.w;
      const H = cs.h;
      const pivotX = W * 0.42;
      const pivotY = H * 0.08;
      const vineLen = H * 0.40;
      const jx = pivotX + Math.sin(angle) * vineLen;
      const jy = pivotY + Math.cos(angle) * vineLen;
      const omega = Math.cos(swingT * 2.55) * 2.55 * 0.82;
      const vx = Math.cos(angle) * vineLen * omega;
      const vy = -Math.sin(angle) * vineLen * omega;

      jumper = { x: jx, y: jy, vx: Math.max(85, vx * 0.72), vy: Math.min(-120, vy * 0.85 - 90), rot: 0 };
      phase = 'fly';
      if (sfx) sfx.awd(true);
      timerEl.textContent = '空中翻腾！';
    }

    releaseBtn.addEventListener('click', launchJump);
    canvas.addEventListener('pointerdown', launchJump);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', launchJump);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishVine() {
      if (stopped) return;
      cleanup();
      const score = Math.max(160, totalJumpScore);
      const grade = score >= 360 ? 'S' : score >= 260 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 32,
        energy: -4,
        summary: `嘉华山藤条跳水 3 连跳达成！总分 ${score}，在蒂芙尼蓝天然深潭激起最清凉震撼的夏日水花！`,
        photo: {
          id: 'ph_kawasan_vinejump',
          title: grade === 'S' ? 'SSR · 嘉华山藤条凌空一跃' : '嘉华山蒂芙尼蓝瀑布跳水',
          location: 'Kawasan Falls · Cebu',
          image: 'assets/scene_ph_vinejump.svg',
          caption: '抓紧热带长藤条荡向半空，纵身跃入清澈见底的蒂芙尼蓝深潭！',
        },
      });
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;

      const W = cs.w;
      const H = cs.h;
      const pivotX = W * 0.42;
      const pivotY = H * 0.08;
      const vineLen = H * 0.40;
      const waterY = H * 0.72;

      // 背景：雨林峡谷 + 嘉华山白瀑 + 蒂芙尼蓝深潭
      const sky = ctx.createLinearGradient(0, 0, 0, waterY);
      sky.addColorStop(0, '#369AD4');
      sky.addColorStop(1, '#CCF2F7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, waterY);

      ctx.fillStyle = '#2A634A';
      ctx.fillRect(0, H * 0.14, W * 0.24, waterY - H * 0.14);
      ctx.fillRect(W * 0.78, H * 0.12, W * 0.22, waterY - H * 0.12);
      ctx.fillStyle = '#435C52';
      ctx.fillRect(W * 0.24, H * 0.22, W * 0.54, waterY - H * 0.22);

      // 瀑布水流动画
      ctx.fillStyle = 'rgba(232, 252, 255, 0.94)';
      ctx.beginPath(); ctx.roundRect(W * 0.42, H * 0.20, W * 0.18, waterY - H * 0.19, 10); ctx.fill();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        const wy = H * 0.22 + ((elapsed * 140 + i * 48) % (waterY - H * 0.26));
        ctx.beginPath(); ctx.moveTo(W * (0.46 + i * 0.05), wy); ctx.lineTo(W * (0.46 + i * 0.05), wy + 26); ctx.stroke();
      }

      // 蒂芙尼蓝果冻潭水
      const pool = ctx.createLinearGradient(0, waterY, 0, H);
      pool.addColorStop(0, '#44DFD1');
      pool.addColorStop(1, '#148D9E');
      ctx.fillStyle = pool;
      ctx.fillRect(0, waterY, W, H - waterY);

      // 最佳入水目标光环（在深潭右前方）
      const targetX = W * 0.72;
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 240, 130, 0.85)';
      ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.ellipse(targetX, waterY + 22, 46, 12, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      if (phase === 'swing') {
        swingT += dt;
        angle = Math.sin(swingT * 2.55) * 0.82;
        const jx = pivotX + Math.sin(angle) * vineLen;
        const jy = pivotY + Math.cos(angle) * vineLen;
        const sweet = angle > 0.35 && angle < 0.78;
        timerEl.textContent = sweet ? '✨ 最佳起跳点!' : '蓄力荡摆中…';

        // 热带长藤条
        ctx.strokeStyle = '#6E4B2A'; ctx.lineWidth = 6; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(jx, jy); ctx.stroke();
        ctx.strokeStyle = '#4B8B4A'; ctx.lineWidth = 2.5; ctx.setLineDash([8, 10]);
        ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(jx, jy); ctx.stroke();
        ctx.setLineDash([]);

        if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
          window.GAME_DATA.drawCharacterCanvas(ctx, charId, jx, jy + 18, 0.96, { mode: 'full', cheer: true, wave: Math.sin(elapsed * 6) * 4 });
        }
      } else if (phase === 'fly') {
        // 空荡的藤条自然回摆
        swingT += dt;
        const idleA = Math.sin(swingT * 2.2) * 0.35;
        ctx.strokeStyle = '#6E4B2A'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.moveTo(pivotX, pivotY); ctx.lineTo(pivotX + Math.sin(idleA) * vineLen, pivotY + Math.cos(idleA) * vineLen); ctx.stroke();

        jumper.vy += 520 * dt;
        jumper.x += jumper.vx * dt;
        jumper.y += jumper.vy * dt;
        jumper.rot += dt * 7.5;

        ctx.save();
        ctx.translate(jumper.x, jumper.y);
        ctx.rotate(jumper.rot);
        if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
          window.GAME_DATA.drawCharacterCanvas(ctx, charId, 0, 0, 0.94, { mode: 'full', cheer: true, wave: 3 });
        }
        ctx.restore();

        if (jumper.y >= waterY + 12) {
          phase = 'splash';
          splashTimer = 1.15;
          splashX = Math.max(40, Math.min(W - 40, jumper.x));
          const dist = Math.abs(splashX - targetX);
          const pts = dist < 44 ? 145 : dist < 95 ? 110 : 80;
          totalJumpScore += pts;
          splashText = pts >= 140 ? `🌟 完美压水花 +${pts}!` : pts >= 105 ? `💦 帅气入水 +${pts}!` : `🌊 快乐扑通 +${pts}!`;
          scoreEl.textContent = `🌊 第 ${round}/3 跳 · 得分 ${totalJumpScore}`;
          if (sfx) sfx.pack();
          drops.length = 0;
          for (let i = 0; i < 18; i++) {
            drops.push({
              x: splashX,
              y: waterY + 8,
              vx: (Math.random() - 0.5) * 190,
              vy: -110 - Math.random() * 140,
              r: 3 + Math.random() * 5,
            });
          }
        }
      } else {
        splashTimer -= dt;
        const prog = 1 - Math.max(0, splashTimer / 1.15);
        ctx.strokeStyle = `rgba(255, 255, 255, ${1 - prog})`;
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.ellipse(splashX, waterY + 18, 22 + prog * 78, 8 + prog * 18, 0, 0, Math.PI * 2); ctx.stroke();

        ctx.fillStyle = '#E8FFFF';
        drops.forEach((d) => {
          d.vy += 420 * dt;
          d.x += d.vx * dt;
          d.y += d.vy * dt;
          ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
        });

        ctx.font = 'bold 18px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#FFF9C4';
        ctx.fillText(splashText, splashX, waterY - 38 - prog * 24);

        if (splashTimer <= 0) {
          if (round >= 3) {
            finishVine();
            return;
          }
          round++;
          phase = 'swing';
          swingT = 0;
          scoreEl.textContent = `🌊 第 ${round}/3 跳 · 得分 ${totalJumpScore}`;
        }
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ==================== 19. 🇵🇭 ⭐ 阿罗娜白沙滩：踏浪游玩 & 退潮捡海星 ====================
  function runPhilippinesBeachStarfishGame(overlay, { character, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">⭐ 阿罗娜 · 玻璃海白沙滩</div>
          <div id="mg-score-pill" class="mg-pill-glass">⭐ 海星 0 · 🐚 贝壳 0</div>
          <div id="mg-timer" class="mg-pill-glass mg-pill-timer">15.0s</div>
        </div>
        <div class="mg-full-controls">
          <div class="mg-sub-tip">点击海滩上的彩色海星、珍珠贝壳与沙滩球！拍完海星照温柔放回大海～</div>
          <button id="btn-beach-ball" class="mg-action-btn snap">🏖️ 抛起彩色沙滩球撒欢 (+15)</button>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const timerEl = overlay.querySelector('#mg-timer');
    const scoreEl = overlay.querySelector('#mg-score-pill');
    const ballBtn = overlay.querySelector('#btn-beach-ball');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let elapsed = 0;
    const duration = 15.0;
    let starCount = 0;
    let shellCount = 0;
    let ballKicks = 0;
    let playerX = 0.5;
    let playerTargetX = 0.5;
    let ball = { x: 0.72, y: 0.62, vy: 0, bounce: 0 };
    let spawnTimer = 0.25;
    let stopped = false;

    const treasures = [];
    const popups = [];
    const starCols = ['#F06449', '#3A86FF', '#F79D3E', '#FF6B9D'];

    function spawnTreasure() {
      const isStar = Math.random() < 0.68;
      treasures.push({
        kind: isStar ? 'star' : 'shell',
        x: 0.14 + Math.random() * 0.72,
        y: 0.56 + Math.random() * 0.26,
        rot: Math.random() * Math.PI,
        col: starCols[Math.floor(Math.random() * starCols.length)],
        life: 5.5,
      });
    }
    for (let i = 0; i < 4; i++) spawnTreasure();

    function kickBall() {
      ball.vy = -220;
      ballKicks++;
      if (sfx) sfx.pack();
      popups.push({ x: ball.x * cs.w, y: ball.y * cs.h - 24, text: '🏖️ 沙滩球飞起 +15', color: '#E05A47', life: 0.85 });
    }
    ballBtn.addEventListener('click', kickBall);

    const onTap = (e) => {
      const rect = canvas.getBoundingClientRect();
      const tx = e.clientX - rect.left;
      const ty = e.clientY - rect.top;
      playerTargetX = Math.max(0.12, Math.min(0.88, tx / rect.width));

      for (let i = treasures.length - 1; i >= 0; i--) {
        const t = treasures[i];
        if (Math.hypot(tx - t.x * cs.w, ty - t.y * cs.h) < 42) {
          treasures.splice(i, 1);
          if (t.kind === 'star') {
            starCount++;
            if (sfx) sfx.shutter();
            popups.push({ x: tx, y: ty - 18, text: '⭐ 捡到彩色海星 · 合影放回大海!', color: '#D94832', life: 1.0 });
          } else {
            shellCount++;
            if (sfx) sfx.pack();
            popups.push({ x: tx, y: ty - 18, text: '🐚 珍珠贝壳 +1', color: '#1E6F9F', life: 0.9 });
          }
          scoreEl.textContent = `⭐ 海星 ${starCount} · 🐚 贝壳 ${shellCount}`;
          return;
        }
      }
      if (Math.hypot(tx - ball.x * cs.w, ty - ball.y * cs.h) < 42) {
        kickBall();
      }
    };
    canvas.addEventListener('pointerdown', onTap);

    function cleanup() {
      stopped = true;
      canvas.removeEventListener('pointerdown', onTap);
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function finishBeach() {
      if (stopped) return;
      cleanup();
      const score = 150 + starCount * 36 + shellCount * 24 + ballKicks * 15;
      const grade = score >= 360 ? 'S' : score >= 260 ? 'A' : 'B';
      onFinish({
        grade,
        score,
        mood: 30,
        energy: 4,
        summary: `阿罗娜白沙滩撒欢大满足！共邂逅 ${starCount} 只彩色海星（合影后已全部温柔放回大海）、拾到 ${shellCount} 枚珍珠贝壳！`,
        photo: {
          id: 'ph_alona_starfish',
          title: '阿罗娜白沙滩·玻璃海捡海星',
          location: 'Alona Beach · Bohol',
          image: 'assets/scene_ph_starfish.svg',
          caption: '面粉白沙滩与果冻海浪之间，邂逅红蓝彩色海星的盛夏治愈时光。',
        },
      });
    }

    function drawStarShape(x, y, r, rot, col) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.fillStyle = col;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.44;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    let lastTs = performance.now();
    function loop(ts) {
      if (stopped) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      elapsed += dt;
      timerEl.textContent = `${Math.max(0, duration - elapsed).toFixed(1)}s`;

      const W = cs.w;
      const H = cs.h;
      playerX += (playerTargetX - playerX) * Math.min(1, dt * 8);

      spawnTimer -= dt;
      if (spawnTimer <= 0 && treasures.length < 7) {
        spawnTimer = 0.85;
        spawnTreasure();
      }

      // 蓝天 + 果冻玻璃海 + 进退海浪 + 纯白沙滩
      const sky = ctx.createLinearGradient(0, 0, 0, H * 0.34);
      sky.addColorStop(0, '#2B9CD8'); sky.addColorStop(1, '#CCF3FC');
      ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H * 0.34);

      const sea = ctx.createLinearGradient(0, H * 0.32, 0, H * 0.56);
      sea.addColorStop(0, '#1CC2D6'); sea.addColorStop(1, '#7CECE8');
      ctx.fillStyle = sea; ctx.fillRect(0, H * 0.32, W, H * 0.28);

      const sand = ctx.createLinearGradient(0, H * 0.50, 0, H);
      sand.addColorStop(0, '#FFF9EB'); sand.addColorStop(1, '#F1DDB5');
      ctx.fillStyle = sand; ctx.fillRect(0, H * 0.50, W, H * 0.50);

      // 动态潮汐白色浪花
      const waveY = H * 0.52 + Math.sin(elapsed * 2.1) * 18;
      ctx.fillStyle = 'rgba(130, 238, 236, 0.58)';
      ctx.beginPath();
      ctx.moveTo(0, H * 0.48); ctx.lineTo(W, H * 0.48);
      ctx.lineTo(W, waveY); ctx.quadraticCurveTo(W * 0.5, waveY + 14, 0, waveY);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, waveY); ctx.quadraticCurveTo(W * 0.5, waveY + 14, W, waveY); ctx.stroke();

      // 绘制彩色海星 & 珍珠贝壳
      for (let i = treasures.length - 1; i >= 0; i--) {
        const t = treasures[i];
        t.life -= dt;
        if (t.life <= 0) { treasures.splice(i, 1); continue; }
        const tx = t.x * W;
        const ty = t.y * H;
        if (t.kind === 'star') {
          drawStarShape(tx, ty, 19, t.rot + Math.sin(elapsed * 2 + i) * 0.08, t.col);
        } else {
          ctx.save();
          ctx.translate(tx, ty);
          ctx.fillStyle = '#FFE8EE'; ctx.strokeStyle = '#D48C9E'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.arc(0, 2, 13, Math.PI, 0); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#FFFDF8'; ctx.beginPath(); ctx.arc(0, 0, 3.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();
        }
      }

      // 弹跳彩色沙滩球
      if (ball.vy !== 0 || ball.bounce > 0) {
        ball.vy += 460 * dt;
        ball.bounce = Math.max(0, ball.bounce - ball.vy * dt);
        if (ball.bounce <= 0) { ball.bounce = 0; ball.vy = 0; }
      }
      const bx = ball.x * W;
      const by = ball.y * H - ball.bounce;
      ctx.save();
      ctx.translate(bx, by);
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#D95B43'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#E86A33'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 16, Math.PI, Math.PI * 1.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#2FA4DC'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 16, Math.PI * 1.5, Math.PI * 2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFE066'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 16, 0, Math.PI * 0.5); ctx.closePath(); ctx.fill();
      ctx.restore();

      // 主角在白沙滩上赤脚撒欢
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, charId, playerX * W, H * 0.52, 0.98, {
          mode: 'full',
          cheer: starCount > 0,
          wave: Math.sin(elapsed * 5) * 4,
        });
      }

      popups.forEach((p) => {
        p.life -= dt;
        p.y -= 28 * dt;
        if (p.life > 0) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, p.life * 1.4);
          ctx.font = 'bold 13.5px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          ctx.restore();
        }
      });

      if (elapsed >= duration) {
        finishBeach();
        return;
      }
      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  // ============================================================
  // 20. 菲律宾白沙滩泳装大片旅拍（阿罗娜玻璃海 / 长滩岛落日白沙滩）
  // 玩法：实时自由切换 4 款泳装（人类男角色裸上身+单穿裤衩秀健壮肌肉线条）+ 3 种海滩姿势，
  // 抓准阳光海浪黄金光线按下快门，直接将实拍海滩泳装大片存入旅行手帐！
  // ============================================================
  function runPhilippinesBeachPhotoGame(overlay, { character, locationName, timeMode, sfx, onFinish }) {
    const charId = (character && character.id) || 'capybara';
    const isHumanMale = charId === 'coder' || charId === 'athlete';
    const isSunset = timeMode === 'sunset';
    const locTitle = locationName || (isSunset ? '长滩岛白沙滩' : '阿罗娜白沙滩');
    const outfits = (window.GAME_DATA && window.GAME_DATA.getSwimwearCatalog)
      ? window.GAME_DATA.getSwimwearCatalog(charId)
      : [{ id: 'tropical', label: '🩳 热带花裤衩', short: '热带花裤衩' }];

    let selectedOutfit = outfits[0].id;
    let selectedPose = isHumanMale ? 'flex' : 'peace';

    const poseDefs = isHumanMale
      ? [
          { id: 'flex', label: '💪 健美侧展' },
          { id: 'peace', label: '✌️ 阳光随拍' },
          { id: 'surf', label: '🏄 靠冲浪板' },
        ]
      : [
          { id: 'peace', label: '✌️ 阳光随拍' },
          { id: 'flex', label: '✨ 活力伸展' },
          { id: 'surf', label: '🏄 靠冲浪板' },
        ];

    overlay.innerHTML = `
      <div class="mg-stage-full">
        <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
        <div class="mg-full-topbar">
          <div class="mg-pill-glass">📸 ${locTitle} · 泳装旅拍</div>
          <div class="mg-pill-glass" id="mg-ph-photo-pill">第 1 / 2 张 · 选好泳装按快门</div>
        </div>
        <div class="mg-full-controls mg-photo-studio-bottom">
          <div class="mg-photo-dock">
            <div class="mg-outfit-bar" id="mg-outfit-bar">
              ${outfits.map((o, idx) => `<button type="button" class="mg-outfit-chip${idx === 0 ? ' active' : ''}" data-outfit="${o.id}">${o.label}</button>`).join('')}
            </div>
            <div class="mg-dock-divider"></div>
            <div class="mg-pose-bar" id="mg-pose-bar">
              ${poseDefs.map((p) => `<button type="button" class="mg-pose-chip${p.id === selectedPose ? ' active' : ''}" data-pose="${p.id}">${p.label}</button>`).join('')}
            </div>
            <div class="mg-photo-actions">
              <button type="button" id="btn-ph-photo-snap" class="mg-photo-shutter-btn">📸 按下快门</button>
              <button type="button" id="btn-ph-photo-done" class="mg-photo-done-btn" style="display:none;">✅ 收入手帐</button>
            </div>
          </div>
        </div>
      </div>
    `;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');

    const canvas = overlay.querySelector('#mg-full-canvas');
    const pillEl = overlay.querySelector('#mg-ph-photo-pill');
    const outfitBar = overlay.querySelector('#mg-outfit-bar');
    const poseBar = overlay.querySelector('#mg-pose-bar');
    const snapBtn = overlay.querySelector('#btn-ph-photo-snap');
    const doneBtn = overlay.querySelector('#btn-ph-photo-done');

    const { state: cs, resize } = setupFullCanvas(canvas);
    const ctx = cs.ctx;
    window.addEventListener('resize', resize);

    let stopped = false;
    let elapsed = 0;
    let shotsTaken = 0;
    let bestScore = 0;
    let bestDataUrl = null;
    let bestOutfitName = outfits[0].short;
    let flashAlpha = 0;
    let popups = [];
    let sparkles = [];
    let snapToasts = [];
    let wasSweet = false;

    const spawnSparkles = (cx, cy, count = 16) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.3;
        const spd = 45 + Math.random() * 95;
        sparkles.push({
          x: cx,
          y: cy,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          r: 2.5 + Math.random() * 3,
          color: i % 2 === 0 ? '#FFE066' : '#FFFFFF',
          life: 0.55 + Math.random() * 0.25,
        });
      }
    };

    outfitBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.mg-outfit-chip');
      if (!btn || stopped) return;
      selectedOutfit = btn.dataset.outfit;
      outfitBar.querySelectorAll('.mg-outfit-chip').forEach((b) => b.classList.toggle('active', b === btn));
      if (sfx) sfx.pack();
      spawnSparkles(cs.w * 0.5, cs.h * 0.50, 18);
      const found = outfits.find((o) => o.id === selectedOutfit);
      popups.push({
        x: cs.w * 0.5,
        y: cs.h * 0.34,
        text: `✨ 已换上 ${found ? found.short : '泳装'}！`,
        color: '#FFE066',
        life: 0.9,
      });
    });

    poseBar.addEventListener('click', (e) => {
      const btn = e.target.closest('.mg-pose-chip');
      if (!btn || stopped) return;
      selectedPose = btn.dataset.pose;
      poseBar.querySelectorAll('.mg-pose-chip').forEach((b) => b.classList.toggle('active', b === btn));
      if (sfx) sfx.click();
      spawnSparkles(cs.w * 0.5, cs.h * 0.48, 10);
    });

    // 渲染纯净海滩大片画面（hideHUD=true 时用于无遮挡导出高清相册拍立得）
    function renderBeachScene(W, H, hideHUD = false) {
      const horizonY = H * 0.42;
      const shoreY = H * 0.62;

      // 1) 热带天空
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      if (isSunset) {
        sky.addColorStop(0, '#2C3E6B');
        sky.addColorStop(0.45, '#D96B52');
        sky.addColorStop(0.82, '#F7A963');
        sky.addColorStop(1, '#FFE29E');
      } else {
        sky.addColorStop(0, '#1B8ED1');
        sky.addColorStop(0.55, '#59C7E8');
        sky.addColorStop(1, '#D5F7FC');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, W, horizonY + 4);

      // 太阳与柔和光芒
      const sunX = isSunset ? W * 0.50 : W * 0.78;
      const sunY = isSunset ? horizonY - 26 : horizonY * 0.38;
      const sunGlow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, isSunset ? 130 : 95);
      sunGlow.addColorStop(0, isSunset ? 'rgba(255,244,196,0.95)' : 'rgba(255,253,230,0.92)');
      sunGlow.addColorStop(0.45, isSunset ? 'rgba(255,176,94,0.42)' : 'rgba(255,245,190,0.32)');
      sunGlow.addColorStop(1, 'rgba(255,220,160,0)');
      ctx.fillStyle = sunGlow;
      ctx.beginPath(); ctx.arc(sunX, sunY, isSunset ? 130 : 95, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isSunset ? '#FFF3C4' : '#FFFDF2';
      ctx.beginPath(); ctx.arc(sunX, sunY, isSunset ? 28 : 22, 0, Math.PI * 2); ctx.fill();

      // 热带蓬松白云
      ctx.fillStyle = isSunset ? 'rgba(255, 224, 194, 0.42)' : 'rgba(255, 255, 255, 0.78)';
      for (let i = 0; i < 3; i++) {
        const cx = ((i * W * 0.42 + elapsed * (8 + i * 3)) % (W + 140)) - 70;
        const cy = horizonY * (0.26 + i * 0.16);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 42, 13, 0, 0, Math.PI * 2);
        ctx.ellipse(cx + 22, cy - 5, 28, 11, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // 远景石灰岩热带小岛与风帆剪影
      ctx.fillStyle = isSunset ? '#684457' : '#3C93A6';
      ctx.beginPath();
      ctx.moveTo(W * 0.04, horizonY);
      ctx.quadraticCurveTo(W * 0.14, horizonY - 26, W * 0.25, horizonY);
      ctx.closePath();
      ctx.fill();

      // 远处落日风帆 Paraw 剪影
      const sailX = W * 0.22 + Math.sin(elapsed * 0.45) * 18;
      ctx.fillStyle = isSunset ? '#3B2336' : '#FFFDF8';
      ctx.beginPath();
      ctx.moveTo(sailX, horizonY + 8);
      ctx.lineTo(sailX + 6, horizonY - 22);
      ctx.lineTo(sailX + 20, horizonY + 5);
      ctx.closePath();
      ctx.fill();

      // 2) 菲律宾玻璃海 / 橘子海
      const sea = ctx.createLinearGradient(0, horizonY, 0, shoreY);
      if (isSunset) {
        sea.addColorStop(0, '#C96859');
        sea.addColorStop(0.5, '#3A8CA3');
        sea.addColorStop(1, '#6ED3D6');
      } else {
        sea.addColorStop(0, '#0B7FB0');
        sea.addColorStop(0.52, '#1CB8C9');
        sea.addColorStop(1, '#7CECE8');
      }
      ctx.fillStyle = sea;
      ctx.fillRect(0, horizonY, W, shoreY - horizonY + 12);

      // 海面波光粼粼
      ctx.fillStyle = isSunset ? 'rgba(255, 224, 150, 0.55)' : 'rgba(255, 255, 255, 0.52)';
      for (let i = 0; i < 16; i++) {
        const sx = ((i * 69 + Math.sin(elapsed * 1.4 + i) * 18) % W);
        const sy = horizonY + 12 + (i % 5) * ((shoreY - horizonY - 20) / 5);
        ctx.fillRect(sx, sy, 18 + (i % 3) * 10, 2);
      }

      // 3) 细腻面粉白沙滩 + 动态温柔浪花
      const wavePush = Math.sin(elapsed * 2.1) * 10;
      const sand = ctx.createLinearGradient(0, shoreY, 0, H);
      sand.addColorStop(0, isSunset ? '#F8DFC2' : '#FFF9EB');
      sand.addColorStop(0.55, isSunset ? '#ECC7A1' : '#F6E8CC');
      sand.addColorStop(1, isSunset ? '#D4A882' : '#E8D3AE');
      ctx.fillStyle = sand;
      ctx.beginPath();
      ctx.moveTo(0, shoreY + wavePush);
      ctx.quadraticCurveTo(W * 0.25, shoreY - 12 + wavePush, W * 0.5, shoreY + 4 + wavePush);
      ctx.quadraticCurveTo(W * 0.75, shoreY + 16 + wavePush, W, shoreY - 4 + wavePush);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // 白色蕾丝海浪沫
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(0, shoreY + wavePush);
      ctx.quadraticCurveTo(W * 0.25, shoreY - 12 + wavePush, W * 0.5, shoreY + 4 + wavePush);
      ctx.quadraticCurveTo(W * 0.75, shoreY + 16 + wavePush, W, shoreY - 4 + wavePush);
      ctx.stroke();

      // 沙滩上的小海星和贝壳点缀
      ctx.fillStyle = '#FF6F61';
      ctx.beginPath(); ctx.arc(W * 0.18, shoreY + 52, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3AAED8';
      ctx.beginPath(); ctx.arc(W * 0.83, shoreY + 44, 5, 0, Math.PI * 2); ctx.fill();

      // 4) 两侧优雅弯曲的热带椰树与茂密垂叶（自然弧线 + 分层光影）
      const sway = Math.sin(elapsed * 1.4) * 7;
      const drawPalm = (baseX, dir) => {
        ctx.save();
        const topX = baseX + dir * Math.min(92, W * 0.14) + sway;
        const topY = H * 0.17;
        // 渐细微弯椰树干
        ctx.fillStyle = isSunset ? '#4C3026' : '#7B5434';
        ctx.beginPath();
        ctx.moveTo(baseX - 11, H * 0.84);
        ctx.quadraticCurveTo(baseX + dir * 20, H * 0.48, topX - 4, topY);
        ctx.lineTo(topX + 4, topY);
        ctx.quadraticCurveTo(baseX + dir * 32, H * 0.48, baseX + 11, H * 0.84);
        ctx.closePath();
        ctx.fill();
        // 茂密层次感热带椰叶
        const leafColors = isSunset ? ['#1D4032', '#2E6149'] : ['#1E6B43', '#2E935A'];
        [-1.25, -0.75, -0.25, 0.25, 0.78, 1.3].forEach((a, idx) => {
          ctx.save();
          ctx.translate(topX, topY);
          ctx.rotate(a + (dir > 0 ? 0.15 : Math.PI - 0.15));
          ctx.fillStyle = leafColors[idx % 2];
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.bezierCurveTo(28, -22, 64, -14, 92, 12);
          ctx.bezierCurveTo(60, 0, 30, 2, 0, 0);
          ctx.fill();
          ctx.restore();
        });
        ctx.restore();
      };
      drawPalm(-8, 1);
      drawPalm(W + 8, -1);

      // 5) 前景大尺寸主角泳装立绘（健壮肌肉/泳装细节清晰可见！）
      const charScale = Math.min(2.15, Math.max(1.55, H / 410));
      const charX = W * 0.5;
      const charY = hideHUD ? H * 0.54 : H * 0.43;
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterSwimwearCanvas) {
        window.GAME_DATA.drawCharacterSwimwearCanvas(ctx, charId, charX, charY, charScale, {
          outfitId: selectedOutfit,
          pose: selectedPose,
          wave: Math.sin(elapsed * 4) * 3,
          isSunset,
        });
      }

      // 黄金海风暖光滤镜叠加
      if (isSunset) {
        const warmOverlay = ctx.createLinearGradient(0, 0, 0, H);
        warmOverlay.addColorStop(0, 'rgba(255, 165, 82, 0.08)');
        warmOverlay.addColorStop(1, 'rgba(255, 122, 69, 0.12)');
        ctx.fillStyle = warmOverlay;
        ctx.fillRect(0, 0, W, H);
      }
    }

    const finishPhotoSession = () => {
      if (stopped) return;
      cleanup();
      const outfitObj = outfits.find((o) => o.id === selectedOutfit) || outfits[0];
      const finalScore = Math.max(200, bestScore || 240);
      const grade = finalScore >= 280 ? 'S' : finalScore >= 230 ? 'A' : 'B';
      const photoCaption = isHumanMale
        ? `单穿${bestOutfitName || outfitObj.short}踏浪${locTitle}，阳光肌肉线条在玻璃海前帅到封神！`
        : `换上${bestOutfitName || outfitObj.short}在${locTitle}拍下热带海滩大片，度假氛围直接拉满！`;
      onFinish({
        grade,
        score: finalScore,
        energy: 8,
        mood: 30,
        summary: `${locTitle}泳装旅拍完成！穿着「${bestOutfitName || outfitObj.short}」定格了绝美海滩大片，已永久收入旅行手帐！`,
        photo: {
          id: `ph_beach_swim_${isSunset ? 'boracay' : 'alona'}_${Date.now()}`,
          title: `${locTitle} · ${bestOutfitName || outfitObj.short}大片`,
          location: isSunset ? 'Boracay White Beach' : 'Alona Beach · Bohol',
          image: bestDataUrl || (isSunset ? 'assets/scene_ph_boracay.svg' : 'assets/scene_ph_starfish.svg'),
          caption: photoCaption,
        },
      });
    };

    const doSnap = (e) => {
      if (e) e.preventDefault();
      if (stopped) return;
      if (sfx) sfx.shutter();
      flashAlpha = 0.92;
      shotsTaken++;

      // 黄金光线合焦度
      const lightWave = (Math.sin(elapsed * 2.4) + 1) * 0.5;
      const inSweet = lightWave > 0.68;
      const shotScore = inSweet ? 300 : lightWave > 0.4 ? 250 : 210;
      const outfitObj = outfits.find((o) => o.id === selectedOutfit) || outfits[0];

      // 渲染一帧无取景框的纯净大片并截取 DataURL 存入相册/手帐
      renderBeachScene(cs.w, cs.h, true);
      try {
        // 裁切中间高质感 4:3 画幅拍立得
        const snapCanvas = document.createElement('canvas');
        snapCanvas.width = 640;
        snapCanvas.height = 480;
        const sctx = snapCanvas.getContext('2d');
        const srcRatio = cs.w / cs.h;
        const dstRatio = 4 / 3;
        let sx = 0, sy = 0, sw = canvas.width, sh = canvas.height;
        if (srcRatio < dstRatio) {
          sh = canvas.width / dstRatio;
          sy = Math.max(0, (canvas.height - sh) * 0.44);
        } else {
          sw = canvas.height * dstRatio;
          sx = (canvas.width - sw) * 0.5;
        }
        sctx.drawImage(canvas, sx, sy, sw, sh, 0, 0, 640, 480);
        const dataUrl = snapCanvas.toDataURL('image/jpeg', 0.88);
        if (shotScore >= bestScore || !bestDataUrl) {
          bestScore = shotScore;
          bestDataUrl = dataUrl;
          bestOutfitName = outfitObj.short;
        }
      } catch (_) {}

      spawnSparkles(cs.w * 0.5, cs.h * 0.45, 22);
      popups.push({
        x: cs.w * 0.5,
        y: cs.h * 0.28,
        text: inSweet ? `✨ PERFECT! ${outfitObj.short} 封神大片！` : `📸 GOOD! 清爽海滩抓拍！`,
        color: inSweet ? '#FFE066' : '#FFFDF8',
        life: 1.1,
      });
      snapToasts.push({
        icon: '🏖️',
        label: `${outfitObj.short}`,
        bg: isSunset ? '#C95A3A' : '#138294',
        life: 1.35,
        maxLife: 1.35,
      });

      doneBtn.style.display = 'inline-flex';
      snapBtn.textContent = '📸 再拍一张';
      if (shotsTaken >= 2) {
        pillEl.textContent = `已完成 2 / 2 张 · 正在冲印大片…`;
        setTimeout(finishPhotoSession, 750);
      } else {
        pillEl.textContent = `已拍 1 / 2 张 · 可换泳装再拍或直接收入手帐`;
      }
    };

    snapBtn.addEventListener('click', doSnap);
    doneBtn.addEventListener('click', finishPhotoSession);

    let lastTs = performance.now();
    function cleanup() {
      stopped = true;
      window.removeEventListener('resize', resize);
      overlay.classList.remove('open');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.innerHTML = '';
    }

    function loop(now) {
      if (stopped) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      const W = cs.w, H = cs.h;
      renderBeachScene(W, H, false);

      // 闪光粒子
      for (let i = sparkles.length - 1; i >= 0; i--) {
        const sp = sparkles[i];
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 120 * dt;
        sp.life -= dt;
        if (sp.life <= 0) { sparkles.splice(i, 1); continue; }
        ctx.save();
        ctx.globalAlpha = Math.max(0, sp.life * 1.4);
        ctx.fillStyle = sp.color;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }

      // 专业取景框 + 黄金光线提示
      const lightWave = (Math.sin(elapsed * 2.4) + 1) * 0.5;
      const inSweet = lightWave > 0.68;
      if (inSweet && !wasSweet && sfx) sfx.tone(1320, 0.035, 'sine', 0.04);
      wasSweet = inSweet;
      snapBtn.classList.toggle('ready-glow', inSweet);

      const fw = Math.min(280, W * 0.76);
      const fh = Math.min(230, H * 0.40);
      drawProViewfinder(ctx, {
        x: W / 2,
        y: H * 0.41,
        w: fw,
        h: fh,
        locked: inSweet,
        statusText: inSweet ? '● 黄金海风光线完美！按快门！' : '☀ 换好泳装与姿势，等光线合焦按快门',
        film: isSunset ? 'KODAK PORTRA 400' : 'FUJI VELVIA 50',
        meta: isSunset ? 'f/1.8  1/1000s  ISO 400' : 'f/2.2  1/2000s  ISO 100',
        progress: lightWave,
        elapsed,
        dimOutside: false,
        canvasW: W,
        canvasH: H,
      });

      drawPolaroidSnapToast(ctx, snapToasts, dt, W);

      // 飘字反馈
      for (let i = popups.length - 1; i >= 0; i--) {
        const p = popups[i];
        p.y -= 32 * dt;
        p.life -= dt;
        if (p.life <= 0) { popups.splice(i, 1); continue; }
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.font = 'bold 17px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.shadowColor = 'rgba(0,0,0,0.45)';
        ctx.shadowBlur = 6;
        ctx.fillText(p.text, p.x, p.y);
        ctx.restore();
      }

      // 快门白闪
      if (flashAlpha > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flashAlpha})`;
        ctx.fillRect(0, 0, W, H);
        flashAlpha = Math.max(0, flashAlpha - dt * 2.8);
      }

      requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
    return cleanup;
  }

  function wrapWithExit(fn) {
    return (overlay, opts) => {
      const cleanup = fn(overlay, opts);
      attachExitButton(overlay, () => {
        if (cleanup) cleanup();
        if (opts && opts.sfx) opts.sfx.click();
      });
      return cleanup;
    };
  }

  return {
    runBalloonGame: wrapWithExit(runBalloonGame),
    runParaglideGame: wrapWithExit(runParaglideGame),
    runPamukkalePhotoGame: wrapWithExit(runPamukkalePhotoGame),
    runD400DriveGame: wrapWithExit(runD400DriveGame),
    runKamakuraTramGame: wrapWithExit(runKamakuraTramGame),
    runFujiReflectionGame: wrapWithExit(runFujiReflectionGame),
    runNaraDeerGame: wrapWithExit(runNaraDeerGame),
    runErhaiDriveGame: wrapWithExit(runErhaiDriveGame),
    runPrayerWheelGame: wrapWithExit(runPrayerWheelGame),
    runMeiliSunriseGame: wrapWithExit(runMeiliSunriseGame),
    runIcelandBlackSandPhotoGame: wrapWithExit(runIcelandBlackSandPhotoGame),
    runIcelandIcebergGame: wrapWithExit(runIcelandIcebergGame),
    runIcelandAuroraGame: wrapWithExit(runIcelandAuroraGame),
    runHokkaidoSkiGame: wrapWithExit(runHokkaidoSkiGame),
    runHakodateNightPhotoGame: wrapWithExit(runHakodateNightPhotoGame),
    runHokkaidoPenguinWalkGame: wrapWithExit(runHokkaidoPenguinWalkGame),
    runPhilippinesDivingGame: wrapWithExit(runPhilippinesDivingGame),
    runPhilippinesVineJumpGame: wrapWithExit(runPhilippinesVineJumpGame),
    runPhilippinesBeachStarfishGame: wrapWithExit(runPhilippinesBeachStarfishGame),
    runPhilippinesBeachPhotoGame: wrapWithExit(runPhilippinesBeachPhotoGame),
  };
})();
