// ============================================================
// 《慢行！阿豚环游记》全局车型与旅行装备配置
// ============================================================

window.GAME_DATA = (() => {
  // 4 款四驱旅行车（瓦罐车）
  const CARS = [
    {
      id: 'nordic',
      name: '北欧极光',
      subtitle: '跨界四驱旅行车 · 沃尔沃 V90 CC 风',
      tag: '长途稳健',
      color: '#3D6B59',
      accent: '#233D33',
      roofType: 'box',
      trunkCols: 5,
      trunkRows: 4,
      roofCols: 4,
      vipCells: [],
      stats: { fuelMax: 100, energyMax: 100, moodMax: 100, awdFuelCost: 6 },
      perkTitle: '北欧安全感',
      perkDesc: '长途高速/湿滑路况精力与心情损耗减半；小憩回血 +20%。',
      badge: '🌲 全天候四驱',
    },
    {
      id: 'quattro',
      name: '四环猎手',
      subtitle: '运动四驱瓦罐 · 奥迪 A6 Allroad 风',
      tag: '弯道抓地',
      color: '#8C9298',
      accent: '#2D3136',
      roofType: 'aero',
      trunkCols: 4,
      trunkRows: 4,
      roofCols: 4,
      vipCells: [],
      stats: { fuelMax: 95, energyMax: 100, moodMax: 100, awdFuelCost: 9 },
      perkTitle: '壁虎抓地力',
      perkDesc: '玫瑰谷越野、D400 沿海盘山弯道可解锁「四驱硬过」专属高光！',
      badge: '⚡ 性能四驱',
    },
    {
      id: 'wilderness',
      name: '山野行者',
      subtitle: '硬派露营瓦罐 · 斯巴鲁傲虎风',
      tag: '烂路之王',
      color: '#C7AE83',
      accent: '#302D29',
      roofType: 'basket',
      trunkCols: 4,
      trunkRows: 4,
      roofCols: 3,
      vipCells: [],
      stats: { fuelMax: 110, energyMax: 105, moodMax: 95, awdFuelCost: 4 },
      perkTitle: '低速四驱蠕行',
      perkDesc: '土路/非铺装峡谷省油 60%，玫瑰谷越野直接解锁隐藏大片！',
      badge: '⛰️ 越野四驱',
    },
    {
      id: 'shootingbrake',
      name: '银翼猎装',
      subtitle: '豪华猎装四驱 · 保时捷/奔驰猎装风',
      tag: '出片利器',
      color: '#BFC7CE',
      accent: '#343A40',
      roofType: 'none',
      trunkCols: 4,
      trunkRows: 4,
      roofCols: 0,
      vipCells: [
        [0, 3],
        [1, 3],
      ],
      stats: { fuelMax: 100, energyMax: 100, moodMax: 110, awdFuelCost: 7 },
      perkTitle: '优雅旅人',
      perkDesc: '自带 2 个 VIP 恒温格（饮品效果翻倍）；热气球/滑翔伞拍照分 +30%。',
      badge: '✨ 豪华猎装',
    },
  ];

  // 可装入后备箱/车顶箱的旅行装备（结合土耳其真实自驾与高空项目需求）
  const ITEMS = [
    {
      id: 'jacket',
      name: '防风冲锋衣',
      icon: '🧥',
      color: '#2E86C1',
      bg: '#EAF4FC',
      shape: [[1, 1]], // 2x1
      roofAllowed: true,
      consumable: false,
      category: 'gear',
      desc: '攻略必备！凌晨 5 点热气球 & 1969m 滑翔伞防风保暖，大幅提升稳定性。',
    },
    {
      id: 'camera',
      name: '运动/拍立得相机',
      icon: '📸',
      color: '#3D6B59',
      bg: '#E8F3EE',
      shape: [[1, 1]], // 2x1
      roofAllowed: false,
      consumable: false,
      category: 'photo',
      desc: '热气球、棉花堡、滑翔伞与 D400 公路核心出片神器，触发稀有明信片！',
    },
    {
      id: 'fuel',
      name: '备用油桶',
      icon: '⛽',
      color: '#E05A47',
      bg: '#FDECE9',
      shape: [
        [1],
        [1],
      ], // 1x2
      roofAllowed: true,
      consumable: true,
      category: 'utility',
      desc: '安纳托利亚高原长途转场必备，随时补油 +38%。',
      useEffect: { fuel: 38 },
    },
    {
      id: 'tea',
      name: '土耳其红茶杯',
      icon: '🫖',
      color: '#B94A3E',
      bg: '#FCECEB',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      category: 'food',
      desc: '随时来一杯热红茶！恢复精力 +25、心情 +18。',
      useEffect: { energy: 25, mood: 18 },
    },
    {
      id: 'soda',
      name: '冰石榴汁',
      icon: '🧃',
      color: '#C0392B',
      bg: '#FDEDEC',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      category: 'food',
      desc: '土耳其街头现榨石榴汁！瞬间恢复心情 +28、精力 +10。',
      useEffect: { mood: 28, energy: 10 },
    },
    {
      id: 'snacks',
      name: '土耳其猫鱼干',
      icon: '🐟',
      color: '#D9822B',
      bg: '#FDF3E7',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      category: 'food',
      desc: '土耳其遍地喵星人！在卡什小镇喂猫解锁隐藏明信片，或随时 +20 心情。',
      useEffect: { mood: 20 },
    },
    {
      id: 'tent',
      name: '蛋卷露营套装',
      icon: '⛺',
      color: '#4F7759',
      bg: '#EAF3EC',
      shape: [
        [1, 1],
        [1, 1],
      ], // 2x2
      roofAllowed: true,
      consumable: false,
      category: 'camp',
      desc: '放车顶箱最省空间！在图兹湖盐湖畔解锁瓦罐露营下午茶彩蛋。',
    },
    {
      id: 'guitar',
      name: '旅行小吉他',
      icon: '🎸',
      color: '#C97B4B',
      bg: '#FBF0E8',
      shape: [[1, 1, 1]], // 3x1
      roofAllowed: true,
      consumable: false,
      category: 'fun',
      desc: '长条装备适合塞车顶箱！安塔利亚罗马古港收官触发音乐彩蛋。',
    },
    {
      id: 'wrench',
      name: '随车工具包',
      icon: '🔧',
      color: '#5B7083',
      bg: '#EDF2F7',
      shape: [
        [1, 0],
        [1, 1],
      ], // L型
      roofAllowed: false,
      consumable: false,
      category: 'tool',
      desc: '自驾安心保障，减少长途车辆磨损并增加旅途安全分。',
    },
  ];

  // 各车型内联 SVG
  function getCarSVG(carId, hasRoofBox = true) {
    const car = CARS.find((c) => c.id === carId) || CARS[0];
    const body = car.color;
    const trim = car.accent;

    let roofSvg = '';
    if (hasRoofBox) {
      if (car.roofType === 'box') {
        roofSvg = `
          <rect x="64" y="25" width="4" height="7" fill="#2c3539"/>
          <rect x="116" y="25" width="4" height="7" fill="#2c3539"/>
          <path d="M52 24 C60 14, 122 14, 134 22 C136 25, 130 27, 56 27 C50 27, 49 25, 52 24 Z" fill="#262B2E" stroke="#181C1E" stroke-width="1.5"/>
          <path d="M62 20 C82 17, 108 17, 124 21" stroke="#4D565C" stroke-width="1.5" fill="none" stroke-linecap="round"/>
        `;
      } else if (car.roofType === 'aero') {
        roofSvg = `
          <rect x="68" y="26" width="4" height="6" fill="#2c3539"/>
          <rect x="116" y="26" width="4" height="6" fill="#2c3539"/>
          <path d="M60 26 L128 26" stroke="#262B2E" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M74 23 L112 23" stroke="#E05A47" stroke-width="2.2" stroke-linecap="round"/>
        `;
      } else if (car.roofType === 'basket') {
        roofSvg = `
          <rect x="58" y="18" width="66" height="11" rx="2" fill="none" stroke="#262B2E" stroke-width="2.2"/>
          <rect x="64" y="13" width="34" height="10" rx="4" fill="#6F8C72" stroke="#2D3D30" stroke-width="1.2"/>
          <rect x="102" y="12" width="16" height="12" rx="2" fill="#E05A47" stroke="#7A251B" stroke-width="1.2"/>
        `;
      }
    }

    const isWilderness = car.id === 'wilderness';
    const isLuxury = car.id === 'shootingbrake';
    const liftY = isWilderness ? -3 : 0;

    return `
      <svg viewBox="0 0 200 96" class="wagon-svg" xmlns="http://www.w3.org/2000/svg">
        <ellipse cx="100" cy="84" rx="76" ry="6" fill="rgba(45,42,38,0.16)"/>
        <g transform="translate(0, ${liftY})">
          ${roofSvg}
          <path d="${
            isLuxury
              ? 'M24 64 L26 48 C30 37, 46 31, 68 30 L118 30 C134 30, 146 38, 156 46 L176 50 C183 52, 186 58, 185 66 L178 72 L24 72 Z'
              : 'M22 64 L26 42 C29 33, 38 30, 56 30 L122 30 C134 30, 144 39, 152 46 L176 49 C183 51, 186 58, 185 66 L178 72 L24 72 Z'
          }" fill="${body}" stroke="${trim}" stroke-width="2" stroke-linejoin="round"/>
          <path d="${
            isLuxury
              ? 'M38 46 C42 38, 52 34, 68 34 L116 34 C128 34, 138 40, 145 46 Z'
              : 'M34 46 L38 35 C41 34, 50 34, 60 34 L118 34 C128 34, 137 40, 144 46 Z'
          }" fill="#DCEEF2" stroke="${trim}" stroke-width="1.6"/>
          <line x1="68" y1="34" x2="66" y2="46" stroke="${trim}" stroke-width="2.2"/>
          <line x1="104" y1="34" x2="103" y2="46" stroke="${trim}" stroke-width="2.2"/>
          <g transform="translate(114, 36)">
            <ellipse cx="9" cy="8" rx="7" ry="6" fill="#B57C4C"/>
            <circle cx="11" cy="6" r="2.2" fill="#232323"/>
            <circle cx="15" cy="6" r="2.2" fill="#232323"/>
            <line x1="12" y1="6" x2="14" y2="6" stroke="#232323" stroke-width="1"/>
            <circle cx="9" cy="1" r="2.3" fill="#F2994A"/>
          </g>
          <g transform="translate(76, 38)">
            <circle cx="6" cy="5" r="4.5" fill="#F2994A"/>
            <polygon points="2,2 4,-1 6,2" fill="#F2994A"/>
            <polygon points="6,2 8,-1 10,2" fill="#F2994A"/>
            <circle cx="7.5" cy="4.5" r="0.8" fill="#232323"/>
          </g>
          <ellipse cx="141" cy="47" rx="4.5" ry="2.8" fill="${car.id === 'quattro' ? '#E8ECEF' : body}" stroke="${trim}" stroke-width="1.2"/>
          <path d="M174 52 L184 53 L184 58 L175 58 Z" fill="#FFFDF5" stroke="${trim}" stroke-width="1.2"/>
          <line x1="176" y1="55" x2="183" y2="55" stroke="#F6C85F" stroke-width="1.6"/>
          <path d="M23 49 L29 49 L28 58 L22 58 Z" fill="#E05A47" stroke="${trim}" stroke-width="1"/>
          <path d="M24 68 L178 68 L176 72 L25 72 Z" fill="${trim}"/>
          ${isWilderness ? '<rect x="178" y="65" width="7" height="3.5" rx="1.5" fill="#F2994A"/>' : ''}
          <path d="M39 72 A15 15 0 0 1 69 72" fill="${trim}"/>
          <path d="M135 72 A15 15 0 0 1 165 72" fill="${trim}"/>
          <circle cx="54" cy="72" r="12" fill="#262A2C" stroke="#161819" stroke-width="1.5"/>
          <circle cx="54" cy="72" r="7" fill="#D5DCE0"/>
          <circle cx="54" cy="72" r="2.2" fill="#495057"/>
          <circle cx="150" cy="72" r="12" fill="#262A2C" stroke="#161819" stroke-width="1.5"/>
          <circle cx="150" cy="72" r="7" fill="#D5DCE0"/>
          <circle cx="150" cy="72" r="2.2" fill="#495057"/>
        </g>
      </svg>
    `;
  }

  return { CARS, ITEMS, getCarSVG };
})();
