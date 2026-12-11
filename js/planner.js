// ============================================================
// 智能行程规划引擎（支持：预设一键切换 + 自由设置几天几夜 + 真实点对点里程与耗时计算）
// ============================================================

window.TripPlanner = (() => {
  function getLegInfo(dest, fromStop, toStop) {
    if (!fromStop) {
      return { km: 30, hours: 0.5, label: '抵达落地·30km/0.5h' };
    }
    const key = `${fromStop.id}->${toStop.id}`;
    const matrix = dest.legMatrix || {};
    if (matrix[key]) return matrix[key];

    // 兜底按相对坐标估算真实公路里程与车程（约 75km/h 均值）
    const pins = (dest.mapData && dest.mapData.pinsByStopId) || {};
    const p1 = pins[fromStop.id];
    const p2 = pins[toStop.id];
    if (p1 && p2) {
      const approxKm = Math.max(40, Math.round(Math.hypot(p1.x - p2.x, p1.y - p2.y) * 1450 / 10) * 10);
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
      const targetDays = Math.max(dest.minDays || 3, Math.min(dest.maxDays || pool.length, days || dest.defaultDays || 6));
      const matchedPreset = (dest.presets || []).find((p) => p.days === targetDays);
      if (matchedPreset) {
        activePreset = matchedPreset;
        selectedIds = [...matchedPreset.stopIds];
      } else {
        const ranked = [...pool].sort((a, b) => a.recommendedPriority - b.recommendedPriority);
        selectedIds = ranked.slice(0, targetDays).map((s) => s.id);
      }
    }

    // 永远按真实地理顺路顺序排线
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
        legDistanceKm: leg.km,
        legDurationHours: leg.hours,
        legLabel: idx === 0 ? '首站落地' : `${leg.km}km · ${leg.hours}h`,
        kmTarget: cumKm,
        title: `Day ${idx + 1} · ${stop.title}`,
      };
    });

    const totalDays = itinerary.length;
    const nights = Math.max(1, totalDays - 1);
    const totalKm = cumKm;
    const totalHours = Math.round(cumHours * 10) / 10;

    let paceLabel = activePreset ? activePreset.pace : '';
    if (!paceLabel) {
      if (totalDays <= 4) paceLabel = '紧凑特种兵 · 只玩最核心精华';
      else if (totalDays <= 6) paceLabel = '松弛黄金节奏 · 自驾与体验平衡';
      else paceLabel = '全景深度慢游 · 玩透欧亚与地中海';
    }

    const budgetLabel = activePreset
      ? activePreset.budget
      : dest.id === 'yunnan'
        ? `¥${(totalDays * 0.65).toFixed(1)}k~${(totalDays * 1.05).toFixed(1)}k / 人`
        : `¥${(totalDays * 1.4).toFixed(1)}k~${(totalDays * 2.0).toFixed(1)}k / 人`;

    const tips = ['🪪 证照包'];
    if (dest.id === 'yunnan') {
      tips.push('🧥 防风冲锋衣(雪山昼夜温差大)');
      tips.push('🕶️ 墨镜防晒(高原强紫外线)');
      tips.push('📸 相机(日照金山/洱海S弯)');
    } else if (dest.id === 'japan') {
      if (itinerary.some((s) => s.id === 'jp_fuji' || s.id === 'jp_hakone')) tips.push('🧥 防风外套(富士山早晚凉)');
      tips.push('📸 相机(江之电/逆富士)');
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
          day: `Day ${s.day}`,
          tag: base.tag,
          x: base.x,
          y: base.y,
          labelPos: base.labelPos,
          nextKm: nextLeg ? `${nextLeg.km}km · ${nextLeg.hours}h` : '',
          nextLegKm: nextLeg ? nextLeg.km : 0,
          nextLegHours: nextLeg ? nextLeg.hours : 0,
        };
      });

    return {
      presetId: activePreset ? activePreset.id : 'custom',
      presetName: activePreset ? activePreset.name : `✨ 自定义 ${totalDays}天${nights}夜`,
      days: totalDays,
      nights,
      durationLabel: `${totalDays}天${nights}夜`,
      totalKm,
      totalHours,
      totalHoursLabel: formatHours(totalHours),
      paceLabel,
      budgetLabel,
      packingHint: `本次 ${totalDays}天${nights}夜推荐优先装入：${tips.join('、')}`,
      routeStops: itinerary.map((s) => s.shortName),
      itinerary,
      activePins,
    };
  }

  return { buildPlan };
})();
