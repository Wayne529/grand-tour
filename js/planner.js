// ============================================================
// 智能行程规划引擎（支持：预设一键切换 + 自由设置几天几夜 + 景点自由勾选与自动顺路排序）
// ============================================================

window.TripPlanner = (() => {
  /**
   * 根据目的地、目标天数或自定义勾选的 stopIds 生成完整可玩行程计划
   */
  function buildPlan(dest, { presetId = null, days = null, customStopIds = null } = {}) {
    const pool = dest.itineraryPool || [];
    let selectedIds = [];
    let activePreset = null;

    if (customStopIds && customStopIds.length > 0) {
      selectedIds = [...new Set(customStopIds)].filter((id) => pool.some((s) => s.id === id));
      // 检查是否正好命中某个预设
      activePreset = (dest.presets || []).find(
        (p) => p.stopIds.length === selectedIds.length && p.stopIds.every((id) => selectedIds.includes(id))
      ) || null;
    } else if (presetId) {
      activePreset = (dest.presets || []).find((p) => p.id === presetId) || dest.presets[1] || dest.presets[0];
      selectedIds = [...activePreset.stopIds];
    } else {
      // 根据用户选择的「几天几夜」自动按推荐优先级挑选最合理的 N 站！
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

    // 永远按真实地理顺路顺序（geoOrder）排线，避免走回头路！
    const orderedStops = pool
      .filter((s) => selectedIds.includes(s.id))
      .sort((a, b) => a.geoOrder - b.geoOrder);

    // 重新动态编排 Day 1 ~ Day N 与累计里程
    let cumKm = 0;
    const itinerary = orderedStops.map((stop, idx) => {
      cumKm += stop.legKm || 120;
      return {
        ...stop,
        day: idx + 1,
        kmTarget: cumKm,
        title: `Day ${idx + 1} · ${stop.title}`,
      };
    });

    const totalDays = itinerary.length;
    const nights = Math.max(1, totalDays - 1);
    const totalKm = cumKm;

    // 根据天数自动估算节奏和预算
    let paceLabel = activePreset ? activePreset.pace : '';
    if (!paceLabel) {
      if (totalDays <= 4) paceLabel = '紧凑特种兵 · 只玩最核心精华';
      else if (totalDays <= 6) paceLabel = '松弛黄金节奏 · 自驾与体验平衡';
      else paceLabel = '全景深度慢游 · 玩透欧亚与地中海';
    }

    const budgetLabel = activePreset
      ? activePreset.budget
      : `¥${(totalDays * 1.4).toFixed(1)}k~${(totalDays * 2.0).toFixed(1)}k / 人`;

    // 根据选中景点生成动态装箱建议
    const hasAir = itinerary.some((s) => s.id === 'day2_balloon' || s.id === 'day4_paragliding');
    const hasSea = itinerary.some((s) => s.id === 'day5_d400_kas' || s.id === 'day5b_kekova');
    const tips = ['🪪 证照包'];
    if (hasAir) tips.push('🧥 防风冲锋衣(高空必备)');
    if (hasSea) tips.push('🤿 浮潜面镜(果冻海彩蛋)');
    tips.push('📸 相机');

    // 动态生成仅包含本次选中站点的手绘地图 Pin 列表
    const pinsMap = (dest.mapData && dest.mapData.pinsByStopId) || {};
    const activePins = itinerary
      .filter((s) => pinsMap[s.id])
      .map((s, idx, arr) => {
        const base = pinsMap[s.id];
        const nextStop = arr[idx + 1];
        return {
          id: s.id,
          idx: idx + 1,
          name: base.name,
          day: `Day ${s.day}`,
          tag: base.tag,
          x: base.x,
          y: base.y,
          labelPos: base.labelPos,
          nextKm: nextStop ? `${nextStop.legKm}km` : '',
        };
      });

    return {
      presetId: activePreset ? activePreset.id : 'custom',
      presetName: activePreset ? activePreset.name : `✨ 自定义 ${totalDays}天${nights}夜`,
      days: totalDays,
      nights,
      durationLabel: `${totalDays}天${nights}夜`,
      totalKm,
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
