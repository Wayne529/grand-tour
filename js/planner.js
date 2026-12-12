// ============================================================
// 自由路线规划引擎（以地点为核心：最少 1 站即可出发，按所选地点与车程自动反推建议时长）
// ============================================================

window.TripPlanner = (() => {
  function getLegInfo(dest, fromStop, toStop) {
    if (!fromStop) {
      return { km: 30, hours: 0.5, label: '首站出发' };
    }
    const key = `${fromStop.id}->${toStop.id}`;
    const matrix = dest.legMatrix || {};
    if (matrix[key]) return matrix[key];

    // 按相对坐标估算真实公路里程与车程（约 75km/h 均值）
    const pins = (dest.mapData && dest.mapData.pinsByStopId) || {};
    const p1 = pins[fromStop.id];
    const p2 = pins[toStop.id];
    if (p1 && p2) {
      const approxKm = Math.max(40, Math.round((Math.hypot(p1.x - p2.x, p1.y - p2.y) * 1450) / 10) * 10);
      const approxH = Math.max(0.6, Math.round((approxKm / 78) * 10) / 10);
      return { km: approxKm, hours: approxH, label: `${approxKm}km·${approxH}h` };
    }
    const km = toStop.legKm || 120;
    const hours = Math.round((km / 75) * 10) / 10;
    return { km, hours, label: `${km}km·${hours}h` };
  }

  function formatHours(totalHours) {
    const rounded = Math.round(totalHours * 10) / 10;
    return `${rounded} 小时`;
  }

  // 把原预设标题里的「4天3夜 · 」等强天数前缀弱化，突出地点主题
  function formatThemeName(rawName) {
    if (!rawName) return '主题灵感';
    return rawName.replace(/\d+天\d+夜\s*[·|｜-]?\s*/g, '').trim() || rawName;
  }

  // 根据所选地点数量、核心体验权重与实际驾驶耗时，柔和反推建议天数（时间只是参考，不设卡点）
  function deriveRecommendedTime(itinerary, totalHours) {
    const count = itinerary.length;
    if (count <= 1) {
      return {
        minDays: 1,
        maxDays: 2,
        estDays: 1.5,
        label: '建议 1–2 天',
        pace: '轻量化快闪 · 专注一个心愿地',
      };
    }

    // 深度体验站点（热气球/滑翔伞/富士山/京都/大理/梅里等）建议多留半天体验
    const heavyIds = new Set([
      'day1_cappadocia', 'day2_balloon', 'day4_paragliding', 'day5_d400_kas',
      'jp_tokyo', 'jp_fuji', 'jp_kyoto', 'jp_osaka',
      'yn_dali', 'yn_lijiang', 'yn_shangri_la', 'yn_meili', 'yn_luguhu',
    ]);
    const stayDays = itinerary.reduce((sum, s) => sum + (heavyIds.has(s.id) ? 0.92 : 0.72), 0);
    const driveDays = totalHours / 7.5;
    const rawDays = stayDays + driveDays * 0.55;

    const minDays = Math.max(count >= 2 ? 2 : 1, Math.floor(rawDays));
    const maxDays = Math.max(minDays + 1, Math.ceil(rawDays + 0.55));
    let pace = '松弛自由节奏 · 边走边停';
    if (count <= 2) pace = '周末微度假 · 轻松不赶路';
    else if (count <= 4) pace = '小长假精华 · 精选高光路线';
    else if (count <= 6) pace = '黄金深度漫游 · 体验与风景平衡';
    else pace = '史诗全景环线 · 沉浸式慢游';

    return {
      minDays,
      maxDays,
      estDays: (minDays + maxDays) / 2,
      label: `建议 ${minDays}–${maxDays} 天`,
      pace,
    };
  }

  function buildPlan(dest, { presetId = null, days = null, customStopIds = null } = {}) {
    const pool = dest.itineraryPool || [];
    let selectedIds = [];
    let activePreset = null;

    if (customStopIds && customStopIds.length > 0) {
      selectedIds = [...new Set(customStopIds)].filter((id) => pool.some((s) => s.id === id));
      activePreset =
        (dest.presets || []).find(
          (p) => p.stopIds.length === selectedIds.length && p.stopIds.every((id) => selectedIds.includes(id))
        ) || null;
    } else if (presetId) {
      activePreset = (dest.presets || []).find((p) => p.id === presetId) || dest.presets[1] || dest.presets[0];
      selectedIds = [...activePreset.stopIds];
    } else {
      const targetCount = Math.max(1, Math.min(pool.length, days || dest.defaultDays || 6));
      const matchedPreset = (dest.presets || []).find((p) => p.stopIds.length === targetCount);
      if (matchedPreset) {
        activePreset = matchedPreset;
        selectedIds = [...matchedPreset.stopIds];
      } else {
        const ranked = [...pool].sort((a, b) => a.recommendedPriority - b.recommendedPriority);
        selectedIds = ranked.slice(0, targetCount).map((s) => s.id);
      }
    }

    if (selectedIds.length === 0 && pool.length > 0) {
      selectedIds = [pool[0].id];
    }

    // 自动按真实地理顺路顺序排线，不走回头路
    const orderedStops = pool
      .filter((s) => selectedIds.includes(s.id))
      .sort((a, b) => a.geoOrder - b.geoOrder);

    let cumKm = 0;
    let cumHours = 0;
    const itinerary = orderedStops.map((stop, idx) => {
      const prev = idx > 0 ? orderedStops[idx - 1] : null;
      const leg = getLegInfo(dest, prev, stop);
      cumKm += leg.km;
      cumHours += leg.hours;
      return {
        ...stop,
        day: idx + 1,
        stopNum: idx + 1,
        legDistanceKm: leg.km,
        legDurationHours: leg.hours,
        legLabel: idx === 0 ? '首站出发' : `${leg.km}km · ${leg.hours}h`,
        kmTarget: cumKm,
        title: `第 ${idx + 1} 站 · ${stop.title}`,
      };
    });

    const stopCount = itinerary.length;
    const totalKm = cumKm;
    const totalHours = Math.round(cumHours * 10) / 10;
    const rec = deriveRecommendedTime(itinerary, totalHours);

    const budgetLabel = activePreset
      ? activePreset.budget
      : dest.id === 'yunnan'
        ? `¥${(rec.estDays * 0.65).toFixed(1)}k~${(rec.estDays * 1.05).toFixed(1)}k / 人`
        : `¥${(rec.estDays * 1.35).toFixed(1)}k~${(rec.estDays * 1.95).toFixed(1)}k / 人`;

    const tips = ['🪪 证照包'];
    if (dest.id === 'yunnan') {
      if (itinerary.some((s) => ['yn_lijiang', 'yn_shangri_la', 'yn_meili'].includes(s.id))) {
        tips.push('🧥 防风冲锋衣(雪山防寒)');
      }
      tips.push('🕶️ 墨镜防晒(高原强紫外线)');
      tips.push('📸 相机');
    } else if (dest.id === 'japan') {
      if (itinerary.some((s) => s.id === 'jp_fuji' || s.id === 'jp_hakone')) tips.push('🧥 防风外套(富士山早晚凉)');
      tips.push('📸 相机');
      tips.push('🔌 充电宝');
    } else {
      const hasAir = itinerary.some((s) => s.id === 'day2_balloon' || s.id === 'day4_paragliding');
      const hasSea = itinerary.some((s) => s.id === 'day5_d400_kas' || s.id === 'day5b_kekova');
      if (hasAir) tips.push('🧥 防风冲锋衣(高空必备)');
      if (hasSea) tips.push('🤿 浮潜面镜(果冻海彩蛋)');
      tips.push('📸 相机');
    }

    const pinsMap = (dest.mapData && dest.mapData.pinsByStopId) || {};
    const activePins = itinerary
      .filter((s) => pinsMap[s.id])
      .map((s, idx, arr) => {
        const base = pinsMap[s.id];
        const nextStop = arr[idx + 1];
        const nextLeg = nextStop ? getLegInfo(dest, s, nextStop) : null;
        return {
          id: s.id,
          idx: idx + 1,
          name: base.name,
          day: `第${idx + 1}站`,
          tag: base.tag,
          x: base.x,
          y: base.y,
          labelPos: base.labelPos,
          nextKm: nextLeg ? `${nextLeg.km}km · ${nextLeg.hours}h` : '',
          nextLegKm: nextLeg ? nextLeg.km : 0,
          nextLegHours: nextLeg ? nextLeg.hours : 0,
        };
      });

    const themeName = activePreset ? formatThemeName(activePreset.name) : `自由拼线 · ${stopCount} 站`;

    return {
      presetId: activePreset ? activePreset.id : 'custom',
      presetName: themeName,
      stopCount,
      days: stopCount,
      recommendedMinDays: rec.minDays,
      recommendedMaxDays: rec.maxDays,
      recommendedTime: rec.label,
      durationLabel: `${stopCount} 站自由行`,
      totalKm,
      totalHours,
      totalHoursLabel: formatHours(totalHours),
      paceLabel: rec.pace,
      budgetLabel,
      packingHint: `去往这 ${stopCount} 个心愿地（${rec.label}）建议优先装入：${tips.join('、')}`,
      routeStops: itinerary.map((s) => s.shortName),
      itinerary,
      activePins,
    };
  }

  return { buildPlan, getLegInfo, formatThemeName };
})();
