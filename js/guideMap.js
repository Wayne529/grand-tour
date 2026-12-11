// ============================================================
// 可保存到手机的高清手绘旅行攻略地图生成器（750×1334 手机竖屏图）
// 支持动态适配任意「几天几夜」与自定义勾选景点
// ============================================================

window.GuideMapGenerator = {
  renderDataUrl(state) {
    const canvas = document.createElement('canvas');
    const W = 750;
    const H = 1334;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const dest = state.destination;
    const plan = state.plan;
    const map = dest.mapData;
    const car = state.car;
    const ch = state.character || (window.GAME_DATA && window.GAME_DATA.CHARACTERS[0]) || { id: 'capybara', name: '卡皮巴拉', icon: '🍊', bg: '#F7E7CE' };

    // 1. 复古奶油手账底色
    ctx.fillStyle = '#FFF9EC';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#D9CBB3';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // 2. 顶部动态标题 + 总里程与总车程耗时总览
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 33px "PingFang SC", "Hiragino Sans GB", sans-serif';
    ctx.fillText(`${dest.flag} ${dest.country} ${plan.durationLabel}自驾攻略地图`, 46, 76);

    ctx.fillStyle = '#7C7367';
    ctx.font = '18px "PingFang SC", sans-serif';
    ctx.fillText(`${ch.icon} 主角：${ch.name} · ${plan.presetName} · 预算 ${plan.budgetLabel}`, 46, 108);

    // 右上角所选主角头像邮戳
    ctx.fillStyle = ch.bg || '#F7E7CE';
    ctx.beginPath();
    ctx.arc(672, 74, 30, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#C9B38C';
    ctx.lineWidth = 2.2;
    ctx.stroke();
    if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
      window.GAME_DATA.drawCharacterCanvas(ctx, ch.id, 672, 78, 1.35, { mode: 'head' });
    }

    // 路程总距离 & 总耗时醒目胶囊 + 座驾胶囊
    ctx.fillStyle = '#FFF0E6';
    this.roundRect(ctx, 46, 124, 344, 34, 17);
    ctx.fill();
    ctx.strokeStyle = '#F2C1A0';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.fillStyle = '#C94B38';
    ctx.font = 'bold 16px "PingFang SC", sans-serif';
    ctx.fillText(`🛣️ 总路程 ${plan.totalKm} km · 车程约 ${plan.totalHoursLabel}`, 62, 147);

    ctx.fillStyle = '#EAF4EE';
    this.roundRect(ctx, 402, 124, 302, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 15.5px "PingFang SC", sans-serif';
    ctx.fillText(this.fitText(ctx, `🚐 ${car.name}（${car.badge}）`, 278), 416, 147);

    // 3. 真实地理手绘地图框
    const mx = 42, my = 176, mw = W - 84, mh = 492;
    ctx.save();
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.clip();

    const seaGrad = ctx.createLinearGradient(mx, my, mx, my + mh);
    seaGrad.addColorStop(0, '#BCE0EC');
    seaGrad.addColorStop(0.55, '#9BD3E0');
    seaGrad.addColorStop(1, '#4EBEC2');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(mx, my, mw, mh);

    // 经纬线
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.34)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(mx + (mw / 6) * i, my); ctx.lineTo(mx + (mw / 6) * i, my + mh); ctx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      ctx.beginPath(); ctx.moveTo(mx, my + (mh / 5) * j); ctx.lineTo(mx + mw, my + (mh / 5) * j); ctx.stroke();
    }

    // 半岛轮廓
    ctx.save();
    ctx.shadowColor = 'rgba(35, 65, 78, 0.16)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = '#F6E8CC';
    ctx.strokeStyle = '#C9B38C';
    ctx.lineWidth = 3;
    ctx.beginPath();
    map.landPolygon.forEach(([nx, ny], idx) => {
      const px = mx + nx * mw;
      const py = my + ny * mh;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 高原地貌与图兹湖
    ctx.fillStyle = 'rgba(218, 165, 120, 0.25)';
    [[0.66, 0.44, 38], [0.58, 0.56, 30], [0.42, 0.46, 36]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(mx + cx * mw, my + cy * mh, r, 0, Math.PI * 2); ctx.fill();
    });
    if (map.saltLake) {
      ctx.fillStyle = '#FADBD8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(mx + map.saltLake.x * mw, my + map.saltLake.y * mh, map.saltLake.rx * mw, map.saltLake.ry * mh, -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // 日本专属：手绘富士山雪顶标志
    if (map.fujiPeak) {
      const fx = mx + map.fujiPeak.x * mw;
      const fy = my + map.fujiPeak.y * mh;
      ctx.save();
      ctx.fillStyle = '#536D91';
      ctx.beginPath(); ctx.moveTo(fx - 26, fy + 16); ctx.lineTo(fx - 5, fy - 14); ctx.lineTo(fx + 5, fy - 14); ctx.lineTo(fx + 26, fy + 16); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(fx - 5, fy - 14); ctx.lineTo(fx + 5, fy - 14); ctx.lineTo(fx + 12, fy - 2); ctx.lineTo(fx, fy - 6); ctx.lineTo(fx - 12, fy - 2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // 海域名
    ctx.fillStyle = 'rgba(31, 86, 108, 0.56)';
    ctx.font = 'italic bold 15px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    map.seaLabels.forEach((sl) => ctx.fillText(sl.text, mx + sl.x * mw, my + sl.y * mh));
    ctx.textAlign = 'left';

    this.drawCompass(ctx, mx + mw - 44, my + 46);

    // 动态合并同城超近坐标 Pin（如格雷梅+热气球，或 D400卡什+凯科瓦）避免重叠
    const pins = this.dedupeClosePins(plan.activePins || []);

    // 连线与里程气泡
    for (let i = 0; i < pins.length - 1; i++) {
      const a = pins[i];
      const b = pins[i + 1];
      const ax = mx + a.x * mw, ay = my + a.y * mh;
      const bx = mx + b.x * mw, by = my + b.y * mh;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2 + (a.id === 'day4_paragliding' ? 14 : -14);

      const isScenic =
        ['day4_paragliding', 'day5_d400_kas', 'day5b_kekova', 'jp_kamakura', 'jp_kyoto', 'jp_nara'].includes(a.id);
      ctx.save();
      ctx.strokeStyle = isScenic ? '#E05A47' : '#2F5D50';
      ctx.lineWidth = isScenic ? 5 : 3.8;
      if (!isScenic) ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(midX, midY, bx, by);
      ctx.stroke();
      ctx.restore();

      const distPx = Math.hypot(bx - ax, by - ay);
      if (a.nextKm && distPx > 44) {
        let lx = (ax + 2 * midX + bx) / 4;
        let ly = (ay + 2 * midY + by) / 4;
        if (a.id === 'day4_paragliding') { lx += 14; ly -= 22; }
        ctx.font = 'bold 10.5px sans-serif';
        const pillW = Math.max(76, Math.ceil(ctx.measureText(a.nextKm).width) + 16);
        ctx.fillStyle = 'rgba(255, 253, 248, 0.95)';
        this.roundRect(ctx, lx - pillW / 2, ly - 10, pillW, 20, 10);
        ctx.fill();
        ctx.strokeStyle = isScenic ? 'rgba(224, 90, 71, 0.35)' : 'rgba(47, 93, 80, 0.28)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.fillStyle = isScenic ? '#E05A47' : '#2F5D50';
        ctx.textAlign = 'center';
        ctx.fillText(a.nextKm, lx, ly + 3.5);
        ctx.textAlign = 'left';
      }
    }

    // 绘制站点 Pin 与标签
    pins.forEach((pin, idx) => {
      const px = mx + pin.x * mw;
      const py = my + pin.y * mh;

      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(px, py, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 2.8; ctx.stroke();

      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), px, py + 4);

      const boxW = 162, boxH = 42;
      let bx = px - boxW / 2, by = py - boxH - 16;
      if (pin.labelPos === 'right') { bx = px + 17; by = py - 21; }
      else if (pin.labelPos === 'left') { bx = px - boxW - 17; by = py - 21; }
      else if (pin.labelPos === 'bottom') { bx = px - boxW / 2 + 10; by = py + 17; }
      else if (pin.labelPos === 'top') { bx = px - boxW / 2 - 12; by = py - boxH - 16; }

      bx = Math.max(mx + 12, Math.min(mx + mw - boxW - 14, bx));
      by = Math.max(my + 12, Math.min(my + mh - boxH - 12, by));

      ctx.save();
      ctx.shadowColor = 'rgba(45,42,38,0.14)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
      this.roundRect(ctx, bx, by, boxW, boxH, 10);
      ctx.fill();
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2F5D50';
      ctx.font = 'bold 12.5px "PingFang SC", sans-serif';
      ctx.fillText(this.fitText(ctx, `${pin.day} · ${pin.name}`, boxW - 16), bx + 8, by + 17);
      ctx.fillStyle = '#7C7367';
      ctx.font = '10.5px "PingFang SC", sans-serif';
      ctx.fillText(this.fitText(ctx, pin.tag, boxW - 16), bx + 8, by + 33);
    });

    // 左下角图例
    const legendTxt = map.legendText || '--- 高原自驾段   ━━ D400 最美沿海段';
    ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
    this.roundRect(ctx, mx + 14, my + mh - 40, 254, 26, 13);
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 11.5px "PingFang SC", sans-serif';
    ctx.fillText(legendTxt, mx + 24, my + mh - 23);

    ctx.restore();
    ctx.strokeStyle = '#C9B38C';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.stroke();

    // 4. 动态每日行程单（自适应 3天 ~ 8天 全部清晰展示！）
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 22px "PingFang SC", sans-serif';
    const hasPlayerLogs = state.scheduleLogs && state.scheduleLogs.length > 0;
    ctx.fillText(
      hasPlayerLogs ? `📅 你的 ${plan.durationLabel}专属实玩行程单` : `📅 定制 ${plan.durationLabel}自驾行程规划`,
      46,
      714
    );

    const cardH = 290;
    ctx.fillStyle = '#FFFFFF';
    this.roundRect(ctx, 42, 730, W - 84, cardH, 18);
    ctx.fill();
    ctx.strokeStyle = '#E6DAC6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const defaultLogs = plan.itinerary.map((st) => `${st.title}（${st.shortName}）`);
    const displayLogs = hasPlayerLogs ? state.scheduleLogs : defaultLogs;
    const count = displayLogs.length;
    const rowGap = count > 6 ? 32 : 40;
    const startY = count > 6 ? 762 : 770;
    const fontSize = count > 6 ? 15.5 : 17;

    displayLogs.forEach((line, i) => {
      const ly = startY + i * rowGap;
      const stopMeta = plan.itinerary[i];
      const legBadge = stopMeta ? stopMeta.legLabel : '';
      ctx.fillStyle = '#E05A47';
      ctx.beginPath(); ctx.arc(68, ly - 5, 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3C352E';
      ctx.font = `${fontSize}px "PingFang SC", sans-serif`;
      const maxTextW = legBadge ? W - 266 : W - 150;
      ctx.fillText(this.fitText(ctx, line, maxTextW), 84, ly);

      // 右侧显示当天段路程距离与车程耗时
      if (legBadge) {
        const badgeW = 114;
        const bx = W - 62 - badgeW;
        ctx.fillStyle = i === 0 ? '#F4EBDC' : '#EAF4EE';
        this.roundRect(ctx, bx, ly - 16, badgeW, 22, 11);
        ctx.fill();
        ctx.fillStyle = i === 0 ? '#8C7A64' : '#2F5D50';
        ctx.font = 'bold 12px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(legBadge, bx + badgeW / 2, ly - 1);
        ctx.textAlign = 'left';
      }
    });

    // 5. 实用自驾避坑小抄
    ctx.fillStyle = '#EAF4EE';
    this.roundRect(ctx, 42, 1038, W - 84, 218, 18);
    ctx.fill();
    ctx.strokeStyle = '#C3DFCF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(`💡 ${dest.country}实用攻略避坑贴士`, 66, 1072);

    ctx.fillStyle = '#3B5248';
    ctx.font = '15.5px "PingFang SC", sans-serif';
    map.practicalTips.forEach((tip, i) => {
      this.drawWrappedText(ctx, tip, 66, 1106 + i * 36, W - 132, 21);
    });

    // 底部落款
    ctx.fillStyle = '#9C9286';
    ctx.font = '15px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('漫游 · Grand Tour · 手机长按即可保存定制攻略地图', W / 2, 1296);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  },

  // 若玩家同时勾选了同一片区的两个连续站（如格雷梅+热气球，或卡什+凯科瓦），在地图上优雅合并成一个标注避免重影
  dedupeClosePins(rawPins) {
    const out = [];
    for (const p of rawPins) {
      const prev = out[out.length - 1];
      if (prev && Math.hypot(prev.x - p.x, prev.y - p.y) < 0.065) {
        const startDay = prev.day.replace('Day ', '');
        const endDay = p.day.replace('Day ', '');
        prev.day = `Day ${startDay}-${endDay}`;
        prev.name = `${prev.name.split('/')[0]}·${p.name.slice(0, 4)}`;
        prev.tag = p.tag;
        prev.nextKm = p.nextKm;
        prev.id = p.id;
      } else {
        out.push({ ...p });
      }
    }
    return out;
  },

  drawCompass(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.88)';
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#2F5D50'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#E05A47';
    ctx.beginPath(); ctx.moveTo(0, -13); ctx.lineTo(4.5, 0); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.beginPath(); ctx.moveTo(0, 13); ctx.lineTo(4.5, 0); ctx.lineTo(-4.5, 0); ctx.closePath(); ctx.fill();
    ctx.font = 'bold 9.5px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#E05A47';
    ctx.fillText('N', 0, -15);
    ctx.restore();
  },

  fitText(ctx, text, maxW) {
    if (ctx.measureText(text).width <= maxW) return text;
    let out = text;
    while (out.length > 0 && ctx.measureText(out + '…').width > maxW) out = out.slice(0, -1);
    return out + '…';
  },

  drawWrappedText(ctx, text, x, y, maxW, lineH) {
    const noStartPunct = /^[，。；、！？,.!?）)】]/;
    let line = '';
    let curY = y;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        if (noStartPunct.test(ch)) { ctx.fillText(test, x, curY); line = ''; }
        else { ctx.fillText(line, x, curY); line = ch; }
        curY += lineH;
      } else line = test;
    }
    if (line) ctx.fillText(line, x, curY);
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
