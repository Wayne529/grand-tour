// ============================================================
// 全球攻略副本注册表（已开放：🇹🇷 土耳其、🇯🇵 日本、🇨🇳 云南；持续扩展中）
// ============================================================

window.DESTINATION_REGISTRY = (() => {
  const COMING_SOON = [
    {
      id: 'iceland',
      country: '冰岛',
      flag: '🇮🇸',
      name: '冰岛 · 一号公路 7 日极光环岛',
      shortName: '冰岛环岛',
      subtitle: '黑沙滩 · 冰川徒步 · 蓝湖温泉 · 追极光',
      days: 7,
      totalKm: 1330,
      status: 'coming_soon',
      highlights: ['🌌 追极光', '🧊 冰川徒步', '🌋 黄金圈'],
    },
  ];

  function getAll() {
    const order = ['turkey', 'japan', 'yunnan'];
    const playable = order
      .map((id) => window.DESTINATIONS && window.DESTINATIONS[id])
      .filter(Boolean);
    return [...playable, ...COMING_SOON];
  }

  function getById(id) {
    return (window.DESTINATIONS && window.DESTINATIONS[id]) || window.DESTINATIONS.turkey;
  }

  return { getAll, getById };
})();
