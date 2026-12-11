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

  // 6 位可选旅行主角：动物旅伴（卡皮巴拉 / 大熊猫 / 元气柴犬）+ 人类旅伴（程序员 / 时尚运动男 / 胶片旅拍女）
  const CHARACTER_CATEGORIES = [
    { id: 'all', label: '全部主角' },
    { id: 'animal', label: '🐾 动物类' },
    { id: 'human', label: '🧑 人类' },
  ];

  const CHARACTERS = [
    {
      id: 'capybara',
      name: '卡皮巴拉',
      nickname: '松弛豚大侠',
      category: 'animal',
      categoryLabel: '动物',
      tag: '情绪稳定',
      icon: '🍊',
      bg: '#F7E7CE',
      accent: '#8C5A32',
      handColor: '#B57C4C',
      sleeveColor: '#3D6B59',
      perkText: '天生松弛 · 心情损耗 -15%',
    },
    {
      id: 'panda',
      name: '大熊猫',
      nickname: '滚滚竹林侠',
      category: 'animal',
      categoryLabel: '动物',
      tag: '国宝萌主',
      icon: '🐼',
      bg: '#E4F3EA',
      accent: '#23282D',
      handColor: '#2B3036',
      sleeveColor: '#FFFDF8',
      perkText: '干饭回血 · 补给额外 +5🔋',
    },
    {
      id: 'shiba',
      name: '元气柴犬',
      nickname: '探路阿柴',
      category: 'animal',
      categoryLabel: '动物',
      tag: '探路先锋',
      icon: '🐕',
      bg: '#FDEED7',
      accent: '#C97A2B',
      handColor: '#DF9342',
      sleeveColor: '#D94B3D',
      perkText: '好奇满分 · 奇遇打卡 +8%分',
    },
    {
      id: 'coder',
      name: '程序员',
      nickname: '全栈极客',
      category: 'human',
      categoryLabel: '人类',
      tag: '硬核规划',
      icon: '💻',
      bg: '#E3EDF7',
      accent: '#2C4A6E',
      handColor: '#F5CFB3',
      sleeveColor: '#2F4D6D',
      perkText: '路线最优 · 长途省油 +8%',
    },
    {
      id: 'athlete',
      name: '时尚运动男',
      nickname: '机能型男',
      category: 'human',
      categoryLabel: '人类',
      tag: '户外潮搭',
      icon: '🕶️',
      bg: '#DCECEB',
      accent: '#24313A',
      handColor: '#F0C09B',
      sleeveColor: '#F5F2EB',
      perkText: '体能拉满 · 户外项目 +8😊',
    },
    {
      id: 'film_girl',
      name: '胶片旅拍女',
      nickname: '胶片漫游家',
      category: 'human',
      categoryLabel: '人类',
      tag: '出片达人',
      icon: '📷',
      bg: '#FCECEB',
      accent: '#B04D45',
      handColor: '#FAD9C1',
      sleeveColor: '#E69A8D',
      perkText: '黄金构图 · 拍照评分 +10%',
    },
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

  // 6 款主角高清矢量头像 SVG（用于首页主角选择卡、HUD 徽章）
  function getCharacterSVG(charId) {
    const c = CHARACTERS.find((item) => item.id === charId) || CHARACTERS[0];
    let inner = '';
    if (c.id === 'capybara') {
      inner = `
        <path d="M20 76 C22 61, 32 56, 44 56 C56 56, 66 61, 68 76 Z" fill="#3D6B59"/>
        <path d="M33 58 L44 65 L55 58 L51 66 L37 66 Z" fill="#E05A47"/>
        <circle cx="28" cy="30" r="6.5" fill="#9A653A" stroke="#5C3A1E" stroke-width="1.5"/>
        <circle cx="60" cy="30" r="6.5" fill="#9A653A" stroke="#5C3A1E" stroke-width="1.5"/>
        <ellipse cx="44" cy="43" rx="22" ry="18" fill="#B57C4C" stroke="#5C3A1E" stroke-width="1.8"/>
        <ellipse cx="44" cy="48" rx="12" ry="8" fill="#9B663B"/>
        <line x1="31" y1="40" x2="37" y2="40" stroke="#2B1C10" stroke-width="2.4" stroke-linecap="round"/>
        <line x1="51" y1="40" x2="57" y2="40" stroke="#2B1C10" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="41" cy="47" rx="1.6" ry="2.2" fill="#2B1C10"/>
        <ellipse cx="47" cy="47" rx="1.6" ry="2.2" fill="#2B1C10"/>
        <path d="M40 52 Q44 55 48 52" fill="none" stroke="#2B1C10" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="44" cy="21" r="6.8" fill="#F2994A" stroke="#B45D18" stroke-width="1.3"/>
        <path d="M44 14 Q49 11 51 15 Q47 17 44 15 Z" fill="#4E9A51"/>
      `;
    } else if (c.id === 'panda') {
      inner = `
        <path d="M20 76 C22 61, 32 56, 44 56 C56 56, 66 61, 68 76 Z" fill="#262A2E"/>
        <path d="M31 58 Q44 65 57 58 L54 66 Q44 71 34 66 Z" fill="#E05A47"/>
        <circle cx="26" cy="27" r="8" fill="#232629"/>
        <circle cx="62" cy="27" r="8" fill="#232629"/>
        <path d="M62 20 Q72 14 70 25 Q64 25 62 20 Z" fill="#52A869" stroke="#2E6B3E" stroke-width="1"/>
        <ellipse cx="44" cy="43" rx="22" ry="18.5" fill="#FFFDF8" stroke="#232629" stroke-width="1.8"/>
        <ellipse cx="34" cy="42" rx="6.5" ry="5.2" transform="rotate(-18 34 42)" fill="#232629"/>
        <ellipse cx="54" cy="42" rx="6.5" ry="5.2" transform="rotate(18 54 42)" fill="#232629"/>
        <circle cx="35" cy="41" r="1.8" fill="#FFFDF8"/>
        <circle cx="53" cy="41" r="1.8" fill="#FFFDF8"/>
        <ellipse cx="44" cy="48" rx="3.4" ry="2.3" fill="#232629"/>
        <path d="M40 52 Q44 55 48 52" fill="none" stroke="#232629" stroke-width="1.6" stroke-linecap="round"/>
        <circle cx="29" cy="49" r="3" fill="#F4A5AE" opacity="0.7"/>
        <circle cx="59" cy="49" r="3" fill="#F4A5AE" opacity="0.7"/>
      `;
    } else if (c.id === 'shiba') {
      inner = `
        <path d="M20 76 C22 61, 32 56, 44 56 C56 56, 66 61, 68 76 Z" fill="#DF9342"/>
        <path d="M29 57 L44 69 L59 57 Z" fill="#D94B3D"/>
        <circle cx="44" cy="63" r="2.2" fill="#FFFDF8"/>
        <polygon points="24,35 22,16 36,27" fill="#DF9342" stroke="#8C4E19" stroke-width="1.5" stroke-linejoin="round"/>
        <polygon points="64,35 66,16 52,27" fill="#DF9342" stroke="#8C4E19" stroke-width="1.5" stroke-linejoin="round"/>
        <polygon points="26,32 25,21 33,28" fill="#FCE5C8"/>
        <polygon points="62,32 63,21 55,28" fill="#FCE5C8"/>
        <ellipse cx="44" cy="43" rx="22" ry="18" fill="#DF9342" stroke="#8C4E19" stroke-width="1.6"/>
        <path d="M23 45 Q33 38 44 43 Q55 38 65 45 C64 56 55 61 44 61 C33 61 24 56 23 45 Z" fill="#FFF5E4"/>
        <circle cx="36" cy="34" r="2.3" fill="#FFF5E4"/>
        <circle cx="52" cy="34" r="2.3" fill="#FFF5E4"/>
        <circle cx="35" cy="41" r="2.4" fill="#232323"/>
        <circle cx="53" cy="41" r="2.4" fill="#232323"/>
        <ellipse cx="44" cy="47" rx="3.4" ry="2.4" fill="#232323"/>
        <path d="M39 51 Q44 55 49 51" fill="none" stroke="#232323" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M42 53 Q44 59 46 53 Z" fill="#F2798F"/>
      `;
    } else if (c.id === 'coder') {
      inner = `
        <path d="M18 76 C20 59, 31 55, 44 55 C57 55, 68 59, 70 76 Z" fill="#2F4D6D"/>
        <path d="M25 58 L25 76 M36 56 L36 76 M52 56 L52 76 M63 58 L63 76" stroke="#4D7A67" stroke-width="2.2" opacity="0.7"/>
        <path d="M20 65 L68 65 M20 72 L68 72" stroke="#1E3247" stroke-width="2" opacity="0.65"/>
        <path d="M36 56 L44 67 L52 56 Z" fill="#1F2429"/>
        <rect x="27" y="55" width="7" height="10" rx="3.5" fill="#BFC7CE" stroke="#3A424A" stroke-width="1.3"/>
        <rect x="54" y="55" width="7" height="10" rx="3.5" fill="#BFC7CE" stroke="#3A424A" stroke-width="1.3"/>
        <circle cx="44" cy="39" r="17" fill="#F5CFB3" stroke="#9E7354" stroke-width="1.4"/>
        <path d="M26 37 C26 20, 40 16, 48 18 C58 19, 63 26, 62 37 C58 29, 52 27, 45 28 C37 26, 30 29, 26 37 Z" fill="#252A30"/>
        <path d="M40 18 L43 13 L47 18" fill="#252A30"/>
        <rect x="30" y="36" width="11.5" height="8.5" rx="2.5" fill="rgba(255,255,255,0.45)" stroke="#1E242B" stroke-width="2"/>
        <rect x="46.5" y="36" width="11.5" height="8.5" rx="2.5" fill="rgba(255,255,255,0.45)" stroke="#1E242B" stroke-width="2"/>
        <line x1="41.5" y1="40" x2="46.5" y2="40" stroke="#1E242B" stroke-width="2"/>
        <circle cx="36" cy="40.5" r="1.7" fill="#1E242B"/>
        <circle cx="52" cy="40.5" r="1.7" fill="#1E242B"/>
        <path d="M39 49 Q44 52 49 49" fill="none" stroke="#6E4A35" stroke-width="1.6" stroke-linecap="round"/>
      `;
    } else if (c.id === 'athlete') {
      inner = `
        <!-- 宽肩 Gorpcore 拼色机能冲锋衣（米白 + 石墨灰 + 落日橙拉链） -->
        <path d="M14 78 C16 61, 27 55, 44 55 C61 55, 72 61, 74 78 Z" fill="#F5F2EB" stroke="#252D35" stroke-width="1.3"/>
        <path d="M14 78 C16 62, 24 57, 32 56 L30 78 Z" fill="#252D35"/>
        <path d="M74 78 C72 62, 64 57, 56 56 L58 78 Z" fill="#252D35"/>
        <!-- 立领与半开拉链 -->
        <path d="M35 53 L44 59 L53 53 L52 62 L44 65 L36 62 Z" fill="#252D35"/>
        <line x1="44" y1="59" x2="44" y2="75" stroke="#E86A33" stroke-width="2.3" stroke-linecap="round"/>
        <!-- 户外斜挎机能胸包肩带 -->
        <path d="M27 57 L59 78" stroke="#1E252C" stroke-width="5.2" stroke-linecap="round"/>
        <rect x="40" y="64" width="6.5" height="4.5" rx="1.2" transform="rotate(33 43 66)" fill="#E86A33"/>
        <!-- 胸前极简山峰徽标 -->
        <path d="M51 66 L54 62 L57 66 Z" fill="#252D35" opacity="0.75"/>
        <!-- 脖颈与双耳（含无线运动耳机细节） -->
        <rect x="39.5" y="48" width="9" height="9" rx="3" fill="#E3AE87"/>
        <ellipse cx="28.5" cy="39" rx="3.2" ry="4.5" fill="#EBB991" stroke="#A6744E" stroke-width="1"/>
        <ellipse cx="59.5" cy="39" rx="3.2" ry="4.5" fill="#EBB991" stroke="#A6744E" stroke-width="1"/>
        <circle cx="59.5" cy="40.5" r="1.5" fill="#FFFDF8"/>
        <!-- 立体下颌线型男脸型 -->
        <path d="M29.5 34 C29.5 22, 58.5 22, 58.5 34 C58.5 44, 52.5 52, 44 52.5 C35.5 52, 29.5 44, 29.5 34 Z" fill="#F0C09B" stroke="#A6744E" stroke-width="1.2"/>
        <!-- 现代蓬松背头 / 两侧清爽渐层发型 -->
        <path d="M28.5 35 C27 25, 31 15, 44 14.5 C55 14, 61.5 21, 59.5 35 C58 29, 55.5 26, 51 25 C45 24, 38 25.5, 32 28.5 C30 30, 29.2 32.5, 28.5 35 Z" fill="#1D2228"/>
        <path d="M34 21 C40 16.5, 49 16.5, 55 21.5" fill="none" stroke="#45505C" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M39 23.5 C44 21, 50 21.5, 53 24" fill="none" stroke="#36404A" stroke-width="1.2" stroke-linecap="round"/>
        <!-- 一体式流线运动墨镜（Oakley 镀膜蓝光反光） -->
        <path d="M29.5 34 C34 32, 54 32, 58.5 34 L57.5 39.8 C54.5 42.2, 47.5 41.8, 45.2 39.2 L44 38.2 L42.8 39.2 C40.5 41.8, 33.5 42.2, 30.5 39.8 Z" fill="#16212B" stroke="#2D3D4C" stroke-width="1.2"/>
        <path d="M33 35.5 L39 39.5 M48 35 L54 39" stroke="#7AD9F5" stroke-width="1.7" stroke-linecap="round" opacity="0.82"/>
        <path d="M31.5 34.4 Q44 33 56.5 34.4" fill="none" stroke="rgba(255,255,255,0.4)" stroke-width="0.9"/>
        <!-- 阳光自信微笑 -->
        <path d="M39.5 45.8 Q44.5 49 49 45.5" fill="none" stroke="#7A4B2E" stroke-width="1.7" stroke-linecap="round"/>
      `;
    } else {
      inner = `
        <path d="M22 44 C20 55, 22 65, 28 69 L60 69 C66 65, 68 55, 66 44 Z" fill="#5C3828"/>
        <path d="M19 76 C21 60, 32 56, 44 56 C56 56, 67 60, 69 76 Z" fill="#FFF3E0"/>
        <path d="M32 57 Q44 65 56 57 L53 66 Q44 71 35 66 Z" fill="#E05A47"/>
        <rect x="37" y="64" width="14" height="9.5" rx="2.5" fill="#2E3439" stroke="#D5DCE0" stroke-width="1.2"/>
        <circle cx="44" cy="68.8" r="2.8" fill="#70A9C7" stroke="#FFFDF8" stroke-width="1"/>
        <circle cx="44" cy="40" r="16.5" fill="#FAD9C1" stroke="#B68466" stroke-width="1.3"/>
        <path d="M27 38 C28 24, 38 20, 44 20 C51 20, 60 25, 61 38 C56 30, 50 28, 44 29 C38 28, 32 30, 27 38 Z" fill="#5C3828"/>
        <path d="M25 26 C28 15, 58 14, 64 25 C58 29, 32 29, 25 26 Z" fill="#D9B382" stroke="#9B7245" stroke-width="1.4"/>
        <line x1="44" y1="15" x2="44" y2="12" stroke="#9B7245" stroke-width="2" stroke-linecap="round"/>
        <circle cx="37" cy="41" r="2" fill="#2C2220"/>
        <circle cx="51" cy="41" r="2" fill="#2C2220"/>
        <circle cx="32.5" cy="45.5" r="2.6" fill="#F49A9A" opacity="0.65"/>
        <circle cx="55.5" cy="45.5" r="2.6" fill="#F49A9A" opacity="0.65"/>
        <path d="M40 48 Q44 51.5 48 48" fill="none" stroke="#9C5348" stroke-width="1.6" stroke-linecap="round"/>
      `;
    }
    return `<svg viewBox="0 0 88 80" class="char-avatar-svg" xmlns="http://www.w3.org/2000/svg"><rect x="2" y="2" width="84" height="76" rx="20" fill="${c.bg}"/>${inner}</svg>`;
  }

  // 通用 Canvas 主角绘制器：支持 head（车窗/热气球/海报头像）与 full（日本景点打卡全身像）
  function drawCharacterCanvas(ctx, charId, x, y, scale = 1, opts = {}) {
    const id = charId || 'capybara';
    const mode = opts.mode || 'head';
    const cheer = Boolean(opts.cheer);
    const wave = opts.wave || 0;

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    if (mode === 'full') {
      // 全身站立版（原点在腰部，头在 -32，脚在 +34）
      const outfitMap = {
        capybara: { coat: '#3D6B59', pants: '#4A423A', scarf: '#E05A47' },
        panda: { coat: '#262A2E', pants: '#262A2E', scarf: '#E05A47' },
        shiba: { coat: '#DF9342', pants: '#8C4E19', scarf: '#D94B3D' },
        coder: { coat: '#2F4D6D', pants: '#262E38', scarf: '#4D7A67' },
        athlete: { coat: '#F5F2EB', pants: '#252D35', scarf: '#252D35' },
        film_girl: { coat: '#FFF3E0', pants: '#5C4B3B', scarf: '#E05A47' },
      };
      const o = outfitMap[id] || outfitMap.capybara;

      // 腿部
      ctx.fillStyle = o.pants;
      ctx.beginPath();
      ctx.roundRect(-10, 12, 8, 22, 3);
      ctx.roundRect(2, 12, 8, 22, 3);
      ctx.fill();

      // 上衣/外套
      ctx.fillStyle = o.coat;
      ctx.strokeStyle = 'rgba(30,30,30,0.45)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-16, -20, 32, 34, 8);
      ctx.fill();
      ctx.stroke();

      // 特色服饰细节
      if (id === 'coder') {
        ctx.strokeStyle = '#6FA38D';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-7, -18); ctx.lineTo(-7, 12);
        ctx.moveTo(7, -18); ctx.lineTo(7, 12);
        ctx.moveTo(-14, -4); ctx.lineTo(14, -4);
        ctx.stroke();
      } else if (id === 'athlete') {
        // 拼色机能冲锋衣拉链 + 斜挎胸包带
        ctx.strokeStyle = '#E86A33';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, -19); ctx.lineTo(0, 6);
        ctx.stroke();
        ctx.strokeStyle = '#252D35';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(-12, -17); ctx.lineTo(12, 11);
        ctx.stroke();
      } else if (id === 'film_girl') {
        ctx.fillStyle = '#2E3439';
        ctx.beginPath();
        ctx.roundRect(-7, -7, 14, 9, 2);
        ctx.fill();
        ctx.fillStyle = '#70A9C7';
        ctx.beginPath();
        ctx.arc(0, -2.5, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // 手臂（欢呼/比耶举起）
      ctx.strokeStyle = o.coat;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      if (cheer) {
        ctx.beginPath();
        ctx.moveTo(-15, -14); ctx.lineTo(-27, -36);
        ctx.moveTo(15, -14); ctx.lineTo(27, -36);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-15, -10); ctx.lineTo(-23, 3);
        ctx.moveTo(15, -10); ctx.lineTo(23, 3);
        ctx.stroke();
      }

      // 飘扬围巾/领巾
      ctx.fillStyle = o.scarf;
      ctx.beginPath();
      ctx.roundRect(-13, -22, 26, 7, 3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(10, -18);
      ctx.quadraticCurveTo(24, -15 + wave, 29, -6 + wave);
      ctx.quadraticCurveTo(17, -7, 10, -13);
      ctx.fill();

      // 在顶部画头
      ctx.translate(0, -33);
      ctx.scale(0.92, 0.92);
    }

    // 头部绘制（基准半径 ~14px）
    if (id === 'capybara') {
      ctx.fillStyle = '#9A653A';
      ctx.beginPath(); ctx.arc(-10, -9, 4, 0, Math.PI * 2); ctx.arc(10, -9, 4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#B57C4C';
      ctx.beginPath(); ctx.ellipse(0, 0, 14, 11.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#2B1C10'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(-2, -2); ctx.moveTo(3, -2); ctx.lineTo(8, -2); ctx.stroke();
      ctx.fillStyle = '#F2994A';
      ctx.beginPath(); ctx.arc(0, -12.5, 4.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4E9A51';
      ctx.beginPath(); ctx.arc(3.2, -16, 1.8, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'panda') {
      ctx.fillStyle = '#232629';
      ctx.beginPath(); ctx.arc(-10.5, -10, 5.2, 0, Math.PI * 2); ctx.arc(10.5, -10, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFDF8'; ctx.strokeStyle = '#232629'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 11.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#232629';
      ctx.beginPath(); ctx.ellipse(-5.5, -1, 4, 3.2, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5.5, -1, 4, 3.2, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFDF8';
      ctx.beginPath(); ctx.arc(-4.8, -1.6, 1.1, 0, Math.PI * 2); ctx.arc(4.8, -1.6, 1.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#232629';
      ctx.beginPath(); ctx.ellipse(0, 3.5, 2.3, 1.5, 0, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'shiba') {
      ctx.fillStyle = '#DF9342';
      ctx.beginPath(); ctx.moveTo(-12, -5); ctx.lineTo(-13, -16); ctx.lineTo(-4, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -5); ctx.lineTo(13, -16); ctx.lineTo(4, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0, 13.5, 11.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF5E4';
      ctx.beginPath(); ctx.ellipse(0, 4.5, 11, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#232323';
      ctx.beginPath(); ctx.arc(-5, -1.5, 1.6, 0, Math.PI * 2); ctx.arc(5, -1.5, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 2.5, 2.2, 1.6, 0, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'coder') {
      ctx.fillStyle = '#F5CFB3';
      ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#252A30';
      ctx.beginPath(); ctx.arc(0, -3.5, 13, Math.PI * 0.92, Math.PI * 2.08); ctx.fill();
      ctx.strokeStyle = '#1E242B'; ctx.lineWidth = 1.7;
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-9.5, -3, 8, 5.5); ctx.strokeRect(-9.5, -3, 8, 5.5);
      ctx.fillRect(1.5, -3, 8, 5.5); ctx.strokeRect(1.5, -3, 8, 5.5);
      ctx.beginPath(); ctx.moveTo(-1.5, -0.5); ctx.lineTo(1.5, -0.5); ctx.stroke();
    } else if (id === 'athlete') {
      ctx.fillStyle = '#F0C09B';
      ctx.beginPath();
      ctx.ellipse(0, 0.5, 11.5, 12.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#1D2228';
      ctx.beginPath();
      ctx.moveTo(-12, -2);
      ctx.quadraticCurveTo(-13, -15, 0, -15.5);
      ctx.quadraticCurveTo(13, -15, 12, -2);
      ctx.quadraticCurveTo(6, -8, -12, -2);
      ctx.fill();
      // 流线一体运动墨镜 + 冰蓝反光
      ctx.fillStyle = '#16212B';
      ctx.beginPath();
      ctx.roundRect(-11, -4.5, 22, 6, 3);
      ctx.fill();
      ctx.strokeStyle = '#7AD9F5';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-8, -3); ctx.lineTo(-4, 0.2);
      ctx.moveTo(3, -3); ctx.lineTo(7, 0.2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#5C3828';
      ctx.beginPath(); ctx.arc(0, 1, 13.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FAD9C1';
      ctx.beginPath(); ctx.arc(0, 0.5, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#D9B382';
      ctx.beginPath(); ctx.ellipse(0, -10.5, 13.5, 5.5, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2C2220';
      ctx.beginPath(); ctx.arc(-4.5, 0, 1.5, 0, Math.PI * 2); ctx.arc(4.5, 0, 1.5, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // 日本与云南实景图对应的主角站位与主题道具（确保打卡照/明信片/封面中的人物与当前所选旅行主角完全一致）
  const SCENE_CHAR_SPOTS = {
    scene_jp_kamakura: { x: 0.785, y: 0.80, scale: 1.05, cheer: false, prop: 'camera' },
    scene_jp_fuji: { x: 0.79, y: 0.74, scale: 0.88, cheer: false, prop: 'scarf' },
    scene_jp_kyoto: { x: 0.50, y: 0.82, scale: 0.86, cheer: false, prop: 'umbrella' },
    scene_jp_nara: { x: 0.22, y: 0.78, scale: 0.92, cheer: false, prop: 'cracker' },
    scene_jp_osaka: { x: 0.75, y: 0.56, scale: 0.72, cheer: true, prop: 'glico' },
    scene_yn_erhai: { x: 0.76, y: 0.79, scale: 0.92, cheer: false, prop: 'camera' },
    scene_yn_shaxi: { x: 0.50, y: 0.65, scale: 0.74, cheer: false, prop: 'scarf' },
    scene_yn_lijiang: { x: 0.22, y: 0.81, scale: 0.88, cheer: false, prop: 'camera' },
    scene_yn_shangrila: { x: 0.77, y: 0.79, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_yn_meili: { x: 0.76, y: 0.77, scale: 0.90, cheer: true, prop: 'scarf' },
  };

  function resolveSceneSpot(imagePath) {
    if (!imagePath) return null;
    for (const key of Object.keys(SCENE_CHAR_SPOTS)) {
      if (imagePath.includes(key)) return SCENE_CHAR_SPOTS[key];
    }
    return null;
  }

  // 在 Canvas 拍立得/实景图上叠加当前所选主角及对应景点道具（px,py,pw,ph 为底图实际绘制区域）
  function drawCharacterInPhoto(ctx, imagePath, charId, imgX, imgY, imgW, imgH) {
    const spot = resolveSceneSpot(imagePath);
    if (!spot) return;
    const id = charId || 'capybara';
    const cx = imgX + spot.x * imgW;
    const cy = imgY + spot.y * imgH;
    const sc = (imgH / 280) * spot.scale * 1.15;

    ctx.save();
    // 地面投影
    ctx.fillStyle = 'rgba(20, 26, 28, 0.28)';
    ctx.beginPath();
    ctx.ellipse(cx, cy + 34 * sc, 18 * sc, 5 * sc, 0, 0, Math.PI * 2);
    ctx.fill();

    // 绘制所选主角全身像
    drawCharacterCanvas(ctx, id, cx, cy, sc, {
      mode: 'full',
      cheer: spot.cheer,
      wave: 2,
    });

    // 景点专属互动道具（京都红和伞 / 奈良鹿仙贝 / 镰仓胶片机）
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    if (spot.prop === 'umbrella') {
      ctx.strokeStyle = '#5D3A21';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(16, -2);
      ctx.lineTo(25, -48);
      ctx.stroke();
      ctx.fillStyle = '#E05A47';
      ctx.strokeStyle = '#8C2318';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -44);
      ctx.quadraticCurveTo(25, -74, 58, -42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#FFE082';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-4, -44);
      ctx.quadraticCurveTo(25, -60, 52, -42);
      ctx.stroke();
    } else if (spot.prop === 'cracker') {
      ctx.fillStyle = '#D99B52';
      ctx.strokeStyle = '#7A4F24';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(27, 2, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else if (spot.prop === 'camera') {
      ctx.fillStyle = '#262B30';
      ctx.strokeStyle = '#D5DCE0';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-33, -10, 14, 10, 2.5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#70A9C7';
      ctx.beginPath();
      ctx.arc(-26, -5, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  // 在 HTML 实景图卡片（首页路线卡片 / 驾驶奇遇封面）上叠加精准对齐的透明主角 SVG 层
  function getSceneCharacterOverlaySVG(imagePath, charId) {
    const spot = resolveSceneSpot(imagePath);
    if (!spot) return '';
    const id = charId || 'capybara';
    const x = Math.round(spot.x * 640);
    const y = Math.round(spot.y * 280);
    const sc = (spot.scale * 1.15).toFixed(2);

    const outfitMap = {
      capybara: { coat: '#3D6B59', pants: '#4A423A', scarf: '#E05A47' },
      panda: { coat: '#262A2E', pants: '#262A2E', scarf: '#E05A47' },
      shiba: { coat: '#DF9342', pants: '#8C4E19', scarf: '#D94B3D' },
      coder: { coat: '#2F4D6D', pants: '#262E38', scarf: '#4D7A67' },
      athlete: { coat: '#F5F2EB', pants: '#252D35', scarf: '#252D35' },
      film_girl: { coat: '#FFF3E0', pants: '#5C4B3B', scarf: '#E05A47' },
    };
    const o = outfitMap[id] || outfitMap.capybara;

    let headSvg = '';
    if (id === 'capybara') {
      headSvg = `
        <circle cx="-10" cy="-9" r="4" fill="#9A653A"/>
        <circle cx="10" cy="-9" r="4" fill="#9A653A"/>
        <ellipse cx="0" cy="0" rx="14" ry="11.5" fill="#B57C4C" stroke="#5C3A1E" stroke-width="1.3"/>
        <line x1="-7" y1="-2" x2="-2" y2="-2" stroke="#2B1C10" stroke-width="1.8" stroke-linecap="round"/>
        <line x1="3" y1="-2" x2="8" y2="-2" stroke="#2B1C10" stroke-width="1.8" stroke-linecap="round"/>
        <circle cx="0" cy="-12.5" r="4.4" fill="#F2994A"/>
        <circle cx="3.2" cy="-16" r="1.8" fill="#4E9A51"/>`;
    } else if (id === 'panda') {
      headSvg = `
        <circle cx="-10.5" cy="-10" r="5.2" fill="#232629"/>
        <circle cx="10.5" cy="-10" r="5.2" fill="#232629"/>
        <ellipse cx="0" cy="0" rx="13.5" ry="11.8" fill="#FFFDF8" stroke="#232629" stroke-width="1.4"/>
        <ellipse cx="-5.5" cy="-1" rx="4" ry="3.2" transform="rotate(-18 -5.5 -1)" fill="#232629"/>
        <ellipse cx="5.5" cy="-1" rx="4" ry="3.2" transform="rotate(18 5.5 -1)" fill="#232629"/>
        <circle cx="-4.8" cy="-1.6" r="1.1" fill="#FFFDF8"/>
        <circle cx="4.8" cy="-1.6" r="1.1" fill="#FFFDF8"/>
        <ellipse cx="0" cy="3.5" rx="2.3" ry="1.5" fill="#232629"/>`;
    } else if (id === 'shiba') {
      headSvg = `
        <polygon points="-12,-5 -13,-16 -4,-10" fill="#DF9342"/>
        <polygon points="12,-5 13,-16 4,-10" fill="#DF9342"/>
        <ellipse cx="0" cy="0" rx="13.5" ry="11.5" fill="#DF9342" stroke="#8C4E19" stroke-width="1.2"/>
        <ellipse cx="0" cy="4.5" rx="11" ry="6.5" fill="#FFF5E4"/>
        <circle cx="-5" cy="-1.5" r="1.6" fill="#232323"/>
        <circle cx="5" cy="-1.5" r="1.6" fill="#232323"/>
        <ellipse cx="0" cy="2.5" rx="2.2" ry="1.6" fill="#232323"/>`;
    } else if (id === 'coder') {
      headSvg = `
        <circle cx="0" cy="0" r="12.5" fill="#F5CFB3" stroke="#9E7354" stroke-width="1.1"/>
        <path d="M-13 -3 C-13 -15, 13 -15, 13 -3 C7 -7, -7 -7, -13 -3 Z" fill="#252A30"/>
        <rect x="-9.5" y="-3" width="8" height="5.5" rx="1.5" fill="rgba(255,255,255,0.5)" stroke="#1E242B" stroke-width="1.6"/>
        <rect x="1.5" y="-3" width="8" height="5.5" rx="1.5" fill="rgba(255,255,255,0.5)" stroke="#1E242B" stroke-width="1.6"/>
        <line x1="-1.5" y1="-0.5" x2="1.5" y2="-0.5" stroke="#1E242B" stroke-width="1.6"/>`;
    } else if (id === 'athlete') {
      headSvg = `
        <ellipse cx="0" cy="0.5" rx="11.5" ry="12.5" fill="#F0C09B" stroke="#A6744E" stroke-width="1"/>
        <path d="M-12 -2 Q-13 -15 0 -15.5 Q13 -15 12 -2 Q6 -8 -12 -2 Z" fill="#1D2228"/>
        <rect x="-11" y="-4.5" width="22" height="6" rx="3" fill="#16212B"/>
        <path d="M-8 -3 L-4 0.2 M3 -3 L7 0.2" stroke="#7AD9F5" stroke-width="1.4" stroke-linecap="round"/>`;
    } else {
      headSvg = `
        <circle cx="0" cy="1" r="13.5" fill="#5C3828"/>
        <circle cx="0" cy="0.5" r="11.5" fill="#FAD9C1"/>
        <ellipse cx="0" cy="-10.5" rx="13.5" ry="5.5" transform="rotate(-5 0 -10.5)" fill="#D9B382" stroke="#9B7245" stroke-width="1.1"/>
        <circle cx="-4.5" cy="0" r="1.5" fill="#2C2220"/>
        <circle cx="4.5" cy="0" r="1.5" fill="#2C2220"/>`;
    }

    const armsSvg = spot.cheer
      ? `<path d="M-15 -14 L-27 -36 M15 -14 L27 -36" stroke="${o.coat}" stroke-width="6.5" stroke-linecap="round"/>`
      : `<path d="M-15 -10 L-23 3 M15 -10 L23 3" stroke="${o.coat}" stroke-width="6.5" stroke-linecap="round"/>`;

    let propSvg = '';
    if (spot.prop === 'umbrella') {
      propSvg = `
        <line x1="16" y1="-2" x2="25" y2="-48" stroke="#5D3A21" stroke-width="2.4"/>
        <path d="M-10 -44 Q25 -74 58 -42 Z" fill="#E05A47" stroke="#8C2318" stroke-width="1.6"/>
        <path d="M-4 -44 Q25 -60 52 -42" fill="none" stroke="#FFE082" stroke-width="1.3"/>`;
    } else if (spot.prop === 'cracker') {
      propSvg = `<circle cx="27" cy="2" r="7.5" fill="#D99B52" stroke="#7A4F24" stroke-width="1.5"/>`;
    } else if (spot.prop === 'camera') {
      propSvg = `<rect x="-33" y="-10" width="14" height="10" rx="2.5" fill="#262B30" stroke="#D5DCE0" stroke-width="1.2"/><circle cx="-26" cy="-5" r="3" fill="#70A9C7"/>`;
    }

    const detailSvg =
      id === 'coder'
        ? `<path d="M-7 -18 L-7 12 M7 -18 L7 12 M-14 -4 L14 -4" stroke="#6FA38D" stroke-width="1.6"/>`
        : id === 'athlete'
          ? `<line x1="0" y1="-19" x2="0" y2="6" stroke="#E86A33" stroke-width="2.2"/><line x1="-12" y1="-17" x2="12" y2="11" stroke="#252D35" stroke-width="3.5" stroke-linecap="round"/>`
          : id === 'film_girl'
            ? `<rect x="-7" y="-7" width="14" height="9" rx="2" fill="#2E3439"/><circle cx="0" cy="-2.5" r="2.5" fill="#70A9C7"/>`
            : '';

    return `
      <svg class="scene-char-overlay" viewBox="0 0 640 280" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <g transform="translate(${x}, ${y}) scale(${sc})">
          <ellipse cx="0" cy="34" rx="18" ry="5" fill="rgba(20,26,28,0.28)"/>
          <rect x="-10" y="12" width="8" height="22" rx="3" fill="${o.pants}"/>
          <rect x="2" y="12" width="8" height="22" rx="3" fill="${o.pants}"/>
          ${armsSvg}
          <rect x="-16" y="-20" width="32" height="34" rx="8" fill="${o.coat}" stroke="rgba(30,30,30,0.45)" stroke-width="1.4"/>
          ${detailSvg}
          <rect x="-13" y="-22" width="26" height="7" rx="3" fill="${o.scarf}"/>
          <path d="M10 -18 Q24 -13 29 -4 Q17 -7 10 -13 Z" fill="${o.scarf}"/>
          <g transform="translate(0, -33) scale(0.92)">${headSvg}</g>
          ${propSvg}
        </g>
      </svg>`;
  }

  function getCarDriverSVG(charId) {
    const id = charId || 'capybara';
    if (id === 'panda') {
      return `
        <g transform="translate(114, 36)">
          <circle cx="4" cy="2" r="2.8" fill="#232629"/>
          <circle cx="14" cy="2" r="2.8" fill="#232629"/>
          <ellipse cx="9" cy="8" rx="6.8" ry="5.8" fill="#FFFDF8" stroke="#232629" stroke-width="0.9"/>
          <circle cx="11.5" cy="7" r="2" fill="#232629"/>
          <circle cx="15" cy="7" r="1.7" fill="#232629"/>
        </g>`;
    }
    if (id === 'shiba') {
      return `
        <g transform="translate(114, 36)">
          <polygon points="4,4 3,-1 8,2" fill="#DF9342"/>
          <polygon points="14,4 15,-1 10,2" fill="#DF9342"/>
          <ellipse cx="9" cy="8" rx="6.8" ry="5.6" fill="#DF9342"/>
          <ellipse cx="11" cy="10" rx="4.8" ry="3.2" fill="#FFF5E4"/>
          <circle cx="13" cy="7" r="1.1" fill="#232323"/>
        </g>`;
    }
    if (id === 'coder') {
      return `
        <g transform="translate(114, 36)">
          <circle cx="9" cy="7.5" r="6" fill="#F5CFB3"/>
          <path d="M3 7 C3 1, 15 1, 15 6 C12 4, 6 4, 3 7 Z" fill="#252A30"/>
          <rect x="8.5" y="5.5" width="4.5" height="3.2" rx="1" fill="#FFFDF8" stroke="#1E242B" stroke-width="1"/>
          <rect x="13.5" y="5.5" width="3.5" height="3.2" rx="1" fill="#FFFDF8" stroke="#1E242B" stroke-width="1"/>
        </g>`;
    }
    if (id === 'athlete') {
      return `
        <g transform="translate(114, 36)">
          <ellipse cx="9" cy="7.8" rx="5.5" ry="6" fill="#F0C09B"/>
          <path d="M3.5 6.5 C3.5 0, 14.5 0, 14.8 5.8 C11.5 3, 6.5 3.5, 3.5 6.5 Z" fill="#1D2228"/>
          <rect x="8.8" y="5" width="7.8" height="3.2" rx="1.6" fill="#16212B"/>
          <line x1="11" y1="5.8" x2="14.5" y2="7.4" stroke="#7AD9F5" stroke-width="0.9" stroke-linecap="round"/>
        </g>`;
    }
    if (id === 'film_girl') {
      return `
        <g transform="translate(114, 36)">
          <circle cx="8.5" cy="8" r="6.2" fill="#5C3828"/>
          <circle cx="9.5" cy="7.8" r="5.5" fill="#FAD9C1"/>
          <ellipse cx="9" cy="2.2" rx="6.8" ry="2.6" fill="#D9B382"/>
          <circle cx="12.5" cy="7.5" r="1" fill="#2C2220"/>
        </g>`;
    }
    return `
      <g transform="translate(114, 36)">
        <ellipse cx="9" cy="8" rx="7" ry="6" fill="#B57C4C"/>
        <circle cx="11" cy="6" r="2.2" fill="#232323"/>
        <circle cx="15" cy="6" r="2.2" fill="#232323"/>
        <line x1="12" y1="6" x2="14" y2="6" stroke="#232323" stroke-width="1"/>
        <circle cx="9" cy="1" r="2.3" fill="#F2994A"/>
      </g>`;
  }

  function getCarSVG(carId, hasRoofBox = true, customPaint = null, charId = 'capybara') {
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
          ${getCarDriverSVG(charId)}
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

  return {
    CARS,
    CAR_PAINTS,
    CHARACTER_CATEGORIES,
    CHARACTERS,
    ITEM_GROUPS,
    ITEMS,
    getCarSVG,
    getCharacterSVG,
    drawCharacterCanvas,
    drawCharacterInPhoto,
    getSceneCharacterOverlaySVG,
  };
})();
