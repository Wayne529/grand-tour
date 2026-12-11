// ============================================================
// 全球攻略副本注册表（支持未来无缝扩展更多国家与自驾路线）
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
    {
      id: 'hokkaido',
      country: '日本·北海道',
      flag: '🇯🇵',
      name: '北海道 · 道东雪国 5 日慢行',
      shortName: '北海道雪国',
      subtitle: '美瑛雪原 · 阿寒湖温泉 · 破冰船',
      days: 5,
      totalKm: 680,
      status: 'coming_soon',
      highlights: ['❄️ 雪地四驱', '♨️ 露天雪见温泉', '🍜 札幌拉面'],
    },
  ];

  function getAll() {
    const playable = Object.values(window.DESTINATIONS || {});
    return [...playable, ...COMING_SOON];
  }

  function getById(id) {
    return (window.DESTINATIONS && window.DESTINATIONS[id]) || window.DESTINATIONS.turkey;
  }

  return { getAll, getById };
})();
