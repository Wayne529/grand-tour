// ============================================================
// 全球攻略副本注册表（已开放：🇹🇷 土耳其、🇯🇵 日本、🇨🇳 云南、🇮🇸 冰岛、❄️ 北海道、🇵🇭 菲律宾）
// ============================================================

window.DESTINATION_REGISTRY = (() => {
  const COMING_SOON = [];

  function getAll() {
    const order = ['turkey', 'japan', 'yunnan', 'iceland', 'hokkaido', 'philippines'];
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
