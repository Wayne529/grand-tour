// ============================================================
// 《漫游 · Grand Tour》交互式选点地图 + 旅途实时地图流转动画引擎
// 1. 首页：可直接点击地图站点增删心愿地，实时连线并联动下方卡片
// 2. 旅途：站间巡航时展示真实地理地图流转动画（车标沿路线平滑移动 + 实时已走/未走轨迹）
// ============================================================

window.LiveRouteMap = (() => {
  // 1. 首页双向联动交互 SVG 地图
  function renderHomeInteractiveMap(container, dest, plan, onToggleStop) {
    if (!container || !dest || !dest.mapData) return;
    const map = dest.mapData;
    const pinsMap = map.pinsByStopId || {};
    const pool = dest.itineraryPool || [];
    const selectedOrder = new Map();
    (plan.itinerary || []).forEach((s, idx) => selectedOrder.set(s.id, idx + 1));

    const W = 600;
    const H = 300;
    const uid = `hm_${dest.id}`;

    // 陆地多边形点串
    const landPts = (map.landPolygon || [])
      .map(([nx, ny]) => `${(nx * W).toFixed(1)},${(ny * H).toFixed(1)}`)
      .join(' ');

    // 地标装饰（土耳其盐湖 / 日本富士山 / 云南洱海+梅里雪山）
    let landmarksSvg = '';
    if (map.saltLake) {
      landmarksSvg += `<ellipse cx="${(map.saltLake.x * W).toFixed(1)}" cy="${(map.saltLake.y * H).toFixed(1)}" rx="${(map.saltLake.rx * W).toFixed(1)}" ry="${(map.saltLake.ry * H).toFixed(1)}" transform="rotate(-14 ${(map.saltLake.x * W).toFixed(1)} ${(map.saltLake.y * H).toFixed(1)})" fill="#F8D2CE" stroke="#FFFDF8" stroke-width="1.5"/>`;
    }
    if (map.fujiPeak) {
      const fx = map.fujiPeak.x * W;
      const fy = map.fujiPeak.y * H;
      landmarksSvg += `
        <polygon points="${fx - 18},${fy + 12} ${fx - 4},${fy - 10} ${fx + 4},${fy - 10} ${fx + 18},${fy + 12}" fill="#4D688C"/>
        <polygon points="${fx - 4},${fy - 10} ${fx + 4},${fy - 10} ${fx + 9},${fy - 1} ${fx},${fy - 4} ${fx - 9},${fy - 1}" fill="#FFFDF8"/>`;
    }
    if (map.erhaiLake) {
      landmarksSvg += `<ellipse cx="${(map.erhaiLake.x * W).toFixed(1)}" cy="${(map.erhaiLake.y * H).toFixed(1)}" rx="${(map.erhaiLake.rx * W).toFixed(1)}" ry="${(map.erhaiLake.ry * H).toFixed(1)}" transform="rotate(-10 ${(map.erhaiLake.x * W).toFixed(1)} ${(map.erhaiLake.y * H).toFixed(1)})" fill="#53B4D4" stroke="#FFFDF8" stroke-width="1.4"/>`;
    }
    if (map.meiliPeak) {
      const mx = map.meiliPeak.x * W;
      const my = map.meiliPeak.y * H;
      landmarksSvg += `
        <polygon points="${mx - 18},${my + 12} ${mx},${my - 13} ${mx + 18},${my + 12}" fill="#4A556E"/>
        <polygon points="${mx},${my - 13} ${mx + 9},${my - 1} ${mx},${my - 4} ${mx - 9},${my - 1}" fill="#FFB347"/>`;
    }
    if (map.vatnaGlacier) {
      landmarksSvg += `<ellipse cx="${(map.vatnaGlacier.x * W).toFixed(1)}" cy="${(map.vatnaGlacier.y * H).toFixed(1)}" rx="${(map.vatnaGlacier.rx * W).toFixed(1)}" ry="${(map.vatnaGlacier.ry * H).toFixed(1)}" transform="rotate(-8 ${(map.vatnaGlacier.x * W).toFixed(1)} ${(map.vatnaGlacier.y * H).toFixed(1)})" fill="#DDF5FF" stroke="#85CBE8" stroke-width="1.6"/>`;
    }
    if (map.auroraArc) {
      const a = map.auroraArc;
      landmarksSvg += `<path d="M ${(a.x1 * W).toFixed(1)} ${(a.y1 * H).toFixed(1)} Q ${(a.cx * W).toFixed(1)} ${(a.cy * H).toFixed(1)} ${(a.x2 * W).toFixed(1)} ${(a.y2 * H).toFixed(1)}" fill="none" stroke="#43E97B" stroke-width="5" stroke-linecap="round" opacity="0.52"/>`;
    }
    if (map.yoteiPeak) {
      const yx = map.yoteiPeak.x * W;
      const yy = map.yoteiPeak.y * H;
      landmarksSvg += `
        <polygon points="${yx - 16},${yy + 10} ${yx - 3},${yy - 11} ${yx + 3},${yy - 11} ${yx + 16},${yy + 10}" fill="#5E81A8"/>
        <polygon points="${yx - 3},${yy - 11} ${yx + 3},${yy - 11} ${yx + 9},${yy} ${yx - 9},${yy}" fill="#FFFFFF"/>`;
    }
    if (map.hakodateBay) {
      const hx = map.hakodateBay.x * W;
      const hy = map.hakodateBay.y * H;
      landmarksSvg += `<circle cx="${hx.toFixed(1)}" cy="${hy.toFixed(1)}" r="14" fill="#FFD166" opacity="0.34"/>`;
    }
    if (map.coralReef) {
      landmarksSvg += `<ellipse cx="${(map.coralReef.x * W).toFixed(1)}" cy="${(map.coralReef.y * H).toFixed(1)}" rx="${(map.coralReef.rx * W).toFixed(1)}" ry="${(map.coralReef.ry * H).toFixed(1)}" fill="#4CE0D2" opacity="0.45" stroke="#FFFDF8" stroke-width="1.4"/>`;
    }
    if (map.chocolateHills) {
      const cx = map.chocolateHills.x * W;
      const cy = map.chocolateHills.y * H;
      landmarksSvg += `<path d="M ${cx - 18},${cy + 8} Q ${cx - 10},${cy - 8} ${cx - 2},${cy + 8} Q ${cx + 6},${cy - 10} ${cx + 16},${cy + 8} Z" fill="#8C5E3C"/>`;
    }

    // 已选站点的动态流动连线
    const orderedSelected = (plan.itinerary || []).filter((s) => pinsMap[s.id]);
    let routeSvg = '';
    for (let i = 0; i < orderedSelected.length - 1; i++) {
      const a = pinsMap[orderedSelected[i].id];
      const b = pinsMap[orderedSelected[i + 1].id];
      const ax = a.x * W;
      const ay = a.y * H;
      const bx = b.x * W;
      const by = b.y * H;
      const midX = (ax + bx) / 2;
      const midY = (ay + by) / 2 - 14;
      const d = `M ${ax.toFixed(1)} ${ay.toFixed(1)} Q ${midX.toFixed(1)} ${midY.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}`;
      routeSvg += `
        <path d="${d}" fill="none" stroke="rgba(255,253,248,0.85)" stroke-width="6.5" stroke-linecap="round"/>
        <path d="${d}" fill="none" stroke="#E05A47" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="8 6" class="live-route-flow-path"/>
      `;
    }

    // 绘制全部可选站点（已选醒目编号，未选半透明可点添加；按 Y 排序减少标签遮挡）
    const pinNodes = pool
      .filter((s) => pinsMap[s.id])
      .map((s) => {
        const p = pinsMap[s.id];
        const px = p.x * W;
        const py = p.y * H;
        const ord = selectedOrder.get(s.id) || 0;
        const isSel = ord > 0;

        // 简易防边缘裁切的标签位置
        let lx = px;
        let ly = py - 18;
        let anchor = 'middle';
        if (p.labelPos === 'bottom') ly = py + 24;
        else if (p.labelPos === 'left') {
          lx = px - 16;
          ly = py + 4;
          anchor = 'end';
        } else if (p.labelPos === 'right') {
          lx = px + 16;
          ly = py + 4;
          anchor = 'start';
        }
        lx = Math.max(46, Math.min(W - 46, lx));
        ly = Math.max(20, Math.min(H - 14, ly));

        const labelText = s.shortName.slice(0, 5);
        const pillW = labelText.length * 11 + 14;
        const rectX = anchor === 'middle' ? lx - pillW / 2 : anchor === 'end' ? lx - pillW + 4 : lx - 4;

        return `
          <g class="home-map-pin ${isSel ? 'selected' : 'unselected'}" data-stop="${s.id}" role="button" tabindex="0">
            <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="20" fill="transparent"/>
            ${isSel ? `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="rgba(224,90,71,0.22)" class="pin-pulse-ring"/>` : ''}
            <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${isSel ? 10.5 : 7.5}"
              fill="${isSel ? (ord === 1 || ord === orderedSelected.length ? '#E05A47' : '#244A3E') : 'rgba(255,253,248,0.88)'}"
              stroke="${isSel ? '#FFFDF8' : '#7D8E86'}" stroke-width="${isSel ? 2.4 : 1.6}" stroke-dasharray="${isSel ? 'none' : '3 2'}"/>
            <text x="${px.toFixed(1)}" y="${(py + 3.8).toFixed(1)}" text-anchor="middle" font-size="${isSel ? 10.5 : 10}" font-weight="800"
              fill="${isSel ? '#FFFDF8' : '#586A62'}">${isSel ? ord : '+'}</text>
            <rect x="${rectX.toFixed(1)}" y="${(ly - 12).toFixed(1)}" width="${pillW}" height="18" rx="9"
              fill="${isSel ? 'rgba(255,253,248,0.95)' : 'rgba(255,253,248,0.68)'}"
              stroke="${isSel ? 'rgba(47,93,80,0.35)' : 'rgba(120,120,110,0.25)'}" stroke-width="1"/>
            <text x="${(rectX + pillW / 2).toFixed(1)}" y="${(ly + 0.5).toFixed(1)}" text-anchor="middle" font-size="10.5"
              font-weight="${isSel ? 800 : 600}" fill="${isSel ? '#1E3C34' : '#6A7570'}">${labelText}</text>
          </g>`;
      })
      .join('');

    container.innerHTML = `
      <div class="home-map-stage">
        <div class="home-map-overlay-top">
          <span class="hm-pill">🗺️ 点地图标点可自由增删站点</span>
          <span class="hm-pill dark">${plan.totalKm}km · ${plan.recommendedTime}</span>
        </div>
        <svg viewBox="0 0 ${W} ${H}" class="home-interactive-svg" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${uid}_sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#D2E5EC"/>
              <stop offset="55%" stop-color="#A8CDD9"/>
              <stop offset="100%" stop-color="#7CB1C4"/>
            </linearGradient>
            <linearGradient id="${uid}_land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F8F0DF"/>
              <stop offset="100%" stop-color="#ECE0C6"/>
            </linearGradient>
          </defs>
          <rect width="${W}" height="${H}" fill="url(#${uid}_sea)"/>
          <g stroke="rgba(255,253,248,0.32)" stroke-width="0.9">
            <line x1="120" y1="0" x2="120" y2="${H}"/><line x1="240" y1="0" x2="240" y2="${H}"/>
            <line x1="360" y1="0" x2="360" y2="${H}"/><line x1="480" y1="0" x2="480" y2="${H}"/>
            <line x1="0" y1="75" x2="${W}" y2="75"/><line x1="0" y1="150" x2="${W}" y2="150"/><line x1="0" y1="225" x2="${W}" y2="225"/>
          </g>
          <polygon points="${landPts}" fill="none" stroke="rgba(240,248,250,0.45)" stroke-width="14" stroke-linejoin="round"/>
          <polygon points="${landPts}" fill="url(#${uid}_land)" stroke="#B89E74" stroke-width="2.2" stroke-linejoin="round"/>
          ${landmarksSvg}
          ${routeSvg}
          ${pinNodes}
        </svg>
      </div>
    `;

    container.querySelectorAll('.home-map-pin').forEach((g) => {
      g.addEventListener('click', (e) => {
        e.stopPropagation();
        if (typeof onToggleStop === 'function') onToggleStop(g.dataset.stop);
      });
    });
  }

  // 2. 旅途站间巡航：实时地图流转 Canvas 动画（车标沿路线从上一站平滑驶向下一站！）
  function animateLegTransition(canvas, { dest, plan, fromIndex, toIndex, car, durationMs = 1550, onDone }) {
    if (!canvas || !dest || !dest.mapData) {
      if (typeof onDone === 'function') onDone();
      return () => {};
    }

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = canvas.clientWidth || 360;
    const H = canvas.clientHeight || 190;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const map = dest.mapData;
    const pinsMap = map.pinsByStopId || {};
    const itinerary = plan.itinerary || [];
    const points = itinerary.map((s, idx) => {
      const p = pinsMap[s.id] || { x: 0.2 + idx * 0.12, y: 0.5, name: s.shortName };
      return { id: s.id, x: p.x * W, y: p.y * H, name: s.shortName, num: idx + 1 };
    });

    const startTs = performance.now();
    let rafId = null;
    let cancelled = false;

    function quadPoint(p0, cp, p1, t) {
      const inv = 1 - t;
      return {
        x: inv * inv * p0.x + 2 * inv * t * cp.x + t * t * p1.x,
        y: inv * inv * p0.y + 2 * inv * t * cp.y + t * t * p1.y,
      };
    }

    function drawFrame(now) {
      if (cancelled) return;
      const rawT = Math.min(1, (now - startTs) / durationMs);
      // 平滑缓入缓出曲线
      const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) / 2;

      // 海底与陆地背景
      const seaG = ctx.createLinearGradient(0, 0, 0, H);
      seaG.addColorStop(0, '#CEE2EA');
      seaG.addColorStop(1, '#7DB0C2');
      ctx.fillStyle = seaG;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = 'rgba(255,253,248,0.28)';
      ctx.lineWidth = 0.8;
      for (let i = 1; i < 5; i++) {
        ctx.beginPath(); ctx.moveTo((W / 5) * i, 0); ctx.lineTo((W / 5) * i, H); ctx.stroke();
      }
      for (let j = 1; j < 4; j++) {
        ctx.beginPath(); ctx.moveTo(0, (H / 4) * j); ctx.lineTo(W, (H / 4) * j); ctx.stroke();
      }

      // 陆地轮廓
      ctx.save();
      ctx.fillStyle = '#F5ECDA';
      ctx.strokeStyle = '#B89E74';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      (map.landPolygon || []).forEach(([nx, ny], i) => {
        if (i === 0) ctx.moveTo(nx * W, ny * H);
        else ctx.lineTo(nx * W, ny * H);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // 绘制所有路线段（未走：浅虚线；已走：墨绿实线；当前正在流转：珊瑚金渐进动画线！）
      for (let i = 0; i < points.length - 1; i++) {
        const a = points[i];
        const b = points[i + 1];
        const cp = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 14 };

        ctx.save();
        if (i < fromIndex) {
          // 已走完路段
          ctx.strokeStyle = 'rgba(255,253,248,0.85)';
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y); ctx.stroke();
          ctx.strokeStyle = '#2A6B58';
          ctx.lineWidth = 2.8;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y); ctx.stroke();
        } else if (i === fromIndex && toIndex === fromIndex + 1) {
          // 底轨虚线
          ctx.strokeStyle = 'rgba(42, 107, 88, 0.35)';
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y); ctx.stroke();
          ctx.setLineDash([]);

          // 动态推进的珊瑚金流转轨迹（从 0 绘到 t）
          ctx.strokeStyle = 'rgba(255,253,248,0.9)';
          ctx.lineWidth = 6.5;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          for (let s = 1; s <= 24; s++) {
            const pt = quadPoint(a, cp, b, (s / 24) * t);
            ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();

          ctx.strokeStyle = '#E05A47';
          ctx.lineWidth = 3.4;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          for (let s = 1; s <= 24; s++) {
            const pt = quadPoint(a, cp, b, (s / 24) * t);
            ctx.lineTo(pt.x, pt.y);
          }
          ctx.stroke();
        } else {
          // 待探索路段
          ctx.strokeStyle = 'rgba(47, 93, 80, 0.28)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 5]);
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.quadraticCurveTo(cp.x, cp.y, b.x, b.y); ctx.stroke();
        }
        ctx.restore();
      }

      // 绘制各站点圆点与当前起终点名称
      points.forEach((pt, idx) => {
        const visited = idx <= fromIndex;
        const isTarget = idx === toIndex;
        if (isTarget) {
          const pulse = 10 + Math.sin(now * 0.01) * 4;
          ctx.fillStyle = 'rgba(224, 90, 71, 0.24)';
          ctx.beginPath(); ctx.arc(pt.x, pt.y, pulse, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = isTarget ? '#E05A47' : visited ? '#2A6B58' : '#FFFDF8';
        ctx.strokeStyle = isTarget || visited ? '#FFFDF8' : '#7D8E86';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(pt.x, pt.y, isTarget ? 7.5 : 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

        if (isTarget || idx === fromIndex) {
          ctx.font = 'bold 11px "PingFang SC", sans-serif';
          const tw = ctx.measureText(pt.name).width + 12;
          const bx = Math.max(8, Math.min(W - tw - 8, pt.x - tw / 2));
          const by = pt.y > H * 0.65 ? pt.y - 26 : pt.y + 12;
          ctx.fillStyle = isTarget ? 'rgba(224, 90, 71, 0.94)' : 'rgba(30, 56, 48, 0.88)';
          ctx.beginPath(); ctx.roundRect(bx, by, tw, 18, 9); ctx.fill();
          ctx.fillStyle = '#FFFDF8';
          ctx.textAlign = 'center';
          ctx.fillText(pt.name, bx + tw / 2, by + 12.5);
          ctx.textAlign = 'left';
        }
      });

      // 绘制正在地图上平滑流转的座驾光点！
      let carPt = points[Math.max(0, toIndex)] || { x: W / 2, y: H / 2 };
      if (fromIndex >= 0 && points[fromIndex] && points[toIndex]) {
        const a = points[fromIndex];
        const b = points[toIndex];
        const cp = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 - 14 };
        carPt = quadPoint(a, cp, b, t);
      } else if (points[0]) {
        // 首站降落动画
        const p0 = points[0];
        carPt = { x: p0.x - (1 - t) * 44, y: p0.y - (1 - t) * 28 };
      }

      ctx.save();
      ctx.translate(carPt.x, carPt.y);
      ctx.fillStyle = 'rgba(255, 224, 102, 0.45)';
      ctx.beginPath(); ctx.arc(0, 0, 14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = (car && car.color) || '#3D6B59';
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(0, 0, 8.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      if (rawT < 1) {
        rafId = requestAnimationFrame(drawFrame);
      } else if (typeof onDone === 'function') {
        onDone();
      }
    }

    rafId = requestAnimationFrame(drawFrame);
    return () => {
      cancelled = true;
      if (rafId) cancelAnimationFrame(rafId);
    };
  }

  return { renderHomeInteractiveMap, animateLegTransition };
})();
