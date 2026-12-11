// ============================================================
// 全球攻略副本注册表（已开放：🇹🇷 土耳其、🇯🇵 日本；持续扩展中）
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
    {
      id: 'sichuan',
      country: '中国·川西',
      flag: '🇨🇳',
      name: '川西 · 318 雪山秘境 5 日自驾',
      shortName: '川西秘境',
      subtitle: '折多山 · 鱼子西日照金山 · 稻城亚丁',
      days: 5,
      totalKm: 1120,
      status: 'coming_soon',
      highlights: ['🏔️ 日照金山', '⛺ 高原露营', '🛣️ 天路十八弯'],
    },
  ];

  function getAll() {
    const order = ['turkey', 'japan'];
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
