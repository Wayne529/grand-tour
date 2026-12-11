// ============================================================
// 《漫游 · Grand Tour》全局车型与分类旅行装备配置
// 装备按优先级分为：essential(必备品) -> supply(补给应急) -> optional(进阶/非必需趣味)
// ============================================================

window.GAME_DATA = (() => {
  // 6 款高质感旅行车经典车漆涂装（支持任意车型自由换色）
  const CAR_PAINTS = [
    { id: 'pine', name: '松林绿', hex: '#3D6B59', accent: '#233D33', trunkBg: 'linear-gradient(180deg, #3D6B59 0%, #264237 100%)' },
    { id: 'nardo', name: '纳多灰', hex: '#8C9298', accent: '#2D3136', trunkBg: 'linear-gradient(180deg, #747B82 0%, #484E54 100%)' },
    { id: 'sand', name: '沙漠卡其', hex: '#C7AE83', accent: '#3B342B', trunkBg: 'linear-gradient(180deg, #A99169 0%, #6D5D42 100%)' },
    { id: 'pearl', name: '冰川白', hex: '#ECE9E1', accent: '#3A3E42', trunkBg: 'linear-gradient(180deg, #CBC7BE 0%, #8A877F 100%)' },
    { id: 'navy', name: '牛仔蓝', hex: '#355A7D', accent: '#1D3347', trunkBg: 'linear-gradient(180deg, #355A7D 0%, #20374D 100%)' },
    { id: 'terracotta', name: '胶片红', hex: '#B85042', accent: '#4D1F19', trunkBg: 'linear-gradient(180deg, #A34538 0%, #61261E 100%)' },
  ];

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
      perkDesc: '自带 2 个 VIP 恒温格（饮品效果翻倍）；拍照/航拍得分 +30%。',
      badge: '✨ 豪华猎装',
    },
  ];

  // 装备分类定义（必备品排在最前，非必需趣味品排在最后）
  const ITEM_GROUPS = [
    { id: 'all', label: '全部装备' },
    { id: 'essential', label: '🔴 必备品' },
    { id: 'supply', label: '🟢 补给应急' },
    { id: 'optional', label: '🟣 进阶趣味' },
  ];

  // 15 件丰富装备（总占地 30 格，所有车型均需围绕必备品做策略取舍）
  const ITEMS = [
    // ==================== 1. 必备品（5件 · 共7格） ====================
    {
      id: 'docs',
      name: '护照与驾照翻译件',
      shortName: '证照包',
      group: 'essential',
      groupLabel: '必备',
      icon: '🪪',
      color: '#C0392B',
      bg: '#FDEDEC',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: false,
      desc: '海外自驾头号必备！保证提车、过检与入住洞穴酒店丝滑顺畅（+100 准备分）。',
    },
    {
      id: 'jacket',
      name: '防风冲锋衣',
      shortName: '冲锋衣',
      group: 'essential',
      groupLabel: '必备',
      icon: '🧥',
      color: '#2E86C1',
      bg: '#EAF4FC',
      shape: [[1, 1]], // 2x1
      roofAllowed: true,
      consumable: false,
      desc: '清晨 5 点热气球与 1969m 滑翔伞高空防风保暖，大幅降低高空乱流干扰！',
    },
    {
      id: 'sunscreen',
      name: '偏光墨镜防晒组',
      shortName: '墨镜防晒',
      group: 'essential',
      groupLabel: '必备',
      icon: '🕶️',
      color: '#D68910',
      bg: '#FEF5E7',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: false,
      desc: '棉花堡白钙化池强反光 & D400 正午海面防晒必备，长途驾驶更省精力。',
    },
    {
      id: 'powerbank',
      name: '欧标插头+充电宝',
      shortName: '欧标电宝',
      group: 'essential',
      groupLabel: '必备',
      icon: '🔌',
      color: '#2E7D32',
      bg: '#E8F5E9',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: false,
      desc: '土耳其采用欧标双圆孔插座！保证手机导航与相机满电不断航。',
    },
    {
      id: 'fuel',
      name: '备用油桶',
      shortName: '油桶',
      group: 'essential',
      groupLabel: '必备',
      icon: '⛽',
      color: '#E05A47',
      bg: '#FDECE9',
      shape: [
        [1],
        [1],
      ], // 1x2
      roofAllowed: true,
      consumable: true,
      desc: '安纳托利亚高原长途转场安心备油，随时点击补油 +38%。',
      useEffect: { fuel: 38 },
    },

    // ==================== 2. 补给与应急（5件 · 共8格） ====================
    {
      id: 'tea',
      name: '土耳其红茶杯',
      shortName: '红茶杯',
      group: 'supply',
      groupLabel: '补给',
      icon: '🫖',
      color: '#B94A3E',
      bg: '#FCECEB',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      desc: '随时来一杯当地热红茶！恢复精力 +25、心情 +18。',
      useEffect: { energy: 25, mood: 18 },
    },
    {
      id: 'soda',
      name: '街头现榨石榴汁',
      shortName: '石榴汁',
      group: 'supply',
      groupLabel: '补给',
      icon: '🧃',
      color: '#C0392B',
      bg: '#FDEDEC',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      desc: '土耳其街头灵魂饮品！随时饮用恢复心情 +28、精力 +10。',
      useEffect: { mood: 28, energy: 10 },
    },
    {
      id: 'snacks',
      name: '土耳其猫鱼干',
      shortName: '小鱼干',
      group: 'supply',
      groupLabel: '补给',
      icon: '🐟',
      color: '#D9822B',
      bg: '#FDF3E7',
      shape: [[1]], // 1x1
      roofAllowed: false,
      consumable: true,
      desc: '在卡什猫城解锁隐藏撸猫明信片，也可随时喂投恢复心情 +20。',
      useEffect: { mood: 20 },
    },
    {
      id: 'medkit',
      name: '晕车药应急药盒',
      shortName: '应急药盒',
      group: 'supply',
      groupLabel: '应急',
      icon: '🩹',
      color: '#16A085',
      bg: '#E8F8F5',
      shape: [[1, 1]], // 2x1
      roofAllowed: false,
      consumable: true,
      desc: 'D400 连续弯道或滑翔伞失重后舒缓神器，恢复精力 +26、心情 +16。',
      useEffect: { energy: 26, mood: 16 },
    },
    {
      id: 'wrench',
      name: '随车工具包',
      shortName: '工具包',
      group: 'supply',
      groupLabel: '应急',
      icon: '🔧',
      color: '#5B7083',
      bg: '#EDF2F7',
      shape: [
        [1, 0],
        [1, 1],
      ], // L型 3格
      roofAllowed: false,
      consumable: false,
      desc: '长途越野安心保障，减少烂路油耗与磨损，额外 +60 安全分。',
    },

    // ==================== 3. 进阶趣味 / 非必需品（5件 · 共15格） ====================
    {
      id: 'camera',
      name: '运动/拍立得相机',
      shortName: '相机',
      group: 'optional',
      groupLabel: '出片',
      icon: '📸',
      color: '#3D6B59',
      bg: '#E8F3EE',
      shape: [[1, 1]], // 2x1
      roofAllowed: false,
      consumable: false,
      desc: '非必需但超值！解锁棉花堡、D400 稀有明信片，热气球/滑翔伞额外 +25% 分。',
    },
    {
      id: 'snorkel',
      name: '地中海浮潜面镜',
      shortName: '浮潜镜',
      group: 'optional',
      groupLabel: '趣味',
      icon: '🤿',
      color: '#2980B9',
      bg: '#EBF5FB',
      shape: [[1, 1]], // 2x1
      roofAllowed: true,
      consumable: false,
      desc: '非必需玩法：在 D400 卡普塔什果冻海滩解锁「玻璃海浮潜」隐藏明信片！',
    },
    {
      id: 'drone',
      name: '折叠航拍无人机',
      shortName: '无人机',
      group: 'optional',
      groupLabel: '进阶',
      icon: '🚁',
      color: '#6C5CE7',
      bg: '#F2EFFE',
      shape: [
        [1, 1],
        [1, 1],
      ], // 2x2 4格
      roofAllowed: true,
      consumable: false,
      desc: '大件高回报！在玫瑰谷/图兹湖/D400 自动触发上帝视角航拍加分与彩蛋！',
    },
    {
      id: 'tent',
      name: '蛋卷露营套装',
      shortName: '露营帐',
      group: 'optional',
      groupLabel: '趣味',
      icon: '⛺',
      color: '#4F7759',
      bg: '#EAF3EC',
      shape: [
        [1, 1],
        [1, 1],
      ], // 2x2 4格
      roofAllowed: true,
      consumable: false,
      desc: '大件露营装备（放车顶最省空间），在图兹湖畔解锁瓦罐露营下午茶！',
    },
    {
      id: 'guitar',
      name: '旅行小吉他',
      shortName: '小吉他',
      group: 'optional',
      groupLabel: '趣味',
      icon: '🎸',
      color: '#C97B4B',
      bg: '#FBF0E8',
      shape: [[1, 1, 1]], // 3x1 3格
      roofAllowed: true,
      consumable: false,
      desc: '文艺氛围担当（适合塞车顶箱），在安塔利亚罗马古港触发日落弹唱彩蛋！',
    },
  ];

  function getCarSVG(carId, hasRoofBox = true, customPaint = null) {
    const car = CARS.find((c) => c.id === carId) || CARS[0];
    const body = customPaint ? customPaint.hex : car.color;
    const trim = customPaint ? customPaint.accent : car.accent;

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

  return { CARS, CAR_PAINTS, ITEM_GROUPS, ITEMS, getCarSVG };
})();
