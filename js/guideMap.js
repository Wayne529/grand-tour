// ============================================================
// 杂志级高清长图旅行路书地图生成器（宽度 1080px · 高度自适应，零挤压/零截断！）
// 视觉风格：Monocle / 国家地理复古制图 · 海岸等深线 · 八向罗盘 · 完整长图路书
// ============================================================

window.GuideMapGenerator = {
  renderDataUrl(state) {
    const canvas = document.createElement('canvas');
    const W = 1080;
    canvas.width = W;
    canvas.height = 100;
    const ctx = canvas.getContext('2d');

    const dest = state.destination;
    const plan = state.plan;
    const map = dest.mapData;
    const car = state.car;
    const ch =
      state.character ||
      (window.GAME_DATA && window.GAME_DATA.CHARACTERS[0]) || {
        id: 'capybara',
        name: '卡皮巴拉',
        icon: '🍊',
        bg: '#F7E7CE',
      };

    // ---------- 1. 先动态测算所有文本高度，生成超一屏高清长图，零挤压、零截断 ----------
    ctx.font = '21px "PingFang SC", "Hiragino Sans GB", sans-serif';
    const subLines = this.wrapLines(
      ctx,
      `${plan.presetName}  ·  ${plan.recommendedTime || plan.durationLabel}（按地点推算）  ·  参考预算 ${plan.budgetLabel}`,
      740
    );
    const headerBottomY = 148 + subLines.length * 30;
    const pillY = headerBottomY + 14;
    const pillH = 64;

    const mx = 60;
    const my = pillY + pillH + 26;
    const mw = W - 120;
    const mh = 720;

    // 测算每日行程单行高
    const hasPlayerLogs = state.scheduleLogs && state.scheduleLogs.length > 0;
    const defaultLogs = plan.itinerary.map((st) => `${st.title}（${st.shortName}）`);
    const displayLogs = hasPlayerLogs ? state.scheduleLogs : defaultLogs;

    ctx.font = '22px "PingFang SC", "Hiragino Sans GB", sans-serif';
    const maxLogTextW = W - 120 - 24 - 72 - 186 - 24;
    const scheduleRows = displayLogs.map((raw, i) => {
      const clean = raw.replace(/^(Day\s*\d+|第\s*\d+\s*站)\s*[·]?\s*/i, '');
      const lines = this.wrapLines(ctx, clean, maxLogTextW);
      const stopMeta = plan.itinerary[i];
      const legBadge = stopMeta ? stopMeta.legLabel : '';
      const rowH = Math.max(68, lines.length * 32 + 30);
      return { lines, legBadge, rowH, stopNum: i + 1 };
    });

    const sec1Y = my + mh + 56;
    const schY = sec1Y + 26;
    const schH = scheduleRows.reduce((s, r) => s + r.rowH, 0) + 28;

    // 测算实用避坑贴士区高度（全部 4 条完整展示 + 宽裕底部留白）
    ctx.font = '21px "PingFang SC", sans-serif';
    const tipBlocks = (map.practicalTips || []).map((tip) => this.wrapLines(ctx, `▸ ${tip}`, W - 184));
    const tipBodyH = tipBlocks.reduce((s, lines) => s + lines.length * 34 + 18, 0);
    const tipY = schY + schH + 38;
    const tipH = 104 + tipBodyH + 26;
    const footerY = tipY + tipH + 54;
    const H = footerY + 52;

    canvas.width = W;
    canvas.height = H;

    // ---------- 2. 馆藏级棉纸底色 + 细腻纸纹 + 双线框定位角标 ----------
    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    bgGrad.addColorStop(0, '#FBF8F1');
    bgGrad.addColorStop(0.55, '#F6F0E3');
    bgGrad.addColorStop(1, '#F1E9D8');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);
    this.drawPaperGrain(ctx, W, H);

    ctx.strokeStyle = '#203C34';
    ctx.lineWidth = 3;
    ctx.strokeRect(26, 26, W - 52, H - 52);
    ctx.strokeStyle = 'rgba(196, 154, 69, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    this.drawCornerMarks(ctx, 26, 26, W - 52, H - 52, '#203C34');

    // ---------- 3. 顶部制图刊头（多行宽裕排版，不裁字） ----------
    ctx.fillStyle = '#8C7E6A';
    ctx.font = '600 16px "Georgia", "Times New Roman", serif';
    ctx.fillText('GRAND TOUR CARTOGRAPHY  ·  ROADBOOK ATLAS', 62, 74);

    ctx.fillStyle = '#1B352D';
    ctx.font = 'bold 45px "PingFang SC", "Hiragino Sans GB", sans-serif';
    ctx.fillText(`${dest.flag} ${dest.country} · ${plan.stopCount || plan.days}站自由路书`, 60, 128);

    ctx.fillStyle = '#6E6559';
    ctx.font = '21px "PingFang SC", sans-serif';
    subLines.forEach((ln, idx) => {
      ctx.fillText(ln, 62, 166 + idx * 30);
    });

    // 右上角旅人徽章印章
    const avX = W - 118;
    const avY = 116;
    ctx.save();
    ctx.shadowColor = 'rgba(24, 34, 30, 0.12)';
    ctx.shadowBlur = 14;
    ctx.fillStyle = ch.bg || '#F7E7CE';
    ctx.beginPath();
    ctx.arc(avX, avY, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#C49A45';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(avX, avY, 44, 0, Math.PI * 2);
    ctx.stroke();
    if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
      window.GAME_DATA.drawCharacterCanvas(ctx, ch.id, avX, avY + 5, 1.95, { mode: 'head' });
    }
    ctx.font = 'bold 14px "PingFang SC", sans-serif';
    const nameBadgeW = Math.max(92, ctx.measureText(ch.name).width + 24);
    ctx.fillStyle = '#1B352D';
    this.roundRect(ctx, avX - nameBadgeW / 2, avY + 34, nameBadgeW, 25, 12.5);
    ctx.fill();
    ctx.fillStyle = '#E6C585';
    ctx.textAlign = 'center';
    ctx.fillText(ch.name, avX, avY + 51.5);
    ctx.textAlign = 'left';

    // 两张舒展信息卡（左：里程与车程；右：座驾与车漆）
    const cardW = (W - 120 - 18) / 2;
    ctx.fillStyle = '#FFFDF9';
    this.roundRect(ctx, 60, pillY, cardW, pillH, 16);
    ctx.fill();
    ctx.strokeStyle = 'rgba(201, 75, 56, 0.38)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#8C7E6A';
    ctx.font = 'bold 13.5px "PingFang SC", sans-serif';
    ctx.fillText('🛣️ 路线总里程与驾驶耗时', 82, pillY + 23);
    ctx.fillStyle = '#C94B38';
    ctx.font = 'bold 21px "PingFang SC", sans-serif';
    ctx.fillText(`${plan.totalKm} km  ·  车程约 ${plan.totalHoursLabel}`, 82, pillY + 50);

    const rightCardX = 60 + cardW + 18;
    ctx.fillStyle = '#1E3830';
    this.roundRect(ctx, rightCardX, pillY, cardW, pillH, 16);
    ctx.fill();
    ctx.fillStyle = '#E6C585';
    ctx.font = 'bold 13.5px "PingFang SC", sans-serif';
    ctx.fillText('🚐 本趟座驾与车漆', rightCardX + 22, pillY + 23);
    ctx.fillStyle = car.color || '#3D6B59';
    ctx.beginPath();
    ctx.arc(rightCardX + 31, pillY + 44, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFFDF8';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#FFFDF8';
    ctx.font = 'bold 20px "PingFang SC", sans-serif';
    ctx.fillText(`${car.name}（${car.paintName || '经典漆'}）`, rightCardX + 48, pillY + 50);

    // ---------- 4. 馆藏级手绘地理地图主框（960 × 720） ----------
    ctx.save();
    ctx.shadowColor = 'rgba(26, 44, 48, 0.14)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 10;
    ctx.fillStyle = '#B8D4DF';
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.fill();
    ctx.restore();

    ctx.save();
    this.roundRect(ctx, mx, my, mw, mh, 24);
    ctx.clip();

    const seaGrad = ctx.createLinearGradient(mx, my, mx, my + mh);
    seaGrad.addColorStop(0, '#D4E4EA');
    seaGrad.addColorStop(0.5, '#A7C9D6');
    seaGrad.addColorStop(1, '#79AEC0');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(mx, my, mw, mh);

    // 经纬网与坐标刻度
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.35)';
    ctx.lineWidth = 1;
    const isJapan = dest.id === 'japan';
    const isYunnan = dest.id === 'yunnan';
    const lonLabels = isYunnan
      ? ['98°E', '100°E', '101°E', '103°E', '105°E']
      : isJapan
        ? ['134°E', '136°E', '138°E', '140°E', '142°E']
        : ['26°E', '29°E', '32°E', '35°E', '38°E'];
    const latLabels = isYunnan
      ? ['29°N', '27°N', '25°N', '23°N']
      : isJapan
        ? ['37°N', '36°N', '35°N', '34°N']
        : ['41°N', '39°N', '37°N', '35°N'];

    for (let i = 1; i < 6; i++) {
      const gx = mx + (mw / 6) * i;
      ctx.beginPath();
      ctx.moveTo(gx, my);
      ctx.lineTo(gx, my + mh);
      ctx.stroke();
      ctx.fillStyle = 'rgba(28, 66, 82, 0.56)';
      ctx.font = '600 12px "Georgia", serif';
      ctx.textAlign = 'center';
      ctx.fillText(lonLabels[i - 1] || '', gx, my + 20);
    }
    for (let j = 1; j < 5; j++) {
      const gy = my + (mh / 5) * j;
      ctx.beginPath();
      ctx.moveTo(mx, gy);
      ctx.lineTo(mx + mw, gy);
      ctx.stroke();
      ctx.fillStyle = 'rgba(28, 66, 82, 0.56)';
      ctx.font = '600 12px "Georgia", serif';
      ctx.textAlign = 'left';
      ctx.fillText(latLabels[j - 1] || '', mx + 12, gy - 6);
    }
    ctx.textAlign = 'left';

    const traceLand = () => {
      ctx.beginPath();
      map.landPolygon.forEach(([nx, ny], idx) => {
        const px = mx + nx * mw;
        const py = my + ny * mh;
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.closePath();
    };

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.strokeStyle = 'rgba(232, 244, 247, 0.36)';
    ctx.lineWidth = 28;
    traceLand();
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 253, 248, 0.44)';
    ctx.lineWidth = 13;
    traceLand();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = 'rgba(25, 52, 66, 0.22)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 8;
    const landGrad = ctx.createLinearGradient(mx, my, mx + mw, my + mh);
    landGrad.addColorStop(0, '#F7EFE0');
    landGrad.addColorStop(1, '#EDE0C6');
    ctx.fillStyle = landGrad;
    ctx.strokeStyle = '#B89E74';
    ctx.lineWidth = 3.2;
    traceLand();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 地形与标志性地标
    ctx.fillStyle = 'rgba(198, 152, 108, 0.16)';
    [[0.66, 0.44, 58], [0.58, 0.56, 46], [0.42, 0.46, 52]].forEach(([cx, cy, r]) => {
      ctx.beginPath(); ctx.arc(mx + cx * mw, my + cy * mh, r, 0, Math.PI * 2); ctx.fill();
    });
    if (map.saltLake) {
      ctx.fillStyle = '#F7D3D0'; ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(mx + map.saltLake.x * mw, my + map.saltLake.y * mh, map.saltLake.rx * mw, map.saltLake.ry * mh, -0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    if (map.fujiPeak) {
      const fx = mx + map.fujiPeak.x * mw, fy = my + map.fujiPeak.y * mh;
      ctx.save();
      ctx.fillStyle = '#4B668A';
      ctx.beginPath(); ctx.moveTo(fx - 36, fy + 22); ctx.lineTo(fx - 7, fy - 20); ctx.lineTo(fx + 7, fy - 20); ctx.lineTo(fx + 36, fy + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath(); ctx.moveTo(fx - 7, fy - 20); ctx.lineTo(fx + 7, fy - 20); ctx.lineTo(fx + 17, fy - 3); ctx.lineTo(fx, fy - 9); ctx.lineTo(fx - 17, fy - 3); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (map.erhaiLake) {
      ctx.save();
      ctx.fillStyle = '#53B4D4'; ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(mx + map.erhaiLake.x * mw, my + map.erhaiLake.y * mh, map.erhaiLake.rx * mw, map.erhaiLake.ry * mh, -0.18, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.restore();
    }
    if (map.meiliPeak) {
      const px = mx + map.meiliPeak.x * mw, py = my + map.meiliPeak.y * mh;
      ctx.save();
      ctx.fillStyle = '#4A556E';
      ctx.beginPath(); ctx.moveTo(px - 36, py + 22); ctx.lineTo(px, py - 24); ctx.lineTo(px + 36, py + 22); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFB347';
      ctx.beginPath(); ctx.moveTo(px, py - 24); ctx.lineTo(px + 17, py - 2); ctx.lineTo(px, py - 8); ctx.lineTo(px - 17, py - 2); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (map.vatnaGlacier) {
      ctx.save();
      ctx.fillStyle = '#DCF4FF';
      ctx.strokeStyle = '#7CC6E6';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(mx + map.vatnaGlacier.x * mw, my + map.vatnaGlacier.y * mh, map.vatnaGlacier.rx * mw, map.vatnaGlacier.ry * mh, -0.14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (map.auroraArc) {
      const a = map.auroraArc;
      ctx.save();
      const ag = ctx.createLinearGradient(mx + a.x1 * mw, my, mx + a.x2 * mw, my);
      ag.addColorStop(0, 'rgba(56, 249, 215, 0.15)');
      ag.addColorStop(0.5, 'rgba(67, 233, 123, 0.65)');
      ag.addColorStop(1, 'rgba(155, 107, 255, 0.25)');
      ctx.strokeStyle = ag;
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(mx + a.x1 * mw, my + a.y1 * mh);
      ctx.quadraticCurveTo(mx + a.cx * mw, my + a.cy * mh, mx + a.x2 * mw, my + a.y2 * mh);
      ctx.stroke();
      ctx.restore();
    }
    if (map.yoteiPeak) {
      const yx = mx + map.yoteiPeak.x * mw, yy = my + map.yoteiPeak.y * mh;
      ctx.save();
      ctx.fillStyle = '#5E81A8';
      ctx.beginPath(); ctx.moveTo(yx - 30, yy + 18); ctx.lineTo(yx - 5, yy - 18); ctx.lineTo(yx + 5, yy - 18); ctx.lineTo(yx + 30, yy + 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.moveTo(yx - 5, yy - 18); ctx.lineTo(yx + 5, yy - 18); ctx.lineTo(yx + 16, yy); ctx.lineTo(yx - 16, yy); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    if (map.hakodateBay) {
      const hx = mx + map.hakodateBay.x * mw, hy = my + map.hakodateBay.y * mh;
      ctx.save();
      const hg = ctx.createRadialGradient(hx, hy, 4, hx, hy, 34);
      hg.addColorStop(0, 'rgba(255, 214, 102, 0.72)');
      hg.addColorStop(1, 'rgba(255, 214, 102, 0)');
      ctx.fillStyle = hg;
      ctx.beginPath(); ctx.arc(hx, hy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (map.coralReef) {
      ctx.save();
      ctx.fillStyle = 'rgba(76, 224, 210, 0.45)';
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(mx + map.coralReef.x * mw, my + map.coralReef.y * mh, map.coralReef.rx * mw, map.coralReef.ry * mh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    if (map.chocolateHills) {
      const cx = mx + map.chocolateHills.x * mw, cy = my + map.chocolateHills.y * mh;
      ctx.save();
      ctx.fillStyle = '#8C5E3C';
      ctx.beginPath();
      ctx.moveTo(cx - 28, cy + 12);
      ctx.quadraticCurveTo(cx - 14, cy - 14, cx - 2, cy + 12);
      ctx.quadraticCurveTo(cx + 12, cy - 16, cx + 26, cy + 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(26, 72, 92, 0.5)';
    ctx.font = 'italic bold 20px "Georgia", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    map.seaLabels.forEach((sl) => ctx.fillText(sl.text, mx + sl.x * mw, my + sl.y * mh));
    ctx.textAlign = 'left';

    this.drawCompassRose(ctx, mx + mw - 66, my + 74);

    const pins = this.dedupeClosePins(plan.activePins || []);

    // 分层发光自驾路线曲线 + 磨砂里程耗时气泡
    for (let i = 0; i < pins.length - 1; i++) {
      const a = pins[i], b = pins[i + 1];
      const ax = mx + a.x * mw, ay = my + a.y * mh;
      const bx = mx + b.x * mw, by = my + b.y * mh;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2 + (a.id === 'day4_paragliding' ? 20 : -20);

      const isScenic = [
        'day4_paragliding', 'day5_d400_kas', 'day5b_kekova',
        'jp_kamakura', 'jp_kyoto', 'jp_nara',
        'yn_dali', 'yn_hutiaoxia', 'yn_shangri_la', 'yn_meili',
      ].includes(a.id);

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 253, 248, 0.85)';
      ctx.lineWidth = isScenic ? 10 : 8;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, bx, by); ctx.stroke();

      ctx.strokeStyle = isScenic ? '#C94B38' : '#1F443A';
      ctx.lineWidth = isScenic ? 6 : 4.5;
      if (!isScenic) ctx.setLineDash([13, 9]);
      ctx.beginPath(); ctx.moveTo(ax, ay); ctx.quadraticCurveTo(midX, midY, bx, by); ctx.stroke();
      ctx.restore();

      const distPx = Math.hypot(bx - ax, by - ay);
      if (a.nextKm && distPx > 66) {
        let lx = (ax + 2 * midX + bx) / 4;
        let ly = (ay + 2 * midY + by) / 4;
        if (a.id === 'day4_paragliding') { lx += 20; ly -= 30; }
        ctx.font = 'bold 14px "PingFang SC", sans-serif';
        const pillW = Math.max(106, Math.ceil(ctx.measureText(a.nextKm).width) + 22);
        ctx.save();
        ctx.shadowColor = 'rgba(24, 34, 30, 0.14)'; ctx.shadowBlur = 8;
        ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
        this.roundRect(ctx, lx - pillW / 2, ly - 14, pillW, 28, 14);
        ctx.fill();
        ctx.restore();
        ctx.strokeStyle = isScenic ? 'rgba(201, 75, 56, 0.45)' : 'rgba(31, 68, 58, 0.35)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.fillStyle = isScenic ? '#C94B38' : '#1F443A';
        ctx.textAlign = 'center';
        ctx.fillText(a.nextKm, lx, ly + 5);
        ctx.textAlign = 'left';
      }
    }

    // 预计算并自动避让的站点标签框（零重叠、零截断）
    const placedBoxes = [];
    const pinRects = pins.map((pin) => {
      const px = mx + pin.x * mw;
      const py = my + pin.y * mh;
      const titleTxt = `${pin.day} · ${pin.name}`;
      const tagTxt = pin.tag || '';
      ctx.font = 'bold 16.5px "PingFang SC", sans-serif';
      const w1 = ctx.measureText(titleTxt).width;
      ctx.font = '14px "PingFang SC", sans-serif';
      const w2 = ctx.measureText(tagTxt).width;
      const boxW = Math.min(274, Math.max(182, Math.ceil(Math.max(w1, w2)) + 30));
      const boxH = 56;

      let bx = px - boxW / 2;
      let by = py - boxH - 22;
      if (pin.labelPos === 'right') { bx = px + 24; by = py - 28; }
      else if (pin.labelPos === 'left') { bx = px - boxW - 24; by = py - 28; }
      else if (pin.labelPos === 'bottom') { bx = px - boxW / 2 + 12; by = py + 24; }
      else if (pin.labelPos === 'top') { bx = px - boxW / 2 - 14; by = py - boxH - 22; }

      bx = Math.max(mx + 14, Math.min(mx + mw - boxW - 14, bx));
      by = Math.max(my + 26, Math.min(my + mh - boxH - 60, by));

      // 简单垂直防碰撞推开
      for (let attempt = 0; attempt < 6; attempt++) {
        const hit = placedBoxes.find(
          (o) => bx < o.bx + o.boxW + 6 && bx + boxW + 6 > o.bx && by < o.by + o.boxH + 6 && by + boxH + 6 > o.by
        );
        if (!hit) break;
        if (by + boxH + 64 < my + mh - 56) by = hit.by + hit.boxH + 8;
        else by = Math.max(my + 26, hit.by - boxH - 8);
      }

      const rect = { pin, px, py, bx, by, boxW, boxH, titleTxt, tagTxt };
      placedBoxes.push(rect);
      return rect;
    });

    pinRects.forEach((item, idx) => {
      const { px, py, bx, by, boxW, boxH, titleTxt, tagTxt } = item;
      const isHighlight = idx === 0 || idx === pins.length - 1;

      ctx.fillStyle = isHighlight ? 'rgba(201, 75, 56, 0.22)' : 'rgba(31, 68, 58, 0.18)';
      ctx.beginPath(); ctx.arc(px, py, 21, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isHighlight ? '#C94B38' : '#1F443A';
      ctx.beginPath(); ctx.arc(px, py, 15, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFDF8'; ctx.lineWidth = 3.4; ctx.stroke();

      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 16px "Georgia", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(idx + 1), px, py + 5.5);

      ctx.save();
      ctx.shadowColor = 'rgba(24, 34, 30, 0.18)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
      ctx.fillStyle = 'rgba(255, 253, 248, 0.96)';
      this.roundRect(ctx, bx, by, boxW, boxH, 12);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(184, 158, 116, 0.55)'; ctx.lineWidth = 1.2;
      this.roundRect(ctx, bx, by, boxW, boxH, 12); ctx.stroke();

      ctx.fillStyle = isHighlight ? '#C94B38' : '#1F443A';
      this.roundRect(ctx, bx + 5, by + 8, 5, boxH - 16, 3);
      ctx.fill();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#1B352D';
      ctx.font = 'bold 16.5px "PingFang SC", sans-serif';
      ctx.fillText(titleTxt, bx + 17, by + 24);
      ctx.fillStyle = '#7A7064';
      ctx.font = '14px "PingFang SC", sans-serif';
      ctx.fillText(tagTxt, bx + 17, by + 45);
    });

    // 左下角图例 + 右下角比例尺
    const legendTxt = map.legendText || '--- 高原自驾段   ━━ 黄金风景段';
    ctx.font = 'bold 15px "PingFang SC", sans-serif';
    const legendW = Math.max(320, Math.ceil(ctx.measureText(legendTxt).width) + 34);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.94)';
    this.roundRect(ctx, mx + 20, my + mh - 50, legendW, 34, 17);
    ctx.fill();
    ctx.strokeStyle = 'rgba(184, 158, 116, 0.55)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#1B352D';
    ctx.fillText(legendTxt, mx + 36, my + mh - 28);

    const sx = mx + mw - 186, sy = my + mh - 32;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.92)';
    this.roundRect(ctx, sx - 12, sy - 18, 178, 34, 12); ctx.fill();
    ctx.fillStyle = '#1B352D'; ctx.fillRect(sx, sy - 2, 72, 5);
    ctx.fillStyle = '#C94B38'; ctx.fillRect(sx + 72, sy - 2, 72, 5);
    ctx.fillStyle = '#334640'; ctx.font = '600 11px "Georgia", sans-serif';
    ctx.fillText('0', sx - 2, sy - 6);
    ctx.fillText('100', sx + 60, sy - 6);
    ctx.fillText('200km', sx + 122, sy - 6);

    ctx.restore();
    ctx.strokeStyle = '#B89E74'; ctx.lineWidth = 2.5;
    this.roundRect(ctx, mx, my, mw, mh, 24); ctx.stroke();

    // ---------- 5. SECTION 01 · 完整不截断的心愿地点路线单 ----------
    this.drawSectionHeader(
      ctx,
      60,
      sec1Y,
      W - 120,
      '01',
      'ROUTE ROADBOOK',
      hasPlayerLogs
        ? `实玩心愿路线（${plan.stopCount || plan.days} 站 · ${plan.recommendedTime || plan.durationLabel}）`
        : `定制心愿路线（${plan.stopCount || plan.days} 站 · ${plan.recommendedTime || plan.durationLabel}）`
    );

    ctx.save();
    ctx.shadowColor = 'rgba(30, 34, 30, 0.06)'; ctx.shadowBlur = 16; ctx.shadowOffsetY = 5;
    ctx.fillStyle = '#FFFDF9';
    this.roundRect(ctx, 60, schY, W - 120, schH, 18);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#E2D6C0'; ctx.lineWidth = 1.5;
    this.roundRect(ctx, 60, schY, W - 120, schH, 18); ctx.stroke();

    let curSchY = schY + 14;
    scheduleRows.forEach((row, i) => {
      if (i > 0) {
        ctx.strokeStyle = 'rgba(218, 206, 186, 0.58)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(86, curSchY); ctx.lineTo(W - 86, curSchY); ctx.stroke();
      }
      const midY = curSchY + row.rowH / 2;

      ctx.fillStyle = i === 0 ? '#C94B38' : '#1F443A';
      this.roundRect(ctx, 84, midY - 15, 56, 30, 8);
      ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 15px "Georgia", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(String(row.stopNum).padStart(2, '0'), 112, midY + 5.5);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#262C2A';
      ctx.font = '22px "PingFang SC", "Hiragino Sans GB", sans-serif';
      const textBlockH = row.lines.length * 32;
      const firstLineY = curSchY + (row.rowH - textBlockH) / 2 + 23;
      row.lines.forEach((ln, li) => {
        ctx.fillText(ln, 158, firstLineY + li * 32);
      });

      if (row.legBadge) {
        ctx.font = 'bold 16px "PingFang SC", sans-serif';
        const badgeW = Math.max(150, Math.ceil(ctx.measureText(row.legBadge).width) + 26);
        const bx = W - 84 - badgeW;
        ctx.fillStyle = i === 0 ? '#F6EFE2' : '#EAF3EE';
        this.roundRect(ctx, bx, midY - 16, badgeW, 32, 16);
        ctx.fill();
        ctx.fillStyle = i === 0 ? '#877258' : '#1F443A';
        ctx.textAlign = 'center';
        ctx.fillText(row.legBadge, bx + badgeW / 2, midY + 6);
        ctx.textAlign = 'left';
      }

      curSchY += row.rowH;
    });

    // ---------- 6. SECTION 02 · 深墨绿烫金 Field Notes 避坑锦囊（完整不截断！） ----------
    ctx.save();
    ctx.shadowColor = 'rgba(20, 34, 29, 0.16)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
    const noteGrad = ctx.createLinearGradient(60, tipY, W - 60, tipY + tipH);
    noteGrad.addColorStop(0, '#19332B');
    noteGrad.addColorStop(1, '#26493E');
    ctx.fillStyle = noteGrad;
    this.roundRect(ctx, 60, tipY, W - 120, tipH, 20);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(230, 197, 133, 0.58)'; ctx.lineWidth = 1.8;
    this.roundRect(ctx, 60, tipY, W - 120, tipH, 20); ctx.stroke();

    ctx.fillStyle = '#E6C585';
    ctx.font = 'bold 22px "Georgia", "PingFang SC", sans-serif';
    ctx.fillText(`FIELD NOTES  ·  ${dest.country}自驾避坑锦囊`, 92, tipY + 48);
    ctx.strokeStyle = 'rgba(230, 197, 133, 0.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(92, tipY + 66); ctx.lineTo(W - 92, tipY + 66); ctx.stroke();

    ctx.fillStyle = 'rgba(255, 251, 242, 0.94)';
    ctx.font = '21px "PingFang SC", sans-serif';
    let curTipY = tipY + 102;
    tipBlocks.forEach((lines) => {
      lines.forEach((ln) => {
        ctx.fillText(ln, 92, curTipY);
        curTipY += 33;
      });
      curTipY += 16;
    });

    // 底部制图落款
    ctx.fillStyle = '#8A7E6E';
    ctx.font = '600 17px "Georgia", "PingFang SC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('漫游 · GRAND TOUR CARTOGRAPHY  ·  手机长按即可高清保存至相册', W / 2, footerY);
    ctx.textAlign = 'left';

    return canvas.toDataURL('image/png');
  },

  dedupeClosePins(rawPins) {
    const out = [];
    for (const p of rawPins) {
      const prev = out[out.length - 1];
      if (prev && Math.hypot(prev.x - p.x, prev.y - p.y) < 0.065) {
        const startNum = prev.day.replace(/[^\d]/g, '').slice(0, 1) || String(prev.idx || 1);
        const endNum = p.day.replace(/[^\d]/g, '') || String(p.idx || 2);
        prev.day = `第${startNum}-${endNum}站`;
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

  wrapLines(ctx, text, maxW) {
    if (!text) return [];
    const noStartPunct = /^[，。；、！？,.!?）)】》：:]/;
    const lines = [];
    let line = '';
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const test = line + ch;
      if (ctx.measureText(test).width > maxW && line) {
        if (noStartPunct.test(ch)) {
          lines.push(test);
          line = '';
        } else {
          lines.push(line);
          line = ch;
        }
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);
    return lines;
  },

  drawPaperGrain(ctx, W, H) {
    ctx.save();
    ctx.fillStyle = 'rgba(116, 98, 72, 0.032)';
    const count = Math.round((W * H) / 4000);
    for (let i = 0; i < count; i++) {
      const x = (i * 211.7) % W;
      const y = (i * 337.3) % H;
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
    ctx.font = 'bold 18px "Georgia", serif';
    ctx.fillText(num, x, y);
    ctx.fillStyle = '#8C7E6A';
    ctx.font = '600 16px "Georgia", serif';
    ctx.fillText(enTitle, x + 32, y);

    ctx.fillStyle = '#1B352D';
    ctx.font = 'bold 27px "PingFang SC", sans-serif';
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

  drawCompassRose(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(255, 253, 248, 0.9)';
    ctx.beginPath(); ctx.arc(0, 0, 34, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1F443A'; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = 'rgba(196, 154, 69, 0.7)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.stroke();

    ctx.fillStyle = 'rgba(196, 154, 69, 0.75)';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.rotate(Math.PI / 4 + (i * Math.PI) / 2);
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(3.5, 0); ctx.lineTo(0, 18); ctx.lineTo(-3.5, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#C94B38';
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(6.5, 0); ctx.lineTo(-6.5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#1F443A';
    ctx.beginPath(); ctx.moveTo(0, 24); ctx.lineTo(6.5, 0); ctx.lineTo(-6.5, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFDF8';
    ctx.beginPath(); ctx.arc(0, 0, 3, 0, Math.PI * 2); ctx.fill();

    ctx.font = 'bold 12px "Georgia", serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#C94B38';
    ctx.fillText('N', 0, -39);
    ctx.restore();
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
