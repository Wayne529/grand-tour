// ============================================================
// 拍立得互动攻略手账海报生成器（支持土耳其 6 日真实路线图 + 每日行程单 + 明信片）
// ============================================================

window.PosterGenerator = {
  render(canvas, state) {
    const ctx = canvas.getContext('2d');
    const W = 720;
    const H = 1080;
    canvas.width = W;
    canvas.height = H;

    const dest = state.destination;
    const plan = state.plan;
    const ch = state.character || (window.GAME_DATA && window.GAME_DATA.CHARACTERS[0]) || { id: 'capybara', name: '卡皮巴拉', icon: '🍊' };
    const isLuxury = state.car.id === 'shootingbrake';

    // 1. 奶油色手账底纸
    ctx.fillStyle = '#FFF9EE';
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = isLuxury ? '#D4AF37' : '#D9CCB8';
    ctx.lineWidth = isLuxury ? 10 : 6;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // 2. 顶部攻略手账标题
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 31px "PingFang SC", "Hiragino Sans GB", sans-serif';
    ctx.fillText(`${dest.flag} ${dest.country} · ${plan.durationLabel}漫游手账`, 48, 82);

    ctx.fillStyle = '#7D7468';
    ctx.font = '18px "PingFang SC", sans-serif';
    ctx.fillText(`${ch.icon} 主角：${ch.name} · ${state.car.name} · ${state.km} km / 约 ${plan.totalHoursLabel}`, 48, 114);

    // 邮戳印章
    ctx.save();
    ctx.translate(612, 86);
    ctx.rotate(-0.14);
    ctx.strokeStyle = '#E05A47';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, 35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#E05A47';
    ctx.font = 'bold 15px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.victory ? '攻略通关' : '半途露营', 0, -4);
    ctx.font = '12px sans-serif';
    ctx.fillText(`${dest.country}认证`, 0, 15);
    ctx.restore();

    // 路线节点可视化条
    const stops = plan.routeStops || [];
    const barY = 152;
    ctx.strokeStyle = '#D5C7B2';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(64, barY);
    ctx.lineTo(W - 64, barY);
    ctx.stroke();

    stops.forEach((st, idx) => {
      const sx = stops.length === 1 ? W / 2 : 64 + (idx / (stops.length - 1)) * (W - 128);
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(sx, barY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath();
      ctx.arc(sx, barY, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4A423A';
      ctx.font = `bold ${stops.length > 6 ? 12 : 14}px "PingFang SC", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(st.slice(0, 6), sx, barY + 26);
    });
    ctx.textAlign = 'left';

    // 3. 旅人称号与评分卡片（左侧嵌入所选主角头像徽章）
    ctx.fillStyle = '#F4EBDC';
    this.roundRect(ctx, 48, 200, W - 96, 108, 18);
    ctx.fill();

    // 圆形主角头像底盘
    ctx.fillStyle = ch.bg || '#FFF9EE';
    ctx.beginPath();
    ctx.arc(106, 254, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#D9CBB3';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
      window.GAME_DATA.drawCharacterCanvas(ctx, ch.id, 106, 258, 1.55, { mode: 'head' });
    }

    ctx.fillStyle = '#8C8175';
    ctx.font = '16px "PingFang SC", sans-serif';
    ctx.fillText(`${ch.name} · 本趟攻略旅人称号`, 156, 234);

    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 28px "PingFang SC", sans-serif';
    ctx.fillText(this.fitText(ctx, state.title, 340), 156, 279);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#E05A47';
    ctx.font = 'bold 40px "PingFang SC", sans-serif';
    ctx.fillText(`${state.score}`, W - 74, 268);
    ctx.fillStyle = '#8C8175';
    ctx.font = '15px "PingFang SC", sans-serif';
    ctx.fillText('攻略体验分', W - 74, 292);
    ctx.textAlign = 'left';

    // 4. 你的真实行程单（动态支持 3~8 天）
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 22px "PingFang SC", sans-serif';
    ctx.fillText(`📅 你的专属 ${plan.durationLabel}自驾行程单`, 48, 352);

    ctx.fillStyle = '#FFFFFF';
    this.roundRect(ctx, 48, 370, W - 96, 260, 16);
    ctx.fill();
    ctx.strokeStyle = '#E8DEC8';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const logs = state.scheduleLogs.slice(0, 8);
    const gapY = logs.length > 6 ? 30 : 38;
    const baseY = logs.length > 6 ? 398 : 406;
    const fontSz = logs.length > 6 ? 15.5 : 17.5;
    logs.forEach((log, idx) => {
      const ly = baseY + idx * gapY;
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(76, ly - 5, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3C352E';
      ctx.font = `${fontSz}px "PingFang SC", sans-serif`;
      ctx.fillText(this.fitText(ctx, log, W - 160), 94, ly);
    });

    // 5. 沿途拍立得明信片（最多展示 3 张高光：热气球 / 滑翔伞 / D400 等）
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 22px "PingFang SC", sans-serif';
    ctx.fillText(`📸 沿途拍立得打卡（已收录 ${state.photos.length} 张）`, 48, 666);

    const cardW = 194;
    const cardH = 196;
    const gap = 21;
    const photosToShow = state.photos.slice(0, 3);

    if (photosToShow.length === 0) {
      ctx.fillStyle = '#F5EFE4';
      this.roundRect(ctx, 48, 686, W - 96, 150, 14);
      ctx.fill();
      ctx.fillStyle = '#9C9286';
      ctx.font = '19px "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('下次带上 📸 相机，解锁热气球、死海滑翔伞与 D400 大片！', W / 2, 766);
      ctx.textAlign = 'left';
    } else {
      photosToShow.forEach((phItem, idx) => {
        const x = 48 + idx * (cardW + gap);
        const y = 684;
        const drawCard = (imgObj = null) => {
          ctx.save();
          ctx.shadowColor = 'rgba(0,0,0,0.08)';
          ctx.shadowBlur = 10;
          ctx.fillStyle = '#FFFFFF';
          this.roundRect(ctx, x, y, cardW, cardH, 12);
          ctx.fill();
          ctx.restore();

          ctx.save();
          this.roundRect(ctx, x + 12, y + 12, cardW - 24, 114, 8);
          ctx.clip();
          if (imgObj) {
            const scale = Math.max((cardW - 24) / imgObj.width, 114 / imgObj.height);
            const dw = imgObj.width * scale;
            const dh = imgObj.height * scale;
            ctx.drawImage(imgObj, x + 12 + (cardW - 24 - dw) / 2, y + 12 + (114 - dh) / 2, dw, dh);
          } else {
            const g = ctx.createLinearGradient(x + 12, y + 12, x + cardW - 12, y + 124);
            g.addColorStop(0, phItem.palette[0]);
            g.addColorStop(1, phItem.palette[1]);
            ctx.fillStyle = g;
            ctx.fillRect(x + 12, y + 12, cardW - 24, 114);
            ctx.font = '46px sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText(phItem.icon, x + cardW / 2, y + 84);
          }
          ctx.restore();

          ctx.fillStyle = '#3C352E';
          ctx.font = 'bold 16px "PingFang SC", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(this.fitText(ctx, phItem.title, cardW - 22), x + cardW / 2, y + 154);

          ctx.fillStyle = '#8C8175';
          ctx.font = '13px "PingFang SC", sans-serif';
          ctx.fillText(this.fitText(ctx, phItem.caption, cardW - 20), x + cardW / 2, y + 178);
          ctx.textAlign = 'left';
        };

        drawCard(null);
        if (phItem.image) {
          const im = new Image();
          im.onload = () => drawCard(im);
          im.src = phItem.image;
        }
      });
    }

    // 6. 动态目的地实用攻略备忘
    ctx.fillStyle = '#EAF4EE';
    this.roundRect(ctx, 48, 904, W - 96, 110, 14);
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 17px "PingFang SC", sans-serif';
    ctx.fillText(`💡 ${dest.country}旅行攻略备忘`, 68, 936);
    ctx.fillStyle = '#4A5D54';
    ctx.font = '15px "PingFang SC", sans-serif';
    const posterTips = (dest.mapData && dest.mapData.practicalTips) || [];
    if (posterTips[0]) ctx.fillText(this.fitText(ctx, `• ${posterTips[0]}`, W - 136), 68, 964);
    if (posterTips[1]) ctx.fillText(this.fitText(ctx, `• ${posterTips[1]}`, W - 136), 68, 990);

    // 底部落款
    ctx.fillStyle = '#A69B8D';
    ctx.font = '15px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`漫游 · Grand Tour · ${dest.bestSeason} 最佳季节 · 现已开放：土耳其 / 日本`, W / 2, 1044);
    ctx.textAlign = 'left';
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
