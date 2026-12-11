// ============================================================
// 杂志级拍立得互动攻略手账海报生成器（1080×1620 高清视网膜画幅）
// 视觉风格：Monocle × Kinfolk 旅行志 · 胶片拍立得 · 纸面肌理与烫金线框
// ============================================================

window.PosterGenerator = {
  render(canvas, state) {
    const ctx = canvas.getContext('2d');
    const W = 1080;
    const H = 1620;
    canvas.width = W;
    canvas.height = H;

    const dest = state.destination;
    const plan = state.plan;
    const ch =
      state.character ||
      (window.GAME_DATA && window.GAME_DATA.CHARACTERS[0]) || {
        id: 'capybara',
        name: '卡皮巴拉',
        icon: '🍊',
        bg: '#F7E7CE',
      };
    const isLuxury = state.car.id === 'shootingbrake';
    const loadedImages = {};

    const drawAll = () => {
      ctx.save();
      // 1. 高级棉纸底色 + 细微纸张肌理
      const paperGrad = ctx.createLinearGradient(0, 0, 0, H);
      paperGrad.addColorStop(0, '#FBF8F1');
      paperGrad.addColorStop(0.55, '#F7F2E6');
      paperGrad.addColorStop(1, '#F2EBDC');
      ctx.fillStyle = paperGrad;
      ctx.fillRect(0, 0, W, H);
      this.drawPaperGrain(ctx, W, H);

      // 双层烫金 / 墨绿画报细线边框 + 四角裁切定位角标
      const outerColor = isLuxury ? '#C49A45' : '#244038';
      const innerColor = isLuxury ? 'rgba(196, 154, 69, 0.55)' : 'rgba(196, 154, 69, 0.65)';
      ctx.strokeStyle = outerColor;
      ctx.lineWidth = 3;
      ctx.strokeRect(26, 26, W - 52, H - 52);
      ctx.strokeStyle = innerColor;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(36, 36, W - 72, H - 72);
      this.drawCornerMarks(ctx, 26, 26, W - 52, H - 52, outerColor);

      // 顶部杂志眉标栏
      const today = new Date();
      const dateStr = `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
      ctx.fillStyle = '#5D6A64';
      ctx.font = '600 17px "Georgia", "Times New Roman", serif';
      ctx.fillText(`GRAND TOUR  ·  TRAVEL JOURNAL`, 62, 74);
      ctx.textAlign = 'right';
      ctx.fillText(`ISSUE ${dateStr}  ·  ${dest.country.toUpperCase()}`, W - 62, 74);
      ctx.textAlign = 'left';

      // 2. 杂志级全宽风景封面头图（Hero Masthead Banner）
      const hx = 56;
      const hy = 94;
      const hw = W - 112;
      const hh = 266;
      ctx.save();
      this.roundRect(ctx, hx, hy, hw, hh, 18);
      ctx.clip();

      const heroImg = loadedImages.__hero;
      if (heroImg) {
        const sc = Math.max(hw / heroImg.width, hh / heroImg.height);
        const dw = heroImg.width * sc;
        const dh = heroImg.height * sc;
        const imgX = hx + (hw - dw) / 2;
        const imgY = hy + (hh - dh) / 2;
        ctx.drawImage(heroImg, imgX, imgY, dw, dh);
        if (window.GAME_DATA && window.GAME_DATA.drawCharacterInPhoto) {
          window.GAME_DATA.drawCharacterInPhoto(ctx, dest.heroImage, ch.id, imgX, imgY, dw, dh);
        }
      } else {
        const hg = ctx.createLinearGradient(hx, hy, hx + hw, hy + hh);
        hg.addColorStop(0, '#203E36');
        hg.addColorStop(0.55, '#3E6B5C');
        hg.addColorStop(1, '#C97B59');
        ctx.fillStyle = hg;
        ctx.fillRect(hx, hy, hw, hh);
      }

      // 电影感暗角渐变遮罩，让白色排版清晰高级
      const scrim = ctx.createLinearGradient(hx, hy, hx, hy + hh);
      scrim.addColorStop(0, 'rgba(14, 24, 22, 0.18)');
      scrim.addColorStop(0.45, 'rgba(14, 24, 22, 0.34)');
      scrim.addColorStop(1, 'rgba(14, 24, 22, 0.84)');
      ctx.fillStyle = scrim;
      ctx.fillRect(hx, hy, hw, hh);

      // 头图内左上胶囊
      ctx.fillStyle = 'rgba(255, 250, 240, 0.2)';
      this.roundRect(ctx, hx + 26, hy + 24, 248, 34, 17);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.45)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.font = 'bold 16px "PingFang SC", sans-serif';
      ctx.fillText(`${dest.flag} ${plan.presetName} · ${plan.durationLabel}`, hx + 42, hy + 47);

      // 头图底部大标题与副标
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 48px "PingFang SC", "Hiragino Sans GB", sans-serif';
      ctx.fillText(`${dest.country}漫游手账`, hx + 28, hy + hh - 64);

      ctx.fillStyle = 'rgba(244, 236, 218, 0.92)';
      ctx.font = '21px "PingFang SC", sans-serif';
      const subSummary = `${state.km} km 全程自驾  ·  车程约 ${plan.totalHoursLabel}  ·  ${state.car.name}（${state.car.paintName || '原厂漆'}）`;
      ctx.fillText(this.fitText(ctx, subSummary, hw - 210), hx + 28, hy + hh - 26);
      ctx.restore();

      // 头图外细金线描边
      ctx.strokeStyle = 'rgba(196, 154, 69, 0.5)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, hx, hy, hw, hh, 18);
      ctx.stroke();

      // 复古倾斜通关邮戳（压在头图右下角，极有手账质感）
      this.drawWaxStamp(ctx, W - 140, hy + hh - 30, state.victory ? '攻略通关' : '野营留念', dest.country);

      // 3. 登机牌式旅人身份卡（深墨绿高级配色 + 烫金分数 + 主角头像）
      const idY = 382;
      const idH = 148;
      ctx.save();
      ctx.shadowColor = 'rgba(20, 34, 29, 0.14)';
      ctx.shadowBlur = 22;
      ctx.shadowOffsetY = 8;
      const cardGrad = ctx.createLinearGradient(56, idY, W - 56, idY + idH);
      cardGrad.addColorStop(0, '#1B352D');
      cardGrad.addColorStop(1, '#294D42');
      ctx.fillStyle = cardGrad;
      this.roundRect(ctx, 56, idY, W - 112, idH, 18);
      ctx.fill();
      ctx.restore();

      // 票券内部虚线分割
      ctx.save();
      ctx.strokeStyle = 'rgba(230, 197, 133, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(W - 278, idY + 18);
      ctx.lineTo(W - 278, idY + idH - 18);
      ctx.stroke();
      ctx.restore();

      // 票券左右半圆缺口（纸面背景色切出真实登机牌质感）
      ctx.fillStyle = '#F7F2E6';
      ctx.beginPath();
      ctx.arc(56, idY + idH / 2, 11, 0, Math.PI * 2);
      ctx.arc(W - 56, idY + idH / 2, 11, 0, Math.PI * 2);
      ctx.fill();

      // 主角徽章圆盘
      const avX = 136;
      const avY = idY + idH / 2;
      ctx.fillStyle = ch.bg || '#F7E7CE';
      ctx.beginPath();
      ctx.arc(avX, avY, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E6C585';
      ctx.lineWidth = 3;
      ctx.stroke();
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, ch.id, avX, avY + 5, 2.0, { mode: 'head' });
      }

      // 主角名称与车漆胶囊
      ctx.fillStyle = '#E6C585';
      ctx.font = '600 17px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(`TRAVELER  ·  ${ch.name}（${ch.tag || ch.nickname || '漫游家'}）`, 204, idY + 46);

      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 34px "PingFang SC", sans-serif';
      ctx.fillText(this.fitText(ctx, state.title, 560), 204, idY + 94);

      // 车漆小圆点 + 座驾铭牌
      ctx.fillStyle = state.car.color || '#3D6B59';
      ctx.beginPath();
      ctx.arc(212, idY + 122, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,253,248,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 236, 218, 0.85)';
      ctx.font = '17px "PingFang SC", sans-serif';
      ctx.fillText(`${state.car.name} · ${state.car.paintName || '经典漆'} · ${state.car.badge}`, 228, idY + 128);

      // 右侧分数区
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E6C585';
      ctx.font = '600 15px "Georgia", serif';
      ctx.fillText('TRIP SCORE', W - 166, idY + 44);
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 56px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(String(state.score), W - 166, idY + 104);
      ctx.fillStyle = 'rgba(230, 197, 133, 0.86)';
      ctx.font = '16px "PingFang SC", sans-serif';
      ctx.fillText(`收录 ${state.photos.length} 张明信片`, W - 166, idY + 130);
      ctx.textAlign = 'left';

      // 4. 路线轨条（横向航点轨迹）
      const stops = plan.routeStops || [];
      const railY = 574;
      ctx.strokeStyle = 'rgba(47, 93, 80, 0.28)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(92, railY);
      ctx.lineTo(W - 92, railY);
      ctx.stroke();

      stops.forEach((st, idx) => {
        const sx = stops.length === 1 ? W / 2 : 92 + (idx / (stops.length - 1)) * (W - 184);
        const isEnd = idx === 0 || idx === stops.length - 1;
        ctx.fillStyle = isEnd ? '#C94B38' : '#244038';
        ctx.beginPath();
        ctx.arc(sx, railY, isEnd ? 8.5 : 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FBF8F1';
        ctx.beginPath();
        ctx.arc(sx, railY, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#333C38';
        ctx.font = `bold ${stops.length > 6 ? 16 : 18}px "PingFang SC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(st.slice(0, 6), sx, railY + 30);
      });
      ctx.textAlign = 'left';

      // 5. SECTION 01 · 定制手账行程单（印刷级分栏网格线）
      this.drawSectionHeader(ctx, 56, 650, W - 112, '01', 'ITINERARY LOG', `专属 ${plan.durationLabel}自驾行程单`);

      const logBoxY = 674;
      const logBoxH = 342;
      ctx.save();
      ctx.shadowColor = 'rgba(40, 34, 26, 0.06)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = '#FFFDF9';
      this.roundRect(ctx, 56, logBoxY, W - 112, logBoxH, 16);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#E4D8C3';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, 56, logBoxY, W - 112, logBoxH, 16);
      ctx.stroke();

      const logs = state.scheduleLogs.slice(0, 8);
      const count = Math.max(1, logs.length);
      const rowH = Math.min(48, (logBoxH - 36) / count);
      const startRowY = logBoxY + 26 + rowH / 2;

      logs.forEach((log, idx) => {
        const cy = startRowY + idx * rowH;
        const stopMeta = plan.itinerary[idx];
        const legBadge = stopMeta ? stopMeta.legLabel : '';

        // 行间极细分割线
        if (idx > 0) {
          ctx.strokeStyle = 'rgba(218, 206, 186, 0.55)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(82, cy - rowH / 2);
          ctx.lineTo(W - 82, cy - rowH / 2);
          ctx.stroke();
        }

        // 左侧 DAY 序号徽章
        ctx.fillStyle = idx === 0 ? '#C94B38' : '#244038';
        this.roundRect(ctx, 80, cy - 13, 52, 26, 7);
        ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 13px "Georgia", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`D${idx + 1}`, 106, cy + 5);
        ctx.textAlign = 'left';

        // 行程文字
        ctx.fillStyle = '#2B2F2D';
        ctx.font = `${count > 6 ? 19 : 21}px "PingFang SC", sans-serif`;
        const cleanLog = log.replace(/^Day\s*\d+\s*/i, '');
        const maxW = legBadge ? W - 365 : W - 210;
        ctx.fillText(this.fitText(ctx, cleanLog, maxW), 148, cy + 7);

        // 右侧里程与车程标签
        if (legBadge) {
          const bw = 136;
          const bx = W - 80 - bw;
          ctx.fillStyle = idx === 0 ? '#F6EFE2' : '#EAF3EE';
          this.roundRect(ctx, bx, cy - 13, bw, 26, 13);
          ctx.fill();
          ctx.fillStyle = idx === 0 ? '#877258' : '#244038';
          ctx.font = 'bold 14.5px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(legBadge, bx + bw / 2, cy + 5);
          ctx.textAlign = 'left';
        }
      });

      // 6. SECTION 02 · 和纸胶带微倾拍立得墙（3 张实景明信片）
      this.drawSectionHeader(
        ctx,
        56,
        1064,
        W - 112,
        '02',
        'POLAROID GALLERY',
        `沿途胶片拍立得（已收录 ${state.photos.length} 张）`
      );

      const photosToShow = state.photos.slice(0, 3);
      const cardW = 294;
      const cardH = 278;
      const cardGap = 32;
      const tilts = [-0.032, 0.018, -0.025];
      const tapeColors = ['rgba(224, 168, 120, 0.72)', 'rgba(130, 178, 158, 0.72)', 'rgba(218, 146, 134, 0.72)'];

      if (photosToShow.length === 0) {
        ctx.fillStyle = '#F4EEE1';
        this.roundRect(ctx, 56, 1094, W - 112, 240, 16);
        ctx.fill();
        ctx.strokeStyle = '#DDD1BC';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#8A7E6E';
        ctx.font = '24px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('下次带好 📸 相机，定格热气球、逆富士与沿途胶片大片', W / 2, 1222);
        ctx.textAlign = 'left';
      } else {
        photosToShow.forEach((phItem, idx) => {
          const x = 66 + idx * (cardW + cardGap);
          const y = 1096;
          const cx = x + cardW / 2;
          const cy = y + cardH / 2;

          ctx.save();
          ctx.translate(cx, cy);
          ctx.rotate(tilts[idx % tilts.length]);

          // 立体投影与纯白相纸
          ctx.save();
          ctx.shadowColor = 'rgba(24, 28, 26, 0.16)';
          ctx.shadowBlur = 20;
          ctx.shadowOffsetY = 9;
          ctx.fillStyle = '#FFFFFF';
          this.roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 8);
          ctx.fill();
          ctx.restore();

          ctx.strokeStyle = '#E6DDD0';
          ctx.lineWidth = 1.2;
          this.roundRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 8);
          ctx.stroke();

          // 相片内容框
          const px = -cardW / 2 + 16;
          const py = -cardH / 2 + 18;
          const pw = cardW - 32;
          const ph = 174;
          ctx.save();
          this.roundRect(ctx, px, py, pw, ph, 4);
          ctx.clip();
          const imgObj = loadedImages[`photo_${idx}`];
          if (imgObj) {
            const sc = Math.max(pw / imgObj.width, ph / imgObj.height);
            const dw = imgObj.width * sc;
            const dh = imgObj.height * sc;
            const imgX = px + (pw - dw) / 2;
            const imgY = py + (ph - dh) / 2;
            ctx.drawImage(imgObj, imgX, imgY, dw, dh);
            if (window.GAME_DATA && window.GAME_DATA.drawCharacterInPhoto) {
              window.GAME_DATA.drawCharacterInPhoto(ctx, phItem.image, ch.id, imgX, imgY, dw, dh);
            }
          } else {
            const pal = phItem.palette || ['#5A8D7A', '#E6C585'];
            const g = ctx.createLinearGradient(px, py, px + pw, py + ph);
            g.addColorStop(0, pal[0]);
            g.addColorStop(1, pal[1]);
            ctx.fillStyle = g;
            ctx.fillRect(px, py, pw, ph);
            ctx.font = '64px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(phItem.icon || '📸', 0, py + 108);
          }
          ctx.restore();

          // 拍立得底部手写感标题
          ctx.textAlign = 'center';
          ctx.fillStyle = '#262C2A';
          ctx.font = 'bold 21px "PingFang SC", sans-serif';
          ctx.fillText(this.fitText(ctx, phItem.title, pw), 0, py + ph + 36);

          ctx.fillStyle = '#857B6E';
          ctx.font = '15.5px "PingFang SC", sans-serif';
          ctx.fillText(this.fitText(ctx, phItem.caption || '', pw), 0, py + ph + 62);
          ctx.textAlign = 'left';

          // 顶部半透明和纸胶带（Washi Tape）
          ctx.save();
          ctx.translate(0, -cardH / 2 - 2);
          ctx.rotate(idx === 1 ? -0.08 : 0.09);
          ctx.fillStyle = tapeColors[idx % tapeColors.length];
          ctx.fillRect(-44, -10, 88, 22);
          ctx.restore();

          ctx.restore();
        });
      }

      // 7. 底部深色烫金 Field Notes 备忘栏 + 期刊落款
      const fnY = 1412;
      const fnH = 128;
      ctx.fillStyle = '#1E3830';
      this.roundRect(ctx, 56, fnY, W - 112, fnH, 14);
      ctx.fill();
      ctx.strokeStyle = 'rgba(230, 197, 133, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#E6C585';
      ctx.font = 'bold 18px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(`FIELD NOTES  ·  ${dest.country}旅行实用备忘`, 84, fnY + 38);

      ctx.fillStyle = 'rgba(255, 251, 242, 0.92)';
      ctx.font = '18.5px "PingFang SC", sans-serif';
      const posterTips = (dest.mapData && dest.mapData.practicalTips) || [];
      if (posterTips[0]) ctx.fillText(this.fitText(ctx, `▸ ${posterTips[0]}`, W - 170), 84, fnY + 74);
      if (posterTips[1]) ctx.fillText(this.fitText(ctx, `▸ ${posterTips[1]}`, W - 170), 84, fnY + 104);

      // 底部刊号落款
      ctx.fillStyle = '#8A7E6E';
      ctx.font = '600 16px "Georgia", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `漫游 · GRAND TOUR ARCHIVE  ·  最佳季节 ${dest.bestSeason}  ·  ${dest.country}自驾典藏版`,
        W / 2,
        1576
      );
      ctx.textAlign = 'left';
      ctx.restore();
    };

    // 先同步绘制一帧，图片加载完成后自动高清刷新
    drawAll();

    if (dest.heroImage) {
      const heroIm = new Image();
      heroIm.onload = () => {
        loadedImages.__hero = heroIm;
        drawAll();
      };
      heroIm.src = dest.heroImage;
    }

    state.photos.slice(0, 3).forEach((phItem, idx) => {
      if (!phItem.image) return;
      const im = new Image();
      im.onload = () => {
        loadedImages[`photo_${idx}`] = im;
        drawAll();
      };
      im.src = phItem.image;
    });
  },

  drawPaperGrain(ctx, W, H) {
    ctx.save();
    ctx.fillStyle = 'rgba(120, 102, 76, 0.032)';
    for (let i = 0; i < 420; i++) {
      const x = (i * 197.3) % W;
      const y = (i * 311.7) % H;
      ctx.fillRect(x, y, 2.2, 2.2);
    }
    ctx.restore();
  },

  drawCornerMarks(ctx, x, y, w, h, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    const len = 18;
    const pts = [
      [x + 16, y + 16, 1, 1],
      [x + w - 16, y + 16, -1, 1],
      [x + 16, y + h - 16, 1, -1],
      [x + w - 16, y + h - 16, -1, -1],
    ];
    pts.forEach(([px, py, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(px + dx * len, py);
      ctx.lineTo(px, py);
      ctx.lineTo(px, py + dy * len);
      ctx.stroke();
    });
    ctx.restore();
  },

  drawSectionHeader(ctx, x, y, w, num, enTitle, cnTitle) {
    ctx.save();
    ctx.fillStyle = '#C94B38';
    ctx.font = 'bold 17px "Georgia", serif';
    ctx.fillText(`${num}`, x, y);
    ctx.fillStyle = '#8C7E6A';
    ctx.font = '600 15px "Georgia", serif';
    ctx.fillText(enTitle, x + 32, y);

    ctx.fillStyle = '#1E3830';
    ctx.font = 'bold 26px "PingFang SC", sans-serif';
    const cnX = x + 46 + ctx.measureText(enTitle).width;
    ctx.fillText(`·  ${cnTitle}`, cnX, y + 1);

    const lineStart = cnX + ctx.measureText(`·  ${cnTitle}`).width + 18;
    if (lineStart < x + w - 20) {
      ctx.strokeStyle = 'rgba(196, 154, 69, 0.55)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(lineStart, y - 7);
      ctx.lineTo(x + w, y - 7);
      ctx.stroke();
    }
    ctx.restore();
  },

  drawWaxStamp(ctx, x, y, topText, subText) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.18);
    ctx.fillStyle = 'rgba(196, 67, 50, 0.92)';
    ctx.shadowColor = 'rgba(0,0,0,0.22)';
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = '#FFF5E1';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 48, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(0, 0, 41, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = '#FFFDF8';
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(topText, 0, -2);
    ctx.font = '600 13px "Georgia", "PingFang SC", sans-serif';
    ctx.fillText(`${subText} · 认证`, 0, 21);
    ctx.restore();
  },

  fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let out = text;
    while (out.length > 0 && ctx.measureText(out + '…').width > maxW) {
      out = out.slice(0, -1);
    }
    return out + '…';
  },

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
};
