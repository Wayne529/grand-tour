// ============================================================
// 杂志级长图旅行手账海报生成器（宽度 1080px · 高度自适应，零挤压/零截断！）
// 支持自动换行、完整行程单、和纸胶带拍立得画廊、全量避坑贴士，支持长按与一键存相册
// ============================================================

window.PosterGenerator = {
  render(canvas, state, onRendered) {
    const ctx = canvas.getContext('2d');
    const W = 1080;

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

    // ---------- 1. 先动态测算每一块的精确高度，彻底杜绝文字挤压与截断 ----------
    canvas.width = W;
    canvas.height = 100;

    const logs =
      state.scheduleLogs && state.scheduleLogs.length > 0
        ? state.scheduleLogs
        : plan.itinerary.map((st) => `${st.title}（${st.shortName}）`);

    // 测算行程单每行换行结果
    ctx.font = '22px "PingFang SC", "Hiragino Sans GB", sans-serif';
    const logTextMaxW = W - 112 - 26 - 70 - 178 - 28; // 左右边距 + D徽章 + 右侧里程胶囊
    const logRows = logs.map((raw, idx) => {
      const clean = raw.replace(/^(Day\s*\d+|第\s*\d+\s*站)\s*[·]?\s*/i, '');
      const lines = this.wrapLines(ctx, clean, logTextMaxW);
      const stopMeta = plan.itinerary[idx];
      const legBadge = stopMeta ? stopMeta.legLabel : '';
      const rowH = Math.max(66, lines.length * 32 + 30);
      return { lines, legBadge, rowH, stopNum: idx + 1 };
    });
    const logBoxH = logRows.reduce((s, r) => s + r.rowH, 0) + 28;

    // 测算拍立得画廊（2 列宽幅拍立得，彻底告别 3 列窄卡文字被裁！）
    const photosToShow = (state.photos || []).slice(0, 6);
    const photoCols = photosToShow.length === 1 ? 1 : 2;
    const pGap = 28;
    const pCardW = photoCols === 1 ? 540 : Math.floor((W - 112 - pGap) / 2);
    const pImgH = photoCols === 1 ? 260 : 210;
    ctx.font = '18px "PingFang SC", sans-serif';
    const photoRowsMeta = [];
    for (let r = 0; r < Math.ceil(photosToShow.length / photoCols); r++) {
      const slice = photosToShow.slice(r * photoCols, r * photoCols + photoCols);
      let maxCapLines = 1;
      slice.forEach((ph) => {
        const capLines = this.wrapLines(ctx, ph.caption || '', pCardW - 44);
        ph._capLines = capLines;
        if (capLines.length > maxCapLines) maxCapLines = capLines.length;
      });
      const cardH = pImgH + 92 + maxCapLines * 26;
      photoRowsMeta.push({ items: slice, cardH });
    }
    const galleryTotalH =
      photosToShow.length === 0
        ? 190
        : photoRowsMeta.reduce((s, r) => s + r.cardH, 0) + Math.max(0, photoRowsMeta.length - 1) * 32;

    // 测算底部实用攻略贴士（完整展示全部贴士 + 宽裕底部留白，绝不截断）
    const posterTips = (dest.mapData && dest.mapData.practicalTips) || [];
    ctx.font = '21px "PingFang SC", sans-serif';
    const tipBlocks = posterTips.map((tip) => this.wrapLines(ctx, `▸ ${tip}`, W - 188));
    const tipBodyH = tipBlocks.reduce((s, lines) => s + lines.length * 34 + 18, 0);
    const fnH = 104 + tipBodyH + 26;

    // 测算旅途评分鼓励寄语高度（放在登机牌下方，让保存的手账也满载情绪价值）
    const rating = state.rating || { tier: 'S', stars: '★★★★☆', label: '宝藏漫游大师', praise: '不赶路、只感受路，每一站都是值得珍藏的好风景。' };
    ctx.font = 'italic 20px "PingFang SC", "Georgia", sans-serif';
    const praiseLines = this.wrapLines(ctx, `“${rating.praise}”`, W - 180);
    const praiseBoxH = Math.max(70, praiseLines.length * 30 + 34);

    // 计算各区 Y 坐标与最终长图高度 H
    const heroY = 96;
    const heroH = 290;
    const idY = heroY + heroH + 26;
    const idH = 166;
    const praiseY = idY + idH + 18;
    const railY = praiseY + praiseBoxH + 44;
    const sec1Y = railY + 74;
    const logBoxY = sec1Y + 26;
    const sec2Y = logBoxY + logBoxH + 56;
    const galleryY = sec2Y + 30;
    const fnY = galleryY + galleryTotalH + 46;
    const footerY = fnY + fnH + 48;
    const H = footerY + 46;

    canvas.width = W;
    canvas.height = H;

    const drawAll = () => {
      ctx.save();
      // 1. 高级棉纸底色 + 细腻纸纹 + 双层画报框
      const paperGrad = ctx.createLinearGradient(0, 0, 0, H);
      paperGrad.addColorStop(0, '#FBF8F1');
      paperGrad.addColorStop(0.55, '#F7F2E6');
      paperGrad.addColorStop(1, '#F2EBDC');
      ctx.fillStyle = paperGrad;
      ctx.fillRect(0, 0, W, H);
      this.drawPaperGrain(ctx, W, H);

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
      ctx.fillText('GRAND TOUR  ·  TRAVEL JOURNAL', 62, 74);
      ctx.textAlign = 'right';
      ctx.fillText(`ISSUE ${dateStr}  ·  ${dest.country}`, W - 62, 74);
      ctx.textAlign = 'left';

      // 2. 全宽风景封面头图（Hero Masthead Banner）
      const hx = 56;
      const hw = W - 112;
      ctx.save();
      this.roundRect(ctx, hx, heroY, hw, heroH, 18);
      ctx.clip();

      const heroImg = loadedImages.__hero;
      if (heroImg) {
        const sc = Math.max(hw / heroImg.width, heroH / heroImg.height);
        const dw = heroImg.width * sc;
        const dh = heroImg.height * sc;
        const imgX = hx + (hw - dw) / 2;
        const imgY = heroY + (heroH - dh) / 2;
        ctx.drawImage(heroImg, imgX, imgY, dw, dh);
        if (window.GAME_DATA && window.GAME_DATA.drawCharacterInPhoto) {
          window.GAME_DATA.drawCharacterInPhoto(ctx, dest.heroImage, ch.id, imgX, imgY, dw, dh);
        }
      } else {
        const hg = ctx.createLinearGradient(hx, heroY, hx + hw, heroY + heroH);
        hg.addColorStop(0, '#203E36');
        hg.addColorStop(0.55, '#3E6B5C');
        hg.addColorStop(1, '#C97B59');
        ctx.fillStyle = hg;
        ctx.fillRect(hx, heroY, hw, heroH);
      }

      const scrim = ctx.createLinearGradient(hx, heroY, hx, heroY + heroH);
      scrim.addColorStop(0, 'rgba(14, 24, 22, 0.16)');
      scrim.addColorStop(0.45, 'rgba(14, 24, 22, 0.32)');
      scrim.addColorStop(1, 'rgba(14, 24, 22, 0.86)');
      ctx.fillStyle = scrim;
      ctx.fillRect(hx, heroY, hw, heroH);

      // 头图左上胶囊（突出心愿地点数，时间作为柔和参考）
      const badgeTxt = `${dest.flag} ${plan.stopCount || plan.days} 站自由漫游 · ${plan.recommendedTime || plan.durationLabel}`;
      ctx.font = 'bold 17px "PingFang SC", sans-serif';
      const badgeW = Math.min(hw - 120, ctx.measureText(badgeTxt).width + 34);
      ctx.fillStyle = 'rgba(255, 250, 240, 0.22)';
      this.roundRect(ctx, hx + 26, heroY + 24, badgeW, 36, 18);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 240, 0.48)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.fillStyle = '#FFFDF7';
      ctx.fillText(badgeTxt, hx + 43, heroY + 48);

      // 头图底部大标题与两行宽裕副标
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 48px "PingFang SC", "Hiragino Sans GB", sans-serif';
      ctx.fillText(`${dest.country}漫游手账`, hx + 28, heroY + heroH - 72);

      ctx.fillStyle = 'rgba(244, 236, 218, 0.94)';
      ctx.font = '21px "PingFang SC", sans-serif';
      ctx.fillText(
        `${state.km} km 全程自驾  ·  车程约 ${plan.totalHoursLabel}  ·  ${state.car.name}（${state.car.paintName || '经典漆'}）`,
        hx + 28,
        heroY + heroH - 30
      );
      ctx.restore();

      ctx.strokeStyle = 'rgba(196, 154, 69, 0.5)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, hx, heroY, hw, heroH, 18);
      ctx.stroke();

      // 复古通关邮戳
      this.drawWaxStamp(ctx, W - 140, heroY + heroH - 36, state.victory ? '攻略通关' : '野营留念', dest.country);

      // 3. 登机牌式旅人身份卡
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

      ctx.save();
      ctx.strokeStyle = 'rgba(230, 197, 133, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(W - 278, idY + 20);
      ctx.lineTo(W - 278, idY + idH - 20);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = '#F7F2E6';
      ctx.beginPath();
      ctx.arc(56, idY + idH / 2, 11, 0, Math.PI * 2);
      ctx.arc(W - 56, idY + idH / 2, 11, 0, Math.PI * 2);
      ctx.fill();

      // 主角头像徽章
      const avX = 136;
      const avY = idY + idH / 2;
      ctx.fillStyle = ch.bg || '#F7E7CE';
      ctx.beginPath();
      ctx.arc(avX, avY, 45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#E6C585';
      ctx.lineWidth = 3;
      ctx.stroke();
      if (window.GAME_DATA && window.GAME_DATA.drawCharacterCanvas) {
        window.GAME_DATA.drawCharacterCanvas(ctx, ch.id, avX, avY + 5, 2.0, { mode: 'head' });
      }

      ctx.fillStyle = '#E6C585';
      ctx.font = '600 18px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(`TRAVELER  ·  ${ch.name}（${ch.tag || ch.nickname || '漫游家'}）`, 204, idY + 46);

      // 称号自动适配字号，绝不截断
      let titleSize = 34;
      ctx.font = `bold ${titleSize}px "PingFang SC", sans-serif`;
      while (ctx.measureText(state.title).width > 560 && titleSize > 22) {
        titleSize -= 2;
        ctx.font = `bold ${titleSize}px "PingFang SC", sans-serif`;
      }
      ctx.fillStyle = '#FFFDF8';
      ctx.fillText(state.title, 204, idY + 98);

      ctx.fillStyle = state.car.color || '#3D6B59';
      ctx.beginPath();
      ctx.arc(212, idY + 134, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,253,248,0.85)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = 'rgba(244, 236, 218, 0.88)';
      ctx.font = '18px "PingFang SC", sans-serif';
      ctx.fillText(`${state.car.name} · ${state.car.paintName || '经典漆'} · ${state.car.badge}`, 230, idY + 140);

      // 右侧评分 + 星级评定
      ctx.textAlign = 'center';
      ctx.fillStyle = '#E6C585';
      ctx.font = 'bold 16px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(`${rating.tier} · ${rating.stars}`, W - 166, idY + 42);
      ctx.fillStyle = '#FFFDF8';
      ctx.font = 'bold 54px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(String(state.score), W - 166, idY + 104);
      ctx.fillStyle = 'rgba(230, 197, 133, 0.92)';
      ctx.font = '16.5px "PingFang SC", sans-serif';
      ctx.fillText(`${rating.label} · ${state.photos.length}张照片`, W - 166, idY + 140);
      ctx.textAlign = 'left';

      // 3.5 温暖情绪价值寄语条
      ctx.save();
      ctx.fillStyle = '#FFFDF7';
      ctx.strokeStyle = 'rgba(196, 154, 69, 0.45)';
      ctx.lineWidth = 1.4;
      this.roundRect(ctx, 56, praiseY, W - 112, praiseBoxH, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#C49A45';
      this.roundRect(ctx, 74, praiseY + 18, 5, praiseBoxH - 36, 3);
      ctx.fill();
      ctx.fillStyle = '#3B4842';
      ctx.font = 'italic 20px "PingFang SC", "Georgia", sans-serif';
      praiseLines.forEach((ln, li) => {
        ctx.fillText(ln, 96, praiseY + 38 + li * 30);
      });
      ctx.restore();

      // 4. 路线节点轨条（错落排布防多站点碰撞）
      const stops = plan.routeStops || [];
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

        const staggerY = stops.length >= 7 && idx % 2 === 1 ? railY + 46 : railY + 28;
        ctx.fillStyle = '#333C38';
        ctx.font = `bold ${stops.length >= 7 ? 15.5 : 18}px "PingFang SC", sans-serif`;
        ctx.textAlign = 'center';
        ctx.fillText(st, sx, staggerY);
      });
      ctx.textAlign = 'left';

      // 5. SECTION 01 · 完整不截断的自驾行程单
      this.drawSectionHeader(ctx, 56, sec1Y, W - 112, '01', 'ROUTE LOG', `心愿路线打卡单（${plan.stopCount || plan.days} 站 · ${plan.recommendedTime || plan.durationLabel}）`);

      ctx.save();
      ctx.shadowColor = 'rgba(40, 34, 26, 0.06)';
      ctx.shadowBlur = 16;
      ctx.shadowOffsetY = 5;
      ctx.fillStyle = '#FFFDF9';
      this.roundRect(ctx, 56, logBoxY, W - 112, logBoxH, 18);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = '#E4D8C3';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, 56, logBoxY, W - 112, logBoxH, 18);
      ctx.stroke();

      let curRowTop = logBoxY + 14;
      logRows.forEach((row, idx) => {
        if (idx > 0) {
          ctx.strokeStyle = 'rgba(218, 206, 186, 0.6)';
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(82, curRowTop);
          ctx.lineTo(W - 82, curRowTop);
          ctx.stroke();
        }
        const midY = curRowTop + row.rowH / 2;

        // 左侧站点序号徽章（01 / 02 / 03）
        ctx.fillStyle = idx === 0 ? '#C94B38' : '#244038';
        this.roundRect(ctx, 82, midY - 15, 56, 30, 8);
        ctx.fill();
        ctx.fillStyle = '#FFFDF8';
        ctx.font = 'bold 15px "Georgia", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(String(row.stopNum).padStart(2, '0'), 110, midY + 5.5);
        ctx.textAlign = 'left';

        // 完整换行行程文字（零截断）
        ctx.fillStyle = '#262C2A';
        ctx.font = '22px "PingFang SC", "Hiragino Sans GB", sans-serif';
        const textBlockH = row.lines.length * 32;
        const firstLineY = curRowTop + (row.rowH - textBlockH) / 2 + 23;
        row.lines.forEach((ln, li) => {
          ctx.fillText(ln, 156, firstLineY + li * 32);
        });

        // 右侧里程与车程胶囊
        if (row.legBadge) {
          ctx.font = 'bold 15.5px "PingFang SC", sans-serif';
          const bw = Math.max(146, Math.ceil(ctx.measureText(row.legBadge).width) + 26);
          const bx = W - 82 - bw;
          ctx.fillStyle = idx === 0 ? '#F6EFE2' : '#EAF3EE';
          this.roundRect(ctx, bx, midY - 16, bw, 32, 16);
          ctx.fill();
          ctx.fillStyle = idx === 0 ? '#877258' : '#244038';
          ctx.textAlign = 'center';
          ctx.fillText(row.legBadge, bx + bw / 2, midY + 6);
          ctx.textAlign = 'left';
        }

        curRowTop += row.rowH;
      });

      // 6. SECTION 02 · 宽幅和纸胶带拍立得画廊（2 列不挤压，完整配文）
      this.drawSectionHeader(
        ctx,
        56,
        sec2Y,
        W - 112,
        '02',
        'POLAROID GALLERY',
        `沿途胶片拍立得（已收录 ${state.photos.length} 张）`
      );

      const tilts = [-0.022, 0.018, 0.015, -0.02, -0.016, 0.022];
      const tapeColors = [
        'rgba(224, 168, 120, 0.72)',
        'rgba(130, 178, 158, 0.72)',
        'rgba(218, 146, 134, 0.72)',
        'rgba(154, 174, 212, 0.72)',
      ];

      if (photosToShow.length === 0) {
        ctx.fillStyle = '#F4EEE1';
        this.roundRect(ctx, 56, galleryY, W - 112, 190, 16);
        ctx.fill();
        ctx.strokeStyle = '#DDD1BC';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#8A7E6E';
        ctx.font = '23px "PingFang SC", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('下次带好 📸 相机，解锁沿途全部风景拍立得大片！', W / 2, galleryY + 104);
        ctx.textAlign = 'left';
      } else {
        let curGalY = galleryY;
        let globalIdx = 0;
        photoRowsMeta.forEach((rowMeta) => {
          const rowItems = rowMeta.items;
          const totalRowW = rowItems.length * pCardW + (rowItems.length - 1) * pGap;
          const startX = (W - totalRowW) / 2;

          rowItems.forEach((phItem, colIdx) => {
            const idx = globalIdx++;
            const x = startX + colIdx * (pCardW + pGap);
            const y = curGalY;
            const cardH = rowMeta.cardH;
            const cx = x + pCardW / 2;
            const cy = y + cardH / 2;

            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(tilts[idx % tilts.length]);

            ctx.save();
            ctx.shadowColor = 'rgba(24, 28, 26, 0.16)';
            ctx.shadowBlur = 22;
            ctx.shadowOffsetY = 9;
            ctx.fillStyle = '#FFFFFF';
            this.roundRect(ctx, -pCardW / 2, -cardH / 2, pCardW, cardH, 10);
            ctx.fill();
            ctx.restore();

            ctx.strokeStyle = '#E6DDD0';
            ctx.lineWidth = 1.2;
            this.roundRect(ctx, -pCardW / 2, -cardH / 2, pCardW, cardH, 10);
            ctx.stroke();

            const px = -pCardW / 2 + 18;
            const py = -cardH / 2 + 20;
            const pw = pCardW - 36;
            ctx.save();
            this.roundRect(ctx, px, py, pw, pImgH, 6);
            ctx.clip();
            const imgObj = loadedImages[`photo_${idx}`];
            if (imgObj) {
              const sc = Math.max(pw / imgObj.width, pImgH / imgObj.height);
              const dw = imgObj.width * sc;
              const dh = imgObj.height * sc;
              const imgX = px + (pw - dw) / 2;
              const imgY = py + (pImgH - dh) / 2;
              ctx.drawImage(imgObj, imgX, imgY, dw, dh);
              if (window.GAME_DATA && window.GAME_DATA.drawCharacterInPhoto) {
                window.GAME_DATA.drawCharacterInPhoto(ctx, phItem.image || phItem.scene, ch.id, imgX, imgY, dw, dh);
              }
            } else {
              const pal = phItem.palette || ['#5A8D7A', '#E6C585'];
              const g = ctx.createLinearGradient(px, py, px + pw, py + pImgH);
              g.addColorStop(0, pal[0]);
              g.addColorStop(1, pal[1]);
              ctx.fillStyle = g;
              ctx.fillRect(px, py, pw, pImgH);
            }
            ctx.restore();

            // 拍立得底部完整标题 + 完整多行配文（零截断）
            ctx.textAlign = 'center';
            ctx.fillStyle = '#222826';
            ctx.font = 'bold 23px "PingFang SC", sans-serif';
            ctx.fillText(phItem.title, 0, py + pImgH + 38);

            ctx.fillStyle = '#7A7165';
            ctx.font = '18px "PingFang SC", sans-serif';
            (phItem._capLines || []).forEach((ln, li) => {
              ctx.fillText(ln, 0, py + pImgH + 68 + li * 26);
            });
            ctx.textAlign = 'left';

            // 顶部半透明和纸胶带
            ctx.save();
            ctx.translate(0, -cardH / 2 - 2);
            ctx.rotate(idx % 2 === 0 ? 0.07 : -0.07);
            ctx.fillStyle = tapeColors[idx % tapeColors.length];
            ctx.fillRect(-52, -11, 104, 24);
            ctx.restore();

            ctx.restore();
          });

          curGalY += rowMeta.cardH + 32;
        });
      }

      // 7. 深墨绿烫金 Field Notes（自动增高，全部贴士完整呈现！）
      ctx.save();
      ctx.shadowColor = 'rgba(20, 34, 29, 0.16)';
      ctx.shadowBlur = 20;
      ctx.shadowOffsetY = 8;
      const noteGrad = ctx.createLinearGradient(56, fnY, W - 56, fnY + fnH);
      noteGrad.addColorStop(0, '#19332B');
      noteGrad.addColorStop(1, '#26493E');
      ctx.fillStyle = noteGrad;
      this.roundRect(ctx, 56, fnY, W - 112, fnH, 18);
      ctx.fill();
      ctx.restore();
      ctx.strokeStyle = 'rgba(230, 197, 133, 0.58)';
      ctx.lineWidth = 1.6;
      this.roundRect(ctx, 56, fnY, W - 112, fnH, 18);
      ctx.stroke();

      ctx.fillStyle = '#E6C585';
      ctx.font = 'bold 21px "Georgia", "PingFang SC", sans-serif';
      ctx.fillText(`FIELD NOTES  ·  ${dest.country}旅行实用备忘`, 88, fnY + 46);
      ctx.strokeStyle = 'rgba(230, 197, 133, 0.28)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(88, fnY + 64);
      ctx.lineTo(W - 88, fnY + 64);
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 251, 242, 0.94)';
      ctx.font = '21px "PingFang SC", sans-serif';
      let curTipY = fnY + 100;
      tipBlocks.forEach((lines) => {
        lines.forEach((ln) => {
          ctx.fillText(ln, 88, curTipY);
          curTipY += 33;
        });
        curTipY += 14;
      });

      // 底部刊号落款
      ctx.fillStyle = '#8A7E6E';
      ctx.font = '600 17px "Georgia", "PingFang SC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        `漫游 · GRAND TOUR ARCHIVE  ·  最佳季节 ${dest.bestSeason}  ·  长按可保存到手机相册`,
        W / 2,
        footerY
      );
      ctx.textAlign = 'left';
      ctx.restore();

      if (typeof onRendered === 'function') {
        try {
          onRendered(canvas.toDataURL('image/png'));
        } catch (_) {}
      }
    };

    drawAll();

    if (dest.heroImage) {
      const heroIm = new Image();
      heroIm.onload = () => {
        loadedImages.__hero = heroIm;
        drawAll();
      };
      heroIm.src = dest.heroImage;
    }

    photosToShow.forEach((phItem, idx) => {
      const src = phItem.image || phItem.scene;
      if (!src) return;
      const im = new Image();
      im.onload = () => {
        loadedImages[`photo_${idx}`] = im;
        drawAll();
      };
      im.src = src;
    });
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
    ctx.fillStyle = 'rgba(120, 102, 76, 0.032)';
    const count = Math.round((W * H) / 4000);
    for (let i = 0; i < count; i++) {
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
    ctx.font = 'bold 18px "Georgia", serif';
    ctx.fillText(num, x, y);
    ctx.fillStyle = '#8C7E6A';
    ctx.font = '600 15.5px "Georgia", serif';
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
