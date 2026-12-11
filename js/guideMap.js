// ============================================================
// 可保存到手机的高清手绘旅行攻略地图生成器（750×1334 手机竖屏图）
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
    const map = dest.mapData;
    const car = state.car;

    // 1. 复古奶油航海手账底色
    ctx.fillStyle = '#FFF9EC';
    ctx.fillRect(0, 0, W, H);

    // 外边框
    ctx.strokeStyle = '#D9CBB3';
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, W - 40, H - 40);

    // 2. 顶部攻略标题区
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 34px "PingFang SC", "Hiragino Sans GB", sans-serif';
    ctx.fillText(`${dest.flag} ${dest.country} ${dest.days}日自驾攻略地图`, 46, 78);

    ctx.fillStyle = '#7C7367';
    ctx.font = '19px "PingFang SC", sans-serif';
    ctx.fillText(`${map.regionTitle} · 全程约 ${dest.totalKm}km · ${dest.bestSeason}`, 46, 110);

    // 车型小标签
    ctx.fillStyle = '#EAF4EE';
    this.roundRect(ctx, 46, 126, 290, 34, 17);
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 16px "PingFang SC", sans-serif';
    ctx.fillText(`🚐 推荐座驾：${car.name}（${car.badge}）`, 62, 149);

    // 3. 真实地理手绘地图框
    const mx = 42, my = 178, mw = W - 84, mh = 510;
    ctx.save();
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.clip();

    // 地中海与爱琴海渐变底色
    const seaGrad = ctx.createLinearGradient(mx, my, mx, my + mh);
    seaGrad.addColorStop(0, '#BCE0EC');
    seaGrad.addColorStop(0.55, '#9BD3E0');
    seaGrad.addColorStop(1, '#4EBEC2');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(mx, my, mw, mh);

    // 轻经纬线网格
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.34)';
    ctx.lineWidth = 1;
    for (let i = 1; i < 6; i++) {
      ctx.beginPath();
      ctx.moveTo(mx + (mw / 6) * i, my);
      ctx.lineTo(mx + (mw / 6) * i, my + mh);
      ctx.stroke();
    }
    for (let j = 1; j < 5; j++) {
      ctx.beginPath();
      ctx.moveTo(mx, my + (mh / 5) * j);
      ctx.lineTo(mx + mw, my + (mh / 5) * j);
      ctx.stroke();
    }

    // 绘制土耳其安纳托利亚半岛真实简化轮廓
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

    // 高原地貌纹理点缀（柔和红岩山丘）
    ctx.fillStyle = 'rgba(218, 165, 120, 0.28)';
    [
      [0.66, 0.44, 38], [0.58, 0.56, 30], [0.42, 0.46, 36], [0.75, 0.38, 42],
    ].forEach(([cx, cy, r]) => {
      ctx.beginPath();
      ctx.arc(mx + cx * mw, my + cy * mh, r, 0, Math.PI * 2);
      ctx.fill();
    });

    // 绘制粉色图兹湖
    if (map.saltLake) {
      ctx.fillStyle = '#FADBD8';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(
        mx + map.saltLake.x * mw,
        my + map.saltLake.y * mh,
        map.saltLake.rx * mw,
        map.saltLake.ry * mh,
        -0.25,
        0,
        Math.PI * 2
      );
      ctx.fill();
      ctx.stroke();
    }

    // 海域名标注
    ctx.fillStyle = 'rgba(31, 86, 108, 0.58)';
    ctx.font = 'italic bold 16px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    map.seaLabels.forEach((sl) => {
      ctx.fillText(sl.text, mx + sl.x * mw, my + sl.y * mh);
    });
    ctx.textAlign = 'left';

    // 右上角复古指北针
    this.drawCompass(ctx, mx + mw - 46, my + 48);

    // 绘制真实自驾路径连线（① → ② → ③ → ④ → ⑤ → ⑥）
    const pins = map.pins;
    for (let i = 0; i < pins.length - 1; i++) {
      const a = pins[i];
      const b = pins[i + 1];
      const ax = mx + a.x * mw, ay = my + a.y * mh;
      const bx = mx + b.x * mw, by = my + b.y * mh;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2 + (i === 3 ? 16 : -14);

      // D400 沿海段用特别高亮的珊瑚红实线，其余用虚线公路
      const isD400 = a.id === 'fethiye' || a.id === 'kas';
      ctx.save();
      ctx.strokeStyle = isD400 ? '#E05A47' : '#2F5D50';
      ctx.lineWidth = isD400 ? 5 : 4;
      if (!isD400) ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(midX, midY, bx, by);
      ctx.stroke();
      ctx.restore();

      // 路程公里数气泡（避开短段遮挡站点 Pin）
      if (a.nextKm) {
        let lx = (ax + 2 * midX + bx) / 4;
        let ly = (ay + 2 * midY + by) / 4;
        if (a.id === 'fethiye') { lx += 12; ly -= 22; }
        if (a.id === 'kas') { lx += 22; ly += 14; }
        ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
        this.roundRect(ctx, lx - 26, ly - 10, 52, 19, 9);
        ctx.fill();
        ctx.fillStyle = isD400 ? '#E05A47' : '#2F5D50';
        ctx.font = 'bold 11px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(a.nextKm, lx, ly + 3.5);
        ctx.textAlign = 'left';
      }
    }

    // 绘制站点 Pin 与手账标签气泡
    pins.forEach((pin) => {
      const px = mx + pin.x * mw;
      const py = my + pin.y * mh;

      // 节点圆点
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(px, py, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(pin.idx), px, py + 4.5);

      // 标签卡片定位（避免互相遮挡与贴边）
      const boxW = 160;
      const boxH = 44;
      let bx = px - boxW / 2;
      let by = py - boxH - 16;
      if (pin.labelPos === 'right') { bx = px + 18; by = py - 22; }
      else if (pin.labelPos === 'left') { bx = px - boxW - 18; by = py - 22; }
      else if (pin.labelPos === 'bottom') { bx = px - boxW / 2 + 10; by = py + 18; }
      else if (pin.labelPos === 'top') { bx = px - boxW / 2 - 14; by = py - boxH - 18; }

      bx = Math.max(mx + 14, Math.min(mx + mw - boxW - 18, bx));
      by = Math.max(my + 14, Math.min(my + mh - boxH - 14, by));

      ctx.save();
      ctx.shadowColor = 'rgba(45,42,38,0.14)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
      this.roundRect(ctx, bx, by, boxW, boxH, 10);
      ctx.fill();
      ctx.restore();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#2F5D50';
      ctx.font = 'bold 13px "PingFang SC", sans-serif';
      ctx.fillText(`${pin.day} · ${pin.name}`, bx + 9, by + 18);
      ctx.fillStyle = '#7C7367';
      ctx.font = '11px "PingFang SC", sans-serif';
      ctx.fillText(pin.tag, bx + 9, by + 35);
    });

    // 左下角图例
    ctx.fillStyle = 'rgba(255, 253, 248, 0.9)';
    this.roundRect(ctx, mx + 14, my + mh - 42, 232, 28, 14);
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 12px "PingFang SC", sans-serif';
    ctx.fillText('--- 高原自驾段   ━━ D400 最美沿海段', mx + 26, my + mh - 24);

    ctx.restore(); // 结束地图裁剪

    // 地图外描边
    ctx.strokeStyle = '#C9B38C';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.stroke();

    // 4. 每日真实行程单（如果玩家已玩过则展示玩家专属行程，否则展示推荐标准行程）
    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 23px "PingFang SC", sans-serif';
    const hasPlayerLogs = state.scheduleLogs && state.scheduleLogs.length > 0;
    ctx.fillText(hasPlayerLogs ? '📅 你的 6 日专属自驾行程单' : '📅 推荐 6 日经典自驾行程表', 46, 736);

    ctx.fillStyle = '#FFFFFF';
    this.roundRect(ctx, 42, 752, W - 84, 246, 18);
    ctx.fill();
    ctx.strokeStyle = '#E6DAC6';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const defaultLogs = [
      'Day 1 格雷梅入住洞穴酒店，傍晚四驱逛玫瑰谷日落',
      'Day 2 凌晨 05:15 卡帕多奇亚热气球日出飞行',
      'Day 3 途经图兹湖天空之镜 → 16:30 错峰游棉花堡',
      'Day 4 费特希耶巴巴达格 1969m 死海果冻蓝滑翔伞',
      'Day 5 驰骋 D400 沿海公路 → 卡普塔什海滩与卡什撸猫',
      'Day 6 安塔利亚卡莱伊奇老城与罗马古港日落收官',
    ];
    const displayLogs = hasPlayerLogs ? state.scheduleLogs.slice(0, 6) : defaultLogs;
    displayLogs.forEach((line, i) => {
      const ly = 788 + i * 37;
      ctx.fillStyle = '#E05A47';
      ctx.beginPath();
      ctx.arc(70, ly - 6, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3C352E';
      ctx.font = '17px "PingFang SC", sans-serif';
      ctx.fillText(this.fitText(ctx, line, W - 150), 88, ly);
    });

    // 5. 实用自驾避坑小抄
    ctx.fillStyle = '#EAF4EE';
    this.roundRect(ctx, 42, 1020, W - 84, 232, 18);
    ctx.fill();
    ctx.strokeStyle = '#C3DFCF';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#2F5D50';
    ctx.font = 'bold 21px "PingFang SC", sans-serif';
    ctx.fillText('💡 土耳其四驱自驾实用避坑贴士', 66, 1058);

    ctx.fillStyle = '#3B5248';
    ctx.font = '16px "PingFang SC", sans-serif';
    map.practicalTips.forEach((tip, i) => {
      this.drawWrappedText(ctx, tip, 66, 1094 + i * 38, W - 132, 22);
    });

    // 底部印记
    ctx.fillStyle = '#9C9286';
    ctx.font = '15px "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('漫游 · Grand Tour · 手机长按即可保存攻略地图，出发随时查阅', W / 2, 1294);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  },

  drawCompass(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.85)';
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2F5D50';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#E05A47';
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2F5D50';
    ctx.beginPath();
    ctx.moveTo(0, 14); ctx.lineTo(5, 0); ctx.lineTo(-5, 0); ctx.closePath();
    ctx.fill();
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#E05A47';
    ctx.fillText('N', 0, -16);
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

  drawWrappedText(ctx, text, x, y, maxW, lineH) {
    const noStartPunct = /^[，。；、！？,.!?）)】]/;
    let line = '';
    let curY = y;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        if (noStartPunct.test(ch)) {
          ctx.fillText(test, x, curY);
          line = '';
        } else {
          ctx.fillText(line, x, curY);
          line = ch;
        }
        curY += lineH;
      } else {
        line = test;
      }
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
