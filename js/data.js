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
      avatarImage: 'assets/char_capybara.jpg',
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
      avatarImage: 'assets/char_panda.jpg',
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
      avatarImage: 'assets/char_shiba.jpg',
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
      avatarImage: 'assets/char_coder.jpg?v=20261227b',
      perkText: '路线最优 · 长途省油 +8%',
    },
    {
      id: 'athlete',
      name: '运动男',
      nickname: '清爽型男',
      category: 'human',
      categoryLabel: '人类',
      tag: '清爽健壮',
      icon: '💪',
      bg: '#DCECEB',
      accent: '#1F2E3D',
      handColor: '#E5AE82',
      sleeveColor: '#1F2E3D',
      avatarImage: 'assets/char_athlete.jpg',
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
      avatarImage: 'assets/char_film_girl.jpg',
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

  // 预加载角色精绘头像图（供手账/路书圆形徽章与选人卡片使用）
  const CHAR_AVATAR_IMGS = {};
  CHARACTERS.forEach((c) => {
    if (!c.avatarImage) return;
    const im = new Image();
    im.src = `${c.avatarImage}?v=20261221a`;
    CHAR_AVATAR_IMGS[c.id] = im;
  });

  // 6 款主角高颜值插画风头像（支持精绘头像图与矢量立绘无缝混排）
  function getCharacterSVG(charId) {
    const c = CHARACTERS.find((item) => item.id === charId) || CHARACTERS[0];
    if (c.avatarImage) {
      return `<img src="${c.avatarImage}?v=20261221a" alt="${c.name}" class="char-avatar-svg char-avatar-img" />`;
    }
    const uid = `av_${c.id}`;
    let defs = '';
    let inner = '';

    if (c.id === 'capybara') {
      defs = `
        <radialGradient id="${uid}_bg" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#FFF4DF"/><stop offset="100%" stop-color="#F2D8B3"/>
        </radialGradient>
        <radialGradient id="${uid}_fur" cx="44%" cy="34%" r="68%">
          <stop offset="0%" stop-color="#D8A776"/><stop offset="68%" stop-color="#BA8251"/><stop offset="100%" stop-color="#9A6438"/>
        </radialGradient>
        <radialGradient id="${uid}_org" cx="35%" cy="30%" r="70%">
          <stop offset="0%" stop-color="#FFCA6B"/><stop offset="55%" stop-color="#F58D2E"/><stop offset="100%" stop-color="#D46217"/>
        </radialGradient>
      `;
      inner = `
        <!-- 蓬松暖色针织露营毛衣与红格领巾 -->
        <path d="M18 80 C20 62, 31 57, 44 57 C57 57, 68 62, 70 80 Z" fill="#3B6E5B"/>
        <path d="M29 58 Q44 68 59 58 L55 68 Q44 74 33 68 Z" fill="#E8624B"/>
        <path d="M35 62 Q44 67 53 62" fill="none" stroke="#FFF4DF" stroke-width="1.4" stroke-dasharray="3 3"/>
        <!-- 软萌小圆耳 -->
        <circle cx="26" cy="30" r="6.8" fill="#A66D3F" stroke="#6B4221" stroke-width="1.4"/>
        <circle cx="26" cy="30.5" r="3.4" fill="#F2B8A2"/>
        <circle cx="62" cy="30" r="6.8" fill="#A66D3F" stroke="#6B4221" stroke-width="1.4"/>
        <circle cx="62" cy="30.5" r="3.4" fill="#F2B8A2"/>
        <!-- 肉嘟嘟梨形团子脸 -->
        <path d="M20 44 C20 29, 30 24, 44 24 C58 24, 68 29, 68 44 C68 57, 58 63, 44 63 C30 63, 20 57, 20 44 Z" fill="url(#${uid}_fur)" stroke="#6B4221" stroke-width="1.5"/>
        <!-- 奶咖色软萌大鼻吻 -->
        <ellipse cx="44" cy="49.5" rx="13.5" ry="9" fill="#E3BC93" opacity="0.72"/>
        <!-- 粉嫩腮红 -->
        <ellipse cx="28" cy="47.5" rx="5.2" ry="3.2" fill="#F7949E" opacity="0.62"/>
        <ellipse cx="60" cy="47.5" rx="5.2" ry="3.2" fill="#F7949E" opacity="0.62"/>
        <!-- 超级松弛治愈弯弯笑眼 -->
        <path d="M29.5 41.5 Q33.5 38 37.5 41.5" fill="none" stroke="#362010" stroke-width="2.4" stroke-linecap="round"/>
        <path d="M50.5 41.5 Q54.5 38 58.5 41.5" fill="none" stroke="#362010" stroke-width="2.4" stroke-linecap="round"/>
        <!-- 萌萌八字小鼻孔 + :3 嘴巴 -->
        <ellipse cx="40.5" cy="47" rx="1.6" ry="2.2" transform="rotate(-15 40.5 47)" fill="#362010"/>
        <ellipse cx="47.5" cy="47" rx="1.6" ry="2.2" transform="rotate(15 47.5 47)" fill="#362010"/>
        <path d="M39.5 52.5 Q42 55.5 44 53 Q46 55.5 48.5 52.5" fill="none" stroke="#362010" stroke-width="1.6" stroke-linecap="round"/>
        <!-- 头顶立体光泽大橘子 + 双片鲜嫩绿叶 -->
        <ellipse cx="44" cy="19.5" rx="8.2" ry="7" fill="url(#${uid}_org)" stroke="#B85614" stroke-width="1.2"/>
        <ellipse cx="41" cy="16.8" rx="2.6" ry="1.4" transform="rotate(-24 41 16.8)" fill="#FFF4C2" opacity="0.8"/>
        <path d="M44 12.8 Q49.5 7.5 53 12 Q48.5 15 44 13.5 Z" fill="#52A858" stroke="#2D6E33" stroke-width="0.9"/>
        <path d="M44 12.8 Q39.5 8.5 37 12.5 Q40.5 14.5 44 13.5 Z" fill="#6CC470"/>
      `;
    } else if (c.id === 'panda') {
      defs = `
        <radialGradient id="${uid}_bg" cx="50%" cy="30%" r="72%">
          <stop offset="0%" stop-color="#F2FBF5"/><stop offset="100%" stop-color="#D4EEDD"/>
        </radialGradient>
        <radialGradient id="${uid}_face" cx="46%" cy="32%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/><stop offset="78%" stop-color="#FAF7F0"/><stop offset="100%" stop-color="#E7E1D6"/>
        </radialGradient>
      `;
      inner = `
        <!-- 糯米团子圆肩与红金蝴蝶结围巾 -->
        <path d="M18 80 C20 62, 31 57, 44 57 C57 57, 68 62, 70 80 Z" fill="#232830"/>
        <path d="M30 58 Q44 67 58 58 L54 68 Q44 73 34 68 Z" fill="#E65245"/>
        <circle cx="44" cy="65.5" r="3" fill="#FFD166"/>
        <!-- 绒毛感圆耳朵 + 耳后鲜绿竹叶 -->
        <circle cx="24.5" cy="25.5" r="8.6" fill="#232830"/>
        <circle cx="63.5" cy="25.5" r="8.6" fill="#232830"/>
        <path d="M62 18 Q74 10 72 22 Q65 23 62 18 Z" fill="#52B768" stroke="#2B733C" stroke-width="1"/>
        <path d="M65 21 Q76 19 73 28 Q67 26 65 21 Z" fill="#6FD182"/>
        <!-- 软乎乎奶白包子脸 -->
        <path d="M19.5 44 C19.5 29, 29.5 23.5, 44 23.5 C58.5 23.5, 68.5 29, 68.5 44 C68.5 57.5, 58 63, 44 63 C30 63, 19.5 57.5, 19.5 44 Z" fill="url(#${uid}_face)" stroke="#232830" stroke-width="1.6"/>
        <!-- 经典斜椭圆熊猫眼圈 + 水灵星光大眼睛！ -->
        <ellipse cx="33.5" cy="42.5" rx="7.2" ry="5.8" transform="rotate(-20 33.5 42.5)" fill="#232830"/>
        <ellipse cx="54.5" cy="42.5" rx="7.2" ry="5.8" transform="rotate(20 54.5 42.5)" fill="#232830"/>
        <circle cx="34.5" cy="41.2" r="2.5" fill="#FFFFFF"/>
        <circle cx="32.5" cy="44.2" r="1.1" fill="#FFFFFF" opacity="0.85"/>
        <circle cx="53.5" cy="41.2" r="2.5" fill="#FFFFFF"/>
        <circle cx="55.5" cy="44.2" r="1.1" fill="#FFFFFF" opacity="0.85"/>
        <!-- 粉嫩蜜桃腮红 -->
        <ellipse cx="26.5" cy="50" rx="4.8" ry="3" fill="#FF9AA8" opacity="0.72"/>
        <ellipse cx="61.5" cy="50" rx="4.8" ry="3" fill="#FF9AA8" opacity="0.72"/>
        <!-- 爱心小黑鼻 + 吐舌卖萌笑 -->
        <path d="M40.8 47.2 Q44 45.2 47.2 47.2 Q44 51.2 40.8 47.2 Z" fill="#232830"/>
        <path d="M39.5 51.8 Q42 54.8 44 52.2 Q46 54.8 48.5 51.8" fill="none" stroke="#232830" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M42 53.5 Q44 58.2 46 53.5 Z" fill="#FF7B93"/>
      `;
    } else if (c.id === 'shiba') {
      defs = `
        <radialGradient id="${uid}_bg" cx="50%" cy="32%" r="72%">
          <stop offset="0%" stop-color="#FFF7E6"/><stop offset="100%" stop-color="#FBE2BC"/>
        </radialGradient>
        <radialGradient id="${uid}_fur" cx="48%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#F4B462"/><stop offset="72%" stop-color="#E0913D"/><stop offset="100%" stop-color="#C67424"/>
        </radialGradient>
      `;
      inner = `
        <!-- 柴犬毛茸茸肩部 + 日系红白波点三角巾与小金铃 -->
        <path d="M19 80 C21 62, 31 57, 44 57 C57 57, 67 62, 69 80 Z" fill="#E39642"/>
        <path d="M27 57 L44 73 L61 57 Z" fill="#E04B3E"/>
        <circle cx="37" cy="62" r="1.4" fill="#FFFDF8" opacity="0.85"/>
        <circle cx="51" cy="62" r="1.4" fill="#FFFDF8" opacity="0.85"/>
        <circle cx="44" cy="68.5" r="3.4" fill="#FFD166" stroke="#B87A14" stroke-width="1"/>
        <!-- 灵动立耳 -->
        <path d="M22 35 Q19 16 25 15 Q32 16 37 26 Z" fill="#DF8F3B" stroke="#8C4E19" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M66 35 Q69 16 63 15 Q56 16 51 26 Z" fill="#DF8F3B" stroke="#8C4E19" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M25 31 Q23 20 26.5 19.5 Q31 20 33.5 27 Z" fill="#FFD7C4"/>
        <path d="M63 31 Q65 20 61.5 19.5 Q57 20 54.5 27 Z" fill="#FFD7C4"/>
        <!-- 蓬松颊毛萌脸 -->
        <path d="M20 45 C18 39, 22 25, 44 25 C66 25, 70 39, 68 45 C69 52, 60 62, 44 62 C28 62, 19 52, 20 45 Z" fill="url(#${uid}_fur)" stroke="#8C4E19" stroke-width="1.5"/>
        <!-- 奶油白爱心面颊 -->
        <path d="M21 47 Q32 37 44 43 Q56 37 67 47 C65 57.5 56 62 44 62 C32 62 23 57.5 21 47 Z" fill="#FFF8EB"/>
        <!-- 招牌白豆眉 -->
        <ellipse cx="35.5" cy="34.5" rx="2.7" ry="2" fill="#FFF8EB"/>
        <ellipse cx="52.5" cy="34.5" rx="2.7" ry="2" fill="#FFF8EB"/>
        <!-- 亮晶晶大眼 + 蜜桃腮红 -->
        <circle cx="34.5" cy="41.5" r="3.2" fill="#231D1A"/>
        <circle cx="35.4" cy="40.3" r="1.2" fill="#FFFFFF"/>
        <circle cx="53.5" cy="41.5" r="3.2" fill="#231D1A"/>
        <circle cx="54.4" cy="40.3" r="1.2" fill="#FFFFFF"/>
        <ellipse cx="27" cy="48.5" rx="4.6" ry="2.7" fill="#FF9CA6" opacity="0.65"/>
        <ellipse cx="61" cy="48.5" rx="4.6" ry="2.7" fill="#FF9CA6" opacity="0.65"/>
        <!-- 小黑鼻 + 开心吐舌笑 -->
        <path d="M40.8 46.8 Q44 44.8 47.2 46.8 Q44 50.8 40.8 46.8 Z" fill="#231D1A"/>
        <path d="M38.5 51 Q41.5 54.5 44 51.5 Q46.5 54.5 49.5 51" fill="none" stroke="#231D1A" stroke-width="1.6" stroke-linecap="round"/>
        <path d="M41.5 52.8 Q44 59 46.5 52.8 Z" fill="#FF7C95"/>
      `;
    } else if (c.id === 'coder') {
      defs = `
        <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#EAF2FA"/><stop offset="100%" stop-color="#D2E2F2"/>
        </linearGradient>
        <linearGradient id="${uid}_skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FDE5D2"/><stop offset="100%" stop-color="#F0C7AA"/>
        </linearGradient>
      `;
      inner = `
        <!-- 盐系极简 Cleanfit 穿搭：深炭灰高质感卫衣 + 内搭白T领边 + 挂脖头戴式银色耳机 -->
        <path d="M15 80 C17 62, 28 56, 44 56 C60 56, 71 62, 73 80 Z" fill="#2E3B4E"/>
        <path d="M35 56 Q44 65 53 56 L51 60 Q44 67 37 60 Z" fill="#FFFDF8"/>
        <path d="M27 59 Q44 73 61 59" fill="none" stroke="#9AA8B8" stroke-width="2.6"/>
        <rect x="24.5" y="57" width="7.5" height="11.5" rx="3.8" fill="#E3E8EE" stroke="#4D5A6B" stroke-width="1.2"/>
        <rect x="56" y="57" width="7.5" height="11.5" rx="3.8" fill="#E3E8EE" stroke="#4D5A6B" stroke-width="1.2"/>
        <!-- 俊朗脖颈与精致双耳 -->
        <path d="M39 48 L49 48 L49 58 Q44 61 39 58 Z" fill="#E5B99B"/>
        <ellipse cx="29" cy="40" rx="2.8" ry="4.4" fill="#F2C9AC" stroke="#B68A6C" stroke-width="0.9"/>
        <ellipse cx="59" cy="40" rx="2.8" ry="4.4" fill="#F2C9AC" stroke="#B68A6C" stroke-width="0.9"/>
        <!-- 斯文清秀瓜子脸下颌线 -->
        <path d="M30 34 C30 22, 58 22, 58 34 C58 44, 52 52.8, 44 53.5 C36 52.8, 30 44, 30 34 Z" fill="url(#${uid}_skin)" stroke="#B88D70" stroke-width="1.1"/>
        <!-- 日韩少年感微分碎盖逗号刘海 -->
        <path d="M27.5 39 C26 24, 32 14, 44.5 14 C57 14, 62 23, 60.5 39 C59 31, 56 26, 51 25 C48 28, 46 31, 44 33 C42.5 29, 41 26, 37.5 26 C33 27, 30 32, 27.5 39 Z" fill="#212832"/>
        <path d="M35 20 C41 16.5, 49 17, 54.5 21.5" fill="none" stroke="#4E5E73" stroke-width="1.5" stroke-linecap="round"/>
        <!-- 俊眉星目（含眼神高光） -->
        <path d="M33 34.5 Q36.5 33.2 40 34.3" fill="none" stroke="#252C36" stroke-width="1.5" stroke-linecap="round"/>
        <path d="M48 34.3 Q51.5 33.2 55 34.5" fill="none" stroke="#252C36" stroke-width="1.5" stroke-linecap="round"/>
        <ellipse cx="36.8" cy="39" rx="2.2" ry="2.4" fill="#1F2630"/>
        <circle cx="37.4" cy="38.2" r="0.9" fill="#FFFFFF"/>
        <ellipse cx="51.2" cy="39" rx="2.2" ry="2.4" fill="#1F2630"/>
        <circle cx="51.8" cy="38.2" r="0.9" fill="#FFFFFF"/>
        <!-- 极细斯文钛金设计师镜框（显帅气不呆板） -->
        <rect x="31" y="35.2" width="11.2" height="8" rx="3.2" fill="rgba(255,255,255,0.22)" stroke="#394657" stroke-width="1.35"/>
        <rect x="45.8" y="35.2" width="11.2" height="8" rx="3.2" fill="rgba(255,255,255,0.22)" stroke="#394657" stroke-width="1.35"/>
        <path d="M42.2 38.8 Q44 37.8 45.8 38.8" fill="none" stroke="#394657" stroke-width="1.3"/>
        <line x1="33" y1="37" x2="36" y2="37" stroke="#FFFFFF" stroke-width="1" opacity="0.7" stroke-linecap="round"/>
        <!-- 精致鼻影与清朗浅笑 -->
        <path d="M43.8 41.2 L43.4 43.8 L45 44" fill="none" stroke="#C49578" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M40.5 47.6 Q44 50 47.8 47.4" fill="none" stroke="#9C6550" stroke-width="1.5" stroke-linecap="round"/>
      `;
    } else if (c.id === 'athlete') {
      defs = `
        <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#E8F3F5"/><stop offset="100%" stop-color="#C6DCE0"/>
        </linearGradient>
        <linearGradient id="${uid}_skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#F6C8A0"/><stop offset="100%" stop-color="#DF9F70"/>
        </linearGradient>
        <linearGradient id="${uid}_arm" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#F1BC92"/><stop offset="65%" stop-color="#DC9B6B"/><stop offset="100%" stop-color="#C28052"/>
        </linearGradient>
        <linearGradient id="${uid}_tee" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2A3E52"/><stop offset="55%" stop-color="#1E2E3D"/><stop offset="100%" stop-color="#14202B"/>
        </linearGradient>
        <linearGradient id="${uid}_hair" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#2B343E"/><stop offset="100%" stop-color="#171C22"/>
        </linearGradient>
      `;
      inner = `
        <!-- 自然衔接短袖袖口的结实小麦色上臂与二头肌（比例协调、袖口紧贴臂肌） -->
        <path d="M12 69 C9.5 72.5, 9.5 76.8, 11.2 80 L24 80 L23.5 69 Z" fill="url(#${uid}_arm)" stroke="#A66D45" stroke-width="0.95"/>
        <path d="M15.5 71.5 C13.5 74.5, 13.8 77.5, 16 79.8" fill="none" stroke="#B4764B" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M18.2 71.2 C19.5 73.8, 19.2 76.6, 18 78.6" fill="none" stroke="#FCD7B6" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>

        <path d="M76 69 C78.5 72.5, 78.5 76.8, 76.8 80 L64 80 L64.5 69 Z" fill="url(#${uid}_arm)" stroke="#A66D45" stroke-width="0.95"/>
        <path d="M72.5 71.5 C74.5 74.5, 74.2 77.5, 72 79.8" fill="none" stroke="#B4764B" stroke-width="1.15" stroke-linecap="round"/>
        <path d="M69.8 71.2 C68.5 73.8, 68.8 76.6, 70 78.6" fill="none" stroke="#FCD7B6" stroke-width="1.1" stroke-linecap="round" opacity="0.65"/>

        <!-- 一体剪裁宽肩修身运动短袖 T 恤（肩线流畅包裹三角肌 + 精致运动袖口边） -->
        <path d="M12 69 C14.5 59.5, 23 55.2, 35 54.5 L53 54.5 C65 55.2, 73.5 59.5, 76 69 L65 71.8 L63.2 80 L24.8 80 L23 71.8 Z" fill="url(#${uid}_tee)" stroke="#121C26" stroke-width="1.1"/>
        <!-- 肩部立体高光与胸肌微暗影（自然挺拔不生硬） -->
        <path d="M17 61.5 Q24.5 57.5 33 56.8 M71 61.5 Q63.5 57.5 55 56.8" fill="none" stroke="#4D6A85" stroke-width="1.35" stroke-linecap="round" opacity="0.68"/>
        <path d="M31.5 67.5 Q37.8 71 43.2 68 M44.8 68 Q50.2 71 56.5 67.5" fill="none" stroke="#364F66" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>
        <!-- 短袖袖口细滚边 -->
        <path d="M12.2 68.5 L23.2 71.3 M75.8 68.5 L64.8 71.3" stroke="#E86A33" stroke-width="1.7" stroke-linecap="round"/>
        <!-- 简约左胸运动徽标 -->
        <path d="M51 62.5 L55.5 62.5 M52.2 64.6 L55.5 64.6" stroke="#E86A33" stroke-width="1.3" stroke-linecap="round"/>

        <!-- 挺拔脖颈 + 锁骨微光 + 贴合圆领 -->
        <path d="M35.5 54.5 Q44 62.5 52.5 54.5 Z" fill="#D99B6C"/>
        <path d="M38 46.5 L50 46.5 L50 56.5 Q44 60 38 56.5 Z" fill="#D99B6C"/>
        <path d="M39.2 49.5 Q44 52.5 48.8 49.5" fill="none" stroke="#BD7F54" stroke-width="1" opacity="0.65"/>
        <path d="M34.8 54.5 Q44 63.2 53.2 54.5" fill="none" stroke="#3E5870" stroke-width="2" stroke-linecap="round"/>

        <!-- 精致轮廓双耳 -->
        <ellipse cx="30.8" cy="36.8" rx="2.6" ry="4.2" fill="#E8B288" stroke="#A66D45" stroke-width="0.9"/>
        <ellipse cx="57.2" cy="36.8" rx="2.6" ry="4.2" fill="#E8B288" stroke="#A66D45" stroke-width="0.9"/>

        <!-- 帅气修长雕塑感下颌线 -->
        <path d="M31.5 33.5 C31.5 21, 56.5 21, 56.5 33.5 C56.5 42.5, 51.6 49.6, 44 51 C36.4 49.6, 31.5 42.5, 31.5 33.5 Z" fill="url(#${uid}_skin)" stroke="#AD744C" stroke-width="1"/>

        <!-- 帅气立体渐变短寸头（贴合头骨弧度 + 自然微弯发际线 + 两侧清爽渐变鬓角） -->
        <path d="M31 32.5 C30.6 21, 35.2 15.8, 44 15.8 C52.8 15.8, 57.4 21, 57 32.5 C55.8 27.5, 54.2 24.4, 51.4 23.6 C48.2 22.8, 46.2 24.2, 44 24.2 C41.8 24.2, 39.8 22.8, 36.6 23.6 C33.8 24.4, 32.2 27.5, 31 32.5 Z" fill="url(#${uid}_hair)"/>
        <!-- 两侧清爽渐变短茬与头顶立体发丝高光 -->
        <path d="M31.4 33 L32.2 27.5 M56.6 33 L55.8 27.5" stroke="#4D5A68" stroke-width="1.35" stroke-linecap="round" opacity="0.58"/>
        <path d="M36 19.6 Q44 17.4 52 19.6" fill="none" stroke="#576675" stroke-width="1.4" stroke-linecap="round" opacity="0.65"/>
        <path d="M38.5 21.8 Q44 20.5 49.5 21.8" fill="none" stroke="#455260" stroke-width="1" stroke-linecap="round" opacity="0.6"/>

        <!-- 英气利落剑眉 -->
        <path d="M33.8 32.4 Q37.5 30.8 41.2 32.2" fill="none" stroke="#1E242B" stroke-width="1.85" stroke-linecap="round"/>
        <path d="M46.8 32.2 Q50.5 30.8 54.2 32.4" fill="none" stroke="#1E242B" stroke-width="1.85" stroke-linecap="round"/>

        <!-- 俊朗深邃凤眼（带清晰上眼线与清澈高光，告别呆板圆点） -->
        <path d="M34.2 36.2 Q37.5 34.4 40.6 36.2 Q37.5 38 34.2 36.2 Z" fill="#FFFFFF"/>
        <ellipse cx="37.5" cy="36.2" rx="1.85" ry="1.85" fill="#1C242E"/>
        <circle cx="38.1" cy="35.6" r="0.65" fill="#FFFFFF"/>
        <path d="M33.8 36 Q37.5 33.9 41 36" fill="none" stroke="#192028" stroke-width="1.45" stroke-linecap="round"/>

        <path d="M47.4 36.2 Q50.5 34.4 53.8 36.2 Q50.5 38 47.4 36.2 Z" fill="#FFFFFF"/>
        <ellipse cx="50.5" cy="36.2" rx="1.85" ry="1.85" fill="#1C242E"/>
        <circle cx="51.1" cy="35.6" r="0.65" fill="#FFFFFF"/>
        <path d="M47 36 Q50.5 33.9 54.2 36" fill="none" stroke="#192028" stroke-width="1.45" stroke-linecap="round"/>

        <!-- 挺拔鼻梁微光 + 阳光清爽挑唇笑 -->
        <path d="M44 36.8 L43.5 41.4 L45.2 41.6" fill="none" stroke="#B67B52" stroke-width="1.1" stroke-linecap="round"/>
        <path d="M40 44.8 Q44.2 47.8 48.6 44.5" fill="none" stroke="#854B2E" stroke-width="1.55" stroke-linecap="round"/>
      `;
    } else {
      defs = `
        <linearGradient id="${uid}_bg" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#FFF2F0"/><stop offset="100%" stop-color="#F7DAD6"/>
        </linearGradient>
        <linearGradient id="${uid}_skin" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#FFE9DA"/><stop offset="100%" stop-color="#F7CBB2"/>
        </linearGradient>
        <linearGradient id="${uid}_hair" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#6B3E2E"/><stop offset="100%" stop-color="#3E2118"/>
        </linearGradient>
      `;
      inner = `
        <!-- 柔顺栗棕色大波浪长发背层 -->
        <path d="M21 36 C17 50, 18 65, 24 76 L64 76 C70 65, 71 50, 67 36 C65 21, 23 21, 21 36 Z" fill="url(#${uid}_hair)"/>
        <!-- 奶油米白针织衫 + 温柔砖红羊绒围巾 + 复古银黑旁轴胶片机 -->
        <path d="M18 80 C20 62, 31 57, 44 57 C57 57, 68 62, 70 80 Z" fill="#FFF7EB"/>
        <path d="M31 57 Q44 67 57 57 L54 67 Q44 73 34 67 Z" fill="#DF5F52"/>
        <path d="M35 58 L38 66 M53 58 L50 66" stroke="#2D3238" stroke-width="1.2"/>
        <rect x="36.5" y="65.5" width="15" height="10" rx="2.5" fill="#2A3036" stroke="#DCE2E6" stroke-width="1.2"/>
        <rect x="36.5" y="65.5" width="15" height="3.2" rx="1.2" fill="#DCE2E6"/>
        <circle cx="44" cy="71" r="2.8" fill="#5D9CB8" stroke="#FFFDF8" stroke-width="1"/>
        <!-- 纤细脖颈 + 珍珠耳钉 -->
        <path d="M40 49 L48 49 L48 58 Q44 60.5 40 58 Z" fill="#F0C1A6"/>
        <circle cx="29.5" cy="46.5" r="2.1" fill="#FFFDF8" stroke="#E0C37B" stroke-width="0.9"/>
        <circle cx="58.5" cy="46.5" r="2.1" fill="#FFFDF8" stroke="#E0C37B" stroke-width="0.9"/>
        <!-- 精致温柔鹅蛋脸 -->
        <path d="M30 36 C30 23, 58 23, 58 36 C58 45.5, 51.8 52.8, 44 53.5 C36.2 52.8, 30 45.5, 30 36 Z" fill="url(#${uid}_skin)" stroke="#C6947A" stroke-width="1"/>
        <!-- 空气感八字刘海 + 栗棕发丝天使光环 -->
        <path d="M27.5 39 C28 24, 36 19, 44 19 C52 19, 60 24, 60.5 39 C57 31, 52 27.5, 46.5 27.5 C44.5 31, 43 32.5, 41 33 C41.5 29.5, 40 27.5, 36 28 C32 29, 29.5 33, 27.5 39 Z" fill="url(#${uid}_hair)"/>
        <path d="M33 25.5 Q44 22.5 55 26" fill="none" stroke="#9B6752" stroke-width="1.4" stroke-linecap="round" opacity="0.75"/>
        <!-- 法式焦糖色微斜贝雷帽 -->
        <path d="M23 26 C27 13, 59 12, 65 24 C57 28.5, 31 29.5, 23 26 Z" fill="#DFB684" stroke="#9C7142" stroke-width="1.3"/>
        <path d="M32 18.5 Q45 15.5 56 19" fill="none" stroke="#F4D7B0" stroke-width="1.3" stroke-linecap="round" opacity="0.75"/>
        <line x1="44" y1="14" x2="45" y2="11" stroke="#9C7142" stroke-width="1.8" stroke-linecap="round"/>
        <!-- 灵动柳叶眉 + 闪烁大眼（带微翘睫毛与双高光！） -->
        <path d="M33.2 35.5 Q36.8 34 40 35.2" fill="none" stroke="#5C3828" stroke-width="1.2" stroke-linecap="round"/>
        <path d="M48 35.2 Q51.2 34 54.8 35.5" fill="none" stroke="#5C3828" stroke-width="1.2" stroke-linecap="round"/>
        <ellipse cx="37" cy="40" rx="2.6" ry="2.9" fill="#35201A"/>
        <circle cx="37.8" cy="39" r="1.05" fill="#FFFFFF"/>
        <circle cx="36.2" cy="41.4" r="0.55" fill="#FFFFFF" opacity="0.8"/>
        <path d="M33.5 38.6 Q37 36.2 40.2 38.4" fill="none" stroke="#2D1A15" stroke-width="1.3" stroke-linecap="round"/>
        <ellipse cx="51" cy="40" rx="2.6" ry="2.9" fill="#35201A"/>
        <circle cx="51.8" cy="39" r="1.05" fill="#FFFFFF"/>
        <circle cx="50.2" cy="41.4" r="0.55" fill="#FFFFFF" opacity="0.8"/>
        <path d="M47.8 38.4 Q51 36.2 54.5 38.6" fill="none" stroke="#2D1A15" stroke-width="1.3" stroke-linecap="round"/>
        <!-- 柔雾桃粉腮红 + 明艳玫瑰唇笑 -->
        <ellipse cx="32.5" cy="44.8" rx="3.4" ry="2" fill="#FF98A0" opacity="0.55"/>
        <ellipse cx="55.5" cy="44.8" rx="3.4" ry="2" fill="#FF98A0" opacity="0.55"/>
        <path d="M40.8 47.4 Q44 50.4 47.2 47.4 Q44 48.2 40.8 47.4 Z" fill="#E36E6E" stroke="#C45252" stroke-width="0.9" stroke-linejoin="round"/>
      `;
    }
    return `<svg viewBox="0 0 88 80" class="char-avatar-svg" xmlns="http://www.w3.org/2000/svg"><defs>${defs}<clipPath id="${uid}_clip"><rect x="2" y="2" width="84" height="76" rx="20"/></clipPath></defs><rect x="2" y="2" width="84" height="76" rx="20" fill="url(#${uid}_bg)"/><g clip-path="url(#${uid}_clip)">${inner}</g><rect x="2" y="2" width="84" height="76" rx="20" fill="none" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"/></svg>`;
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
        athlete: { coat: '#1F2E3D', pants: '#222A33', scarf: 'none' },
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
        // 紧身深蓝运动短袖胸肌线条 + 活力橙袖口滚边
        ctx.strokeStyle = '#3B556E';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-10, -8); ctx.quadraticCurveTo(-5, -4, -1, -7);
        ctx.moveTo(1, -7); ctx.quadraticCurveTo(5, -4, 10, -8);
        ctx.stroke();
        ctx.strokeStyle = '#E86A33';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-16, -15); ctx.lineTo(-16, -9);
        ctx.moveTo(16, -15); ctx.lineTo(16, -9);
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

      // 手臂（运动男为短袖裸露结实肌肉臂，其余为外套袖）
      ctx.strokeStyle = id === 'athlete' ? '#E3AA7E' : o.coat;
      ctx.lineWidth = id === 'athlete' ? 8.2 : 6.5;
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

      // 飘扬围巾/领巾（短袖运动男不围围巾，露清爽圆领）
      if (o.scarf !== 'none') {
        ctx.fillStyle = o.scarf;
        ctx.beginPath();
        ctx.roundRect(-13, -22, 26, 7, 3);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(10, -18);
        ctx.quadraticCurveTo(24, -15 + wave, 29, -6 + wave);
        ctx.quadraticCurveTo(17, -7, 10, -13);
        ctx.fill();
      }

      // 在顶部画头
      ctx.translate(0, -33);
      ctx.scale(0.92, 0.92);
    }

    // 优先在圆形徽章/头像模式下渲染精绘头像图（支持所有已配置 avatarImage 的主角）
    const avImg = CHAR_AVATAR_IMGS[id];
    if (mode === 'head' && avImg && avImg.complete && avImg.naturalWidth > 0) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, -1, 14.8, 0, Math.PI * 2);
      ctx.clip();
      ctx.drawImage(avImg, -16, -17, 32, 32);
      ctx.restore();
      ctx.restore();
      return;
    }

    // 头部绘制（基准半径 ~14px，同步软萌动物腮红高光 & 帅气美丽五官）
    if (id === 'capybara') {
      ctx.fillStyle = '#A66D3F';
      ctx.beginPath(); ctx.arc(-10, -9, 4.2, 0, Math.PI * 2); ctx.arc(10, -9, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#C99361';
      ctx.beginPath(); ctx.ellipse(0, 0.5, 14.5, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(247, 148, 158, 0.58)';
      ctx.beginPath(); ctx.ellipse(-8.5, 3.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.ellipse(8.5, 3.5, 3, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#362010'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(-5, -1, 2.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(5, -1, 2.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = '#F58D2E';
      ctx.beginPath(); ctx.ellipse(0, -12.8, 5, 4.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#52A858';
      ctx.beginPath(); ctx.arc(3.5, -16.5, 2, 0, Math.PI * 2); ctx.fill();
    } else if (id === 'panda') {
      ctx.fillStyle = '#232830';
      ctx.beginPath(); ctx.arc(-10.5, -10, 5.4, 0, Math.PI * 2); ctx.arc(10.5, -10, 5.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = '#232830'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0.5, 14, 12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#232830';
      ctx.beginPath(); ctx.ellipse(-5.6, -1, 4.2, 3.4, -0.32, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(5.6, -1, 4.2, 3.4, 0.32, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-4.9, -1.8, 1.5, 0, Math.PI * 2); ctx.arc(4.9, -1.8, 1.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 154, 168, 0.72)';
      ctx.beginPath(); ctx.ellipse(-9.5, 4.2, 2.8, 1.7, 0, 0, Math.PI * 2); ctx.ellipse(9.5, 4.2, 2.8, 1.7, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#232830';
      ctx.beginPath(); ctx.ellipse(0, 3.2, 2.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF7B93';
      ctx.beginPath(); ctx.arc(0, 6.2, 1.6, 0, Math.PI); ctx.fill();
    } else if (id === 'shiba') {
      ctx.fillStyle = '#E69B45';
      ctx.beginPath(); ctx.moveTo(-12, -4); ctx.lineTo(-13.5, -16); ctx.lineTo(-3.5, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(12, -4); ctx.lineTo(13.5, -16); ctx.lineTo(3.5, -10); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, 0.5, 14, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFF8EB';
      ctx.beginPath(); ctx.ellipse(0, 5, 11.5, 6.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#231D1A';
      ctx.beginPath(); ctx.arc(-5.2, -1.2, 1.9, 0, Math.PI * 2); ctx.arc(5.2, -1.2, 1.9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-4.6, -1.8, 0.7, 0, Math.PI * 2); ctx.arc(5.8, -1.8, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 156, 166, 0.65)';
      ctx.beginPath(); ctx.ellipse(-9, 3.8, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.ellipse(9, 3.8, 2.6, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#231D1A';
      ctx.beginPath(); ctx.ellipse(0, 2.5, 2.2, 1.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FF7C95';
      ctx.beginPath(); ctx.arc(0, 6, 1.8, 0, Math.PI); ctx.fill();
    } else if (id === 'coder') {
      ctx.fillStyle = '#F9DAC3';
      ctx.beginPath(); ctx.ellipse(0, 0.5, 11.5, 12.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#212832';
      ctx.beginPath(); ctx.arc(0, -3.5, 12.8, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
      ctx.strokeStyle = '#394657'; ctx.lineWidth = 1.25;
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.beginPath(); ctx.roundRect(-9.2, -3, 7.6, 5.2, 2); ctx.roundRect(1.6, -3, 7.6, 5.2, 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-1.6, -0.5); ctx.lineTo(1.6, -0.5); ctx.stroke();
      ctx.fillStyle = '#1F2630';
      ctx.beginPath(); ctx.arc(-5.4, -0.5, 1.4, 0, Math.PI * 2); ctx.arc(5.4, -0.5, 1.4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#9C6550'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 4.8, 2.8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    } else if (id === 'athlete') {
      // 优先在圆形徽章/头像模式下渲染精绘头像图，保持全端高颜值一致
      const avImg = CHAR_AVATAR_IMGS.athlete;
      if (mode === 'head' && avImg && avImg.complete && avImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(0, -1, 14.5, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(avImg, -16, -17, 32, 32);
        ctx.restore();
      } else {
        // 清爽健壮运动男矢量头像（全身模式或图片未就绪兜底）
        ctx.fillStyle = '#EAB58A';
        ctx.beginPath();
        ctx.ellipse(0, 0.5, 11.4, 12.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#1C2229';
        ctx.beginPath();
        ctx.arc(0, -3.5, 11.6, Math.PI * 1.02, Math.PI * 1.98);
        ctx.lineTo(10.5, -5.8);
        ctx.lineTo(-10.5, -5.8);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#1C2229'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-7.8, -3.2); ctx.lineTo(-2.6, -3.4); ctx.moveTo(2.6, -3.4); ctx.lineTo(7.8, -3.2); ctx.stroke();
        ctx.fillStyle = '#1B2128';
        ctx.beginPath(); ctx.arc(-5.2, -0.4, 1.6, 0, Math.PI * 2); ctx.arc(5.2, -0.4, 1.6, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(-4.7, -0.9, 0.6, 0, Math.PI * 2); ctx.arc(5.7, -0.9, 0.6, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#7A4528'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0.3, 4.4, 3, 0.12 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      }
    } else {
      ctx.fillStyle = '#5C3426';
      ctx.beginPath(); ctx.ellipse(0, 2, 14, 14.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE2CF';
      ctx.beginPath(); ctx.ellipse(0, 0.6, 10.8, 12, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#DFB684';
      ctx.beginPath(); ctx.ellipse(0, -10.5, 13.8, 5.6, -0.08, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#35201A';
      ctx.beginPath(); ctx.arc(-4.5, -0.2, 1.8, 0, Math.PI * 2); ctx.arc(4.5, -0.2, 1.8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(-4, -0.8, 0.7, 0, Math.PI * 2); ctx.arc(5, -0.8, 0.7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255, 152, 160, 0.55)';
      ctx.beginPath(); ctx.ellipse(-7.5, 3.2, 2.4, 1.4, 0, 0, Math.PI * 2); ctx.ellipse(7.5, 3.2, 2.4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E36E6E';
      ctx.beginPath(); ctx.ellipse(0, 5.6, 2.4, 1.2, 0, 0, Math.PI * 2); ctx.fill();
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
    scene_is_aurora: { x: 0.78, y: 0.79, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_is_bluelagoon: { x: 0.78, y: 0.79, scale: 0.86, cheer: false, prop: 'scarf' },
    scene_is_geyser: { x: 0.78, y: 0.79, scale: 0.86, cheer: true, prop: 'camera' },
    scene_is_waterfall: { x: 0.78, y: 0.79, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_is_blacksand: { x: 0.24, y: 0.79, scale: 0.90, cheer: false, prop: 'camera' },
    scene_is_glacier: { x: 0.76, y: 0.80, scale: 0.88, cheer: false, prop: 'camera' },
    scene_is_highland: { x: 0.22, y: 0.78, scale: 0.86, cheer: true, prop: 'scarf' },
    scene_is_kirkjufell: { x: 0.77, y: 0.78, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_is_whale: { x: 0.22, y: 0.76, scale: 0.84, cheer: true, prop: 'camera' },
    scene_hk_sapporo: { x: 0.20, y: 0.80, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_hk_hakodate: { x: 0.79, y: 0.80, scale: 0.88, cheer: true, prop: 'camera' },
    scene_hk_otaru: { x: 0.76, y: 0.80, scale: 0.88, cheer: false, prop: 'scarf' },
    scene_hk_niseko: { x: 0.75, y: 0.79, scale: 0.90, cheer: true, prop: 'scarf' },
    scene_hk_toya: { x: 0.22, y: 0.79, scale: 0.86, cheer: false, prop: 'camera' },
    scene_hk_penguin: { x: 0.80, y: 0.80, scale: 0.88, cheer: true, prop: 'scarf' },
    scene_hk_biei: { x: 0.76, y: 0.78, scale: 0.88, cheer: false, prop: 'camera' },
    scene_hk_noboribetsu: { x: 0.78, y: 0.79, scale: 0.86, cheer: false, prop: 'scarf' },
    scene_ph_cebu: { x: 0.78, y: 0.79, scale: 0.86, cheer: true, prop: 'camera' },
    scene_ph_dive: { x: 0.24, y: 0.76, scale: 0.82, cheer: true, prop: 'none' },
    scene_ph_vinejump: { x: 0.22, y: 0.74, scale: 0.84, cheer: true, prop: 'none' },
    scene_ph_oslob: { x: 0.20, y: 0.76, scale: 0.82, cheer: true, prop: 'camera' },
    scene_ph_bohol: { x: 0.78, y: 0.79, scale: 0.88, cheer: true, prop: 'camera' },
    scene_ph_starfish: { x: 0.78, y: 0.79, scale: 0.88, cheer: true, prop: 'none' },
    scene_ph_coron: { x: 0.76, y: 0.79, scale: 0.86, cheer: false, prop: 'camera' },
    scene_ph_boracay: { x: 0.78, y: 0.80, scale: 0.88, cheer: true, prop: 'camera' },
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
      athlete: { coat: '#1F2E3D', pants: '#222A33', scarf: 'none' },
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
        <ellipse cx="0" cy="0.5" rx="11.4" ry="12.2" fill="#EAB58A" stroke="#A66D45" stroke-width="1"/>
        <path d="M-11.2 -4 C-11 -13, 11 -13, 11.2 -4 L9.5 -6.5 L-9.5 -6.5 Z" fill="#1C2229"/>
        <path d="M-7.5 -3 L-2.5 -3.3 M2.5 -3.3 L7.5 -3" stroke="#1C2229" stroke-width="1.7" stroke-linecap="round"/>
        <circle cx="-5" cy="-0.4" r="1.5" fill="#1B2128"/><circle cx="5" cy="-0.4" r="1.5" fill="#1B2128"/>`;
    } else {
      headSvg = `
        <circle cx="0" cy="1" r="13.5" fill="#5C3828"/>
        <circle cx="0" cy="0.5" r="11.5" fill="#FAD9C1"/>
        <ellipse cx="0" cy="-10.5" rx="13.5" ry="5.5" transform="rotate(-5 0 -10.5)" fill="#D9B382" stroke="#9B7245" stroke-width="1.1"/>
        <circle cx="-4.5" cy="0" r="1.5" fill="#2C2220"/>
        <circle cx="4.5" cy="0" r="1.5" fill="#2C2220"/>`;
    }

    const armCol = id === 'athlete' ? '#E3AA7E' : o.coat;
    const armW = id === 'athlete' ? '8' : '6.5';
    const armsSvg = spot.cheer
      ? `<path d="M-15 -14 L-27 -36 M15 -14 L27 -36" stroke="${armCol}" stroke-width="${armW}" stroke-linecap="round"/>`
      : `<path d="M-15 -10 L-23 3 M15 -10 L23 3" stroke="${armCol}" stroke-width="${armW}" stroke-linecap="round"/>`;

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
          ? `<path d="M-10 -8 Q-5 -4 -1 -7 M1 -7 Q5 -4 10 -8" fill="none" stroke="#3B556E" stroke-width="1.6" stroke-linecap="round"/><line x1="-16" y1="-15" x2="-16" y2="-9" stroke="#E86A33" stroke-width="2"/><line x1="16" y1="-15" x2="16" y2="-9" stroke="#E86A33" stroke-width="2"/>`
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
          ${o.scarf !== 'none' ? `<rect x="-13" y="-22" width="26" height="7" rx="3" fill="${o.scarf}"/><path d="M10 -18 Q24 -13 29 -4 Q17 -7 10 -13 Z" fill="${o.scarf}"/>` : ''}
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
          <ellipse cx="9" cy="7.8" rx="5.5" ry="5.8" fill="#EAB58A"/>
          <path d="M3.6 5.6 C3.8 1, 14.2 1, 14.4 5.6 L13.2 4.2 L4.8 4.2 Z" fill="#1C2229"/>
          <circle cx="12.2" cy="7.2" r="1.1" fill="#1B2128"/>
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

  // 菲律宾海滩旅拍专属：泳装款式配置（人类男角色裸上身+单穿泳裤/裤衩秀健壮肌肉；人类女角色/动物也有专属海滩泳装）
  function getSwimwearCatalog(charId) {
    if (charId === 'film_girl') {
      return [
        { id: 'coral_bikini', label: '👙 珊瑚比基尼', short: '珊瑚比基尼' },
        { id: 'ocean_onepiece', label: '🩱 玻璃海连体', short: '玻璃海连体' },
        { id: 'sport_trunks', label: '🩳 健美短裤装', short: '健美短裤装' },
        { id: 'obsidian', label: '🖤 酷黑金边装', short: '酷黑金边装' },
      ];
    }
    if (charId === 'coder' || charId === 'athlete') {
      return [
        { id: 'tropical', label: '🩳 椰林花裤衩', short: '椰林花裤衩' },
        { id: 'briefs', label: '🩲 竞速三角裤', short: '竞速三角裤' },
        { id: 'stripe', label: '🩳 复古条纹裤', short: '复古条纹裤' },
        { id: 'obsidian', label: '🩳 酷黑型男裤', short: '酷黑型男裤' },
      ];
    }
    return [
      { id: 'tropical', label: '🩳 热带花裤衩', short: '热带花裤衩' },
      { id: 'duck_ring', label: '🛟 鸭鸭游泳圈', short: '鸭鸭游泳圈' },
      { id: 'stripe', label: '🕶️ 条纹冲浪裤', short: '条纹冲浪裤' },
      { id: 'obsidian', label: '🌺 酷黑沙滩裤', short: '酷黑沙滩裤' },
    ];
  }

  // 海滩泳装全身立绘绘制器（原点在腰部中心，适合大尺寸全屏旅拍）
  function drawCharacterSwimwearCanvas(ctx, charId, x, y, scale = 1, opts = {}) {
    const id = charId || 'capybara';
    const outfitId = opts.outfitId || (id === 'film_girl' ? 'coral_bikini' : 'tropical');
    const pose = opts.pose || 'flex'; // 'flex' | 'peace' | 'surf'
    const wave = opts.wave || 0;
    const isHumanMale = id === 'coder' || id === 'athlete';
    const isHumanFemale = id === 'film_girl';

    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // 脚底白沙阴影
    ctx.fillStyle = 'rgba(28, 42, 48, 0.22)';
    ctx.beginPath();
    ctx.ellipse(0, 60, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // 抱冲浪板姿势时，先在背后画一块热带冲浪板
    if (pose === 'surf') {
      ctx.save();
      ctx.translate(22, -4);
      ctx.rotate(0.16);
      const sbGrad = ctx.createLinearGradient(-12, -52, 14, 52);
      sbGrad.addColorStop(0, '#FF6B57');
      sbGrad.addColorStop(0.5, '#FFE066');
      sbGrad.addColorStop(1, '#26C6DA');
      ctx.fillStyle = sbGrad;
      ctx.strokeStyle = '#FFFDF8';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, -56);
      ctx.bezierCurveTo(16, -34, 17, 26, 9, 54);
      ctx.lineTo(-9, 54);
      ctx.bezierCurveTo(-17, 26, -16, -34, 0, -56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 冲浪板中线条纹
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, -50);
      ctx.lineTo(0, 50);
      ctx.stroke();
      ctx.restore();
    }

    if (isHumanMale) {
      // ===== 人类男性：日系夏旅插画风 · 自然流线型健壮身材 + 裸上身单穿裤衩（彻底告别关节人） =====
      const skinLight = id === 'athlete' ? '#F6C9A4' : '#FBD9BE';
      const skinMid = id === 'athlete' ? '#E4A77A' : '#EFBE98';
      const skinShade = id === 'athlete' ? '#C48155' : '#D39A72';
      const skinDeep = id === 'athlete' ? 'rgba(148, 82, 44, 0.34)' : 'rgba(164, 100, 62, 0.28)';
      const outlineCol = id === 'athlete' ? 'rgba(116, 62, 34, 0.65)' : 'rgba(130, 78, 48, 0.58)';

      // 1) 自然微侧站姿（Contrapposto）健壮双腿：流畅贝塞尔曲线 + 柔和股四头肌光影
      const drawOrganicLeg = (isLeft) => {
        const s = isLeft ? -1 : 1;
        const hipShift = isLeft ? -0.8 : 1.2;
        const legGrad = ctx.createLinearGradient(s * 14, 16, s * 2, 58);
        legGrad.addColorStop(0, isLeft ? skinShade : skinLight);
        legGrad.addColorStop(0.55, skinMid);
        legGrad.addColorStop(1, skinShade);
        ctx.fillStyle = legGrad;
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(s * 2.2 + hipShift, 18);
        // 外侧大腿股四头肌自然弧线 -> 膝盖微收 -> 小腿肚饱满弧线 -> 脚踝
        ctx.bezierCurveTo(s * 14.5 + hipShift, 22, s * 15.2 + hipShift, 34, s * 11.4 + hipShift, 41);
        ctx.bezierCurveTo(s * 13.4 + hipShift, 46, s * 12.2 + hipShift, 53, s * 9.2 + hipShift, 58.5);
        // 自然赤脚轮廓
        ctx.quadraticCurveTo(s * 12.2 + hipShift, 60.5, s * 11.2 + hipShift, 62);
        ctx.lineTo(s * 3.8 + hipShift, 62);
        ctx.quadraticCurveTo(s * 3.8 + hipShift, 58.5, s * 4.4 + hipShift, 57);
        // 内侧小腿 -> 膝内侧 -> 大腿内侧
        ctx.bezierCurveTo(s * 3.2 + hipShift, 50, s * 4.4 + hipShift, 44, s * 3.6 + hipShift, 39);
        ctx.bezierCurveTo(s * 2.4 + hipShift, 31, s * 1.4 + hipShift, 24, s * 1.2 + hipShift, 18);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // 柔和的股四头肌与膝盖明暗面（非生硬线条）
        ctx.fillStyle = skinDeep;
        ctx.beginPath();
        ctx.ellipse(s * 6.4 + hipShift, 33, 2.4, 7.5, s * 0.12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255, 242, 226, 0.30)';
        ctx.beginPath();
        ctx.ellipse(s * 10.2 + hipShift, 29, 2.0, 6.2, -s * 0.08, 0, Math.PI * 2);
        ctx.fill();
      };
      drawOrganicLeg(true);
      drawOrganicLeg(false);

      // 2) 一体化流线型手臂 + 宽肩倒三角裸上身（无缝衔接，绝无方框接头）
      const bodyGrad = ctx.createLinearGradient(-22, -32, 22, 18);
      bodyGrad.addColorStop(0, skinShade);
      bodyGrad.addColorStop(0.28, skinLight);
      bodyGrad.addColorStop(0.72, skinMid);
      bodyGrad.addColorStop(1, skinShade);

      // 先画自然手臂（位于躯干下方/同层融合，无断层黑线）
      const drawFlowArm = (side, armMode) => {
        ctx.save();
        ctx.fillStyle = bodyGrad;
        ctx.strokeStyle = outlineCol;
        ctx.lineWidth = 1.15;
        ctx.lineJoin = 'round';
        ctx.lineCap = 'round';

        if (armMode === 'hip') {
          // 帅气自然叉腰姿势（凸显肩宽与背阔肌倒三角）
          ctx.beginPath();
          ctx.moveTo(side * 16, -24);
          ctx.bezierCurveTo(side * 27, -21, side * 31, -10, side * 26.5, -1);
          ctx.bezierCurveTo(side * 24, 5, side * 17.5, 11, side * 13.5, 13);
          ctx.quadraticCurveTo(side * 10.5, 13.5, side * 11, 10.5);
          ctx.bezierCurveTo(side * 15, 7.5, side * 19.5, 3, side * 20.5, -3);
          ctx.bezierCurveTo(side * 21.5, -9, side * 18.5, -13, side * 14, -14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        } else if (armMode === 'behind_head') {
          // 阳光单手抚后脑/展示饱满肱二头肌与胸背线条（自然帅气，绝非僵硬举双拳！）
          ctx.beginPath();
          ctx.moveTo(side * 15.5, -24);
          ctx.bezierCurveTo(side * 26, -27, side * 32, -34, side * 26.5, -42);
          ctx.bezierCurveTo(side * 22, -47, side * 12, -48, side * 6, -46);
          ctx.quadraticCurveTo(side * 5, -42, side * 9, -41.5);
          ctx.bezierCurveTo(side * 15, -41.5, side * 20, -40, side * 21, -35.5);
          ctx.bezierCurveTo(side * 21.5, -30, side * 18, -21, side * 14.5, -16);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // 肱二头肌柔和暖光隆起
          ctx.fillStyle = 'rgba(255, 240, 224, 0.36)';
          ctx.beginPath();
          ctx.ellipse(side * 23, -29, 3.6, 2.0, -side * 0.55, 0, Math.PI * 2);
          ctx.fill();
        } else if (armMode === 'wave') {
          // 阳光随性挥手/比耶
          ctx.beginPath();
          ctx.moveTo(side * 16, -24);
          ctx.bezierCurveTo(side * 25, -23, side * 31, -28, side * 32.5, -39);
          ctx.quadraticCurveTo(side * 33.5, -43, side * 30.5, -43.5);
          ctx.quadraticCurveTo(side * 27.5, -43.5, side * 26.5, -39);
          ctx.bezierCurveTo(side * 25, -32, side * 21, -25, side * 15, -15);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // 精致手掌与 V 字比耶指
          ctx.strokeStyle = skinMid;
          ctx.lineWidth = 2.1;
          ctx.beginPath();
          ctx.moveTo(side * 30, -42); ctx.lineTo(side * 28.5, -48.5);
          ctx.moveTo(side * 31.5, -42); ctx.lineTo(side * 34, -48);
          ctx.stroke();
        } else {
          // 自然健壮垂臂（顺滑大臂三角肌 -> 小臂 -> 修长自然手掌）
          ctx.beginPath();
          ctx.moveTo(side * 16, -24);
          ctx.bezierCurveTo(side * 24.5, -20, side * 26.5, -9, side * 25, 2);
          ctx.bezierCurveTo(side * 24.2, 9, side * 22.8, 16, side * 20.5, 20.5);
          ctx.quadraticCurveTo(side * 18.2, 22, side * 16.8, 19.5);
          ctx.bezierCurveTo(side * 18.2, 13, side * 18.5, 5, side * 17.6, -4);
          ctx.bezierCurveTo(side * 17, -10, side * 15.5, -13, side * 14, -14);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          // 三角肌柔光
          ctx.fillStyle = 'rgba(255, 240, 224, 0.30)';
          ctx.beginPath();
          ctx.ellipse(side * 20.5, -16, 2.5, 4.8, side * 0.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      };

      if (pose === 'flex') {
        drawFlowArm(-1, 'hip');
        drawFlowArm(1, 'behind_head');
      } else if (pose === 'peace') {
        drawFlowArm(-1, 'hip');
        drawFlowArm(1, 'wave');
      } else {
        drawFlowArm(-1, 'rest');
        drawFlowArm(1, 'hip');
      }

      // 3) 颈部 + 斜方肌 + 宽肩倒三角躯干（一笔连贯有机曲线）
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-5.2, -37);
      ctx.quadraticCurveTo(-6.2, -29.5, -12, -27);
      // 左肩三角肌自然圆润曲线
      ctx.bezierCurveTo(-19, -25.5, -22, -20, -19.5, -11);
      // 背阔肌 -> 精瘦劲腰
      ctx.bezierCurveTo(-17.5, -4, -14.2, 4, -13.2, 15.5);
      ctx.lineTo(13.2, 15.5);
      ctx.bezierCurveTo(14.2, 4, 17.5, -4, 19.5, -11);
      // 右肩三角肌自然圆润曲线
      ctx.bezierCurveTo(22, -20, 19, -25.5, 12, -27);
      ctx.quadraticCurveTo(6.2, -29.5, 5.2, -37);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 4) 柔和日系插画风肌肉光影（用半透明明暗块塑形，告别生硬黑线网格！）
      // 下巴投影到颈部
      ctx.fillStyle = skinDeep;
      ctx.beginPath();
      ctx.ellipse(0, -34, 5.2, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();

      // 锁骨与胸肌上部暖高光
      ctx.fillStyle = 'rgba(255, 245, 232, 0.36)';
      ctx.beginPath();
      ctx.ellipse(-7.5, -18.5, 5.8, 3.2, -0.14, 0, Math.PI * 2);
      ctx.ellipse(7.5, -18.5, 5.8, 3.2, 0.14, 0, Math.PI * 2);
      ctx.fill();

      // 饱满胸肌下缘柔和暗面（立体健壮感来源）
      ctx.fillStyle = skinDeep;
      ctx.beginPath();
      ctx.moveTo(-15.5, -15.5);
      ctx.quadraticCurveTo(-8.5, -10.2, -1.0, -13.2);
      ctx.quadraticCurveTo(-8.2, -12.4, -15.5, -15.5);
      ctx.moveTo(15.5, -15.5);
      ctx.quadraticCurveTo(8.5, -10.2, 1.0, -13.2);
      ctx.quadraticCurveTo(8.2, -12.4, 15.5, -15.5);
      ctx.fill();

      // 精雕细琢的柔和胸肌线 & 锁骨轻描
      ctx.strokeStyle = 'rgba(138, 76, 40, 0.45)';
      ctx.lineWidth = 1.15;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-11.5, -24.5); ctx.quadraticCurveTo(-6, -23.4, -1.8, -24.8);
      ctx.moveTo(11.5, -24.5); ctx.quadraticCurveTo(6, -23.4, 1.8, -24.8);
      ctx.moveTo(-15, -15); ctx.quadraticCurveTo(-8, -11.2, -1.2, -13.2);
      ctx.moveTo(15, -15); ctx.quadraticCurveTo(8, -11.2, 1.2, -13.2);
      ctx.stroke();

      // 自然立体的腹肌光影块 + 腹外斜肌 + 人鱼线（柔和体块而非方格线条！）
      ctx.fillStyle = 'rgba(156, 88, 48, 0.16)';
      // 右侧腹侧阴影增强立体感
      ctx.beginPath();
      ctx.moveTo(8.5, -10);
      ctx.quadraticCurveTo(13.5, 1, 11.8, 13.5);
      ctx.lineTo(7.2, 13.5);
      ctx.quadraticCurveTo(8.2, 2, 7.2, -10);
      ctx.closePath();
      ctx.fill();
      // 柔和六块腹肌高光点 + 淡腹中线
      ctx.fillStyle = 'rgba(255, 242, 226, 0.25)';
      [-6.8, -1.2, 4.4].forEach((ay, idx) => {
        const w = idx === 2 ? 3.2 : 3.6;
        ctx.beginPath();
        ctx.ellipse(-4.0, ay, w, 2.0, 0, 0, Math.PI * 2);
        ctx.ellipse(4.0, ay, w, 2.0, 0, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.strokeStyle = 'rgba(148, 84, 46, 0.34)';
      ctx.lineWidth = 1.05;
      ctx.beginPath();
      ctx.moveTo(0, -11.5); ctx.lineTo(0, 8.5);
      // 人鱼线 V-line
      ctx.moveTo(-10.5, 6.2); ctx.quadraticCurveTo(-8.5, 10.5, -6.2, 13.2);
      ctx.moveTo(10.5, 6.2); ctx.quadraticCurveTo(8.5, 10.5, 6.2, 13.2);
      ctx.stroke();

      // 5) 单穿高质感泳裤 / 裤衩（4 款可选，带立体褶皱光影）
      ctx.save();
      // 泳裤腰头投向皮肤的微弱阴影
      ctx.fillStyle = 'rgba(25, 35, 45, 0.16)';
      ctx.fillRect(-13.5, 11.5, 27, 2.2);

      if (outfitId === 'briefs') {
        // 🩲 竞速型男三角泳裤
        const bGrad = ctx.createLinearGradient(-14, 12, 14, 29);
        bGrad.addColorStop(0, '#123147');
        bGrad.addColorStop(0.45, '#225A7E');
        bGrad.addColorStop(1, '#0E2638');
        ctx.fillStyle = bGrad;
        ctx.strokeStyle = '#091A28';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(-13.8, 12.5);
        ctx.lineTo(13.8, 12.5);
        ctx.lineTo(13.2, 19.8);
        ctx.quadraticCurveTo(6.2, 25.5, 2.2, 28.5);
        ctx.lineTo(-2.2, 28.5);
        ctx.quadraticCurveTo(-6.2, 25.5, -13.2, 19.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // 白色侧边竞速流线 + 抽绳
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.fillRect(-13.5, 13.4, 2.3, 5.6);
        ctx.fillRect(11.2, 13.4, 2.3, 5.6);
        ctx.strokeStyle = 'rgba(130, 212, 232, 0.8)';
        ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(-13.2, 13.8); ctx.lineTo(13.2, 13.8); ctx.stroke();
      } else {
        const pal = outfitId === 'stripe'
          ? { top: '#E86A42', bot: '#C54E2A', sub: '#FFF6E8', trim: '#9B3A1E', cord: '#FFFDF8' }
          : outfitId === 'obsidian'
            ? { top: '#2A313B', bot: '#161A20', sub: '#E4C06E', trim: '#0D1014', cord: '#E9C46A' }
            : { top: '#188FA3', bot: '#0F6273', sub: '#FF7868', trim: '#0A4754', cord: '#FFFDF8' };

        const trGrad = ctx.createLinearGradient(-15, 12, 15, 31);
        trGrad.addColorStop(0, pal.top);
        trGrad.addColorStop(1, pal.bot);
        ctx.fillStyle = trGrad;
        ctx.strokeStyle = pal.trim;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(-14.0, 12);
        ctx.lineTo(14.0, 12);
        ctx.quadraticCurveTo(15.6, 21, 15.8, 30.2);
        ctx.quadraticCurveTo(9.5, 31.4, 2.8, 30.5);
        ctx.lineTo(0, 25.2);
        ctx.lineTo(-2.8, 30.5);
        ctx.quadraticCurveTo(-9.5, 31.4, -15.8, 30.2);
        ctx.quadraticCurveTo(-15.6, 21, -14.0, 12);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        if (outfitId === 'tropical') {
          ctx.fillStyle = '#FF7868';
          ctx.beginPath(); ctx.arc(-8.5, 20.5, 3.0, 0, Math.PI * 2); ctx.arc(9.2, 23.5, 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#FFE58A';
          ctx.beginPath(); ctx.arc(-8.5, 20.5, 1.1, 0, Math.PI * 2); ctx.arc(9.2, 23.5, 1.0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(130, 236, 198, 0.85)';
          ctx.beginPath(); ctx.ellipse(7.2, 17, 3.8, 1.4, -0.35, 0, Math.PI * 2); ctx.ellipse(-6.8, 26.5, 3.8, 1.4, 0.35, 0, Math.PI * 2); ctx.fill();
        } else if (outfitId === 'stripe') {
          ctx.fillStyle = pal.sub;
          ctx.fillRect(-14.4, 17.5, 28.8, 2.6);
          ctx.fillRect(-15.2, 23.8, 13.4, 2.4);
          ctx.fillRect(1.8, 23.8, 13.4, 2.4);
        } else if (outfitId === 'obsidian') {
          ctx.fillStyle = pal.sub;
          ctx.fillRect(-14.0, 12.2, 28.0, 2.1);
          ctx.fillRect(-14.8, 14.8, 1.7, 15.0);
          ctx.fillRect(13.1, 14.8, 1.7, 15.0);
        }

        // 裤头自然抽绳
        ctx.strokeStyle = pal.cord;
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 14.2); ctx.quadraticCurveTo(-2.4, 17.2, -3.0, 19.6);
        ctx.moveTo(0, 14.2); ctx.quadraticCurveTo(2.4, 17.2, 3.0, 19.6);
        ctx.stroke();
      }
      ctx.restore();

      // 6) 精绘日系插画风帅气头部（清晰下颌线、双耳、层次感发型与阳光神采）
      ctx.save();
      ctx.translate(0, -45.5);
      // 双耳
      ctx.fillStyle = skinMid;
      ctx.beginPath();
      ctx.ellipse(-10.8, 1.2, 2.2, 3.4, -0.1, 0, Math.PI * 2);
      ctx.ellipse(10.8, 1.2, 2.2, 3.4, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // 精致鹅蛋/硬朗下颌脸型
      const faceGrad = ctx.createLinearGradient(-10, -10, 10, 11);
      faceGrad.addColorStop(0, skinLight);
      faceGrad.addColorStop(1, skinMid);
      ctx.fillStyle = faceGrad;
      ctx.strokeStyle = outlineCol;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(-10.2, -4);
      ctx.bezierCurveTo(-10.6, 4.5, -7.2, 10.6, 0, 11.8);
      ctx.bezierCurveTo(7.2, 10.6, 10.6, 4.5, 10.2, -4);
      ctx.bezierCurveTo(10.0, -11.5, -10.0, -11.5, -10.2, -4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 发型：运动男为利落渐变寸头短发，程序员为蓬松微卷刘海 + 复古细框眼镜
      if (id === 'athlete') {
        ctx.fillStyle = '#1D242C';
        ctx.beginPath();
        ctx.moveTo(-10.6, -2.5);
        ctx.bezierCurveTo(-11.4, -10.2, -6.5, -14.2, 0, -14.0);
        ctx.bezierCurveTo(6.5, -14.2, 11.4, -10.2, 10.6, -2.5);
        ctx.lineTo(9.4, -5.8);
        ctx.quadraticCurveTo(4.2, -7.8, 0, -7.4);
        ctx.quadraticCurveTo(-4.2, -7.8, -9.4, -5.8);
        ctx.closePath();
        ctx.fill();
        // 顶部柔和发丝高光
        ctx.strokeStyle = 'rgba(255,255,255,0.16)';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.arc(0, -8.5, 6.2, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      } else {
        ctx.fillStyle = '#2B221E';
        ctx.beginPath();
        ctx.moveTo(-11.4, -1.5);
        ctx.bezierCurveTo(-12.5, -11.5, -6.2, -15.2, 0.5, -14.8);
        ctx.bezierCurveTo(7.5, -15.0, 12.6, -10.5, 11.4, -1.2);
        ctx.lineTo(8.8, -5.5);
        ctx.lineTo(5.6, -2.2);
        ctx.lineTo(2.0, -6.4);
        ctx.lineTo(-2.2, -2.4);
        ctx.lineTo(-6.2, -6.0);
        ctx.lineTo(-9.2, -3.0);
        ctx.closePath();
        ctx.fill();
      }

      // 剑眉与明亮有神的眼睛 + 高光点
      ctx.strokeStyle = '#1E232A';
      ctx.lineWidth = 1.5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-7.2, -2.8); ctx.quadraticCurveTo(-4.6, -3.8, -2.2, -3.0);
      ctx.moveTo(2.2, -3.0); ctx.quadraticCurveTo(4.6, -3.8, 7.2, -2.8);
      ctx.stroke();

      ctx.fillStyle = '#1B2128';
      ctx.beginPath();
      ctx.ellipse(-4.6, 0.1, 1.5, 1.7, 0, 0, Math.PI * 2);
      ctx.ellipse(4.6, 0.1, 1.5, 1.7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(-4.1, -0.5, 0.55, 0, Math.PI * 2);
      ctx.arc(5.1, -0.5, 0.55, 0, Math.PI * 2);
      ctx.fill();

      // 程序员圆框眼镜
      if (id === 'coder') {
        ctx.strokeStyle = '#3B4856';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.arc(-4.6, 0.2, 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(4.6, 0.2, 3.4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(-1.2, 0.2); ctx.lineTo(1.2, 0.2);
        ctx.stroke();
      }

      // 微红健康腮红 + 鼻梁轻影 + 自信阳光微笑
      ctx.fillStyle = 'rgba(235, 128, 108, 0.28)';
      ctx.beginPath();
      ctx.ellipse(-6.8, 2.8, 2.2, 1.1, 0, 0, Math.PI * 2);
      ctx.ellipse(6.8, 2.8, 2.2, 1.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(148, 86, 52, 0.45)';
      ctx.lineWidth = 1.0;
      ctx.beginPath(); ctx.moveTo(0.2, 0.6); ctx.lineTo(-0.3, 3.2); ctx.stroke();
      ctx.strokeStyle = '#8F4F32';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(0, 4.4, 3.1, 0.14 * Math.PI, 0.86 * Math.PI);
      ctx.stroke();
      ctx.restore();
    } else if (isHumanFemale) {
      // ===== 人类女性（胶片旅拍女）：阳光健美海滩泳装 =====
      const skinBase = '#FAD5BC';
      const lineCol = '#B87C60';

      // 双腿
      ctx.fillStyle = skinBase;
      ctx.strokeStyle = lineCol;
      ctx.lineWidth = 1.1;
      [-1, 1].forEach((side) => {
        ctx.beginPath();
        ctx.moveTo(side * 2.5, 18);
        ctx.quadraticCurveTo(side * 11, 30, side * 9, 44);
        ctx.lineTo(side * 7.5, 57);
        ctx.lineTo(side * 3.2, 57);
        ctx.lineTo(side * 1.8, 22);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });

      // 纤细健美腰身躯干
      ctx.fillStyle = skinBase;
      ctx.beginPath();
      ctx.moveTo(-6, -28);
      ctx.lineTo(-14, -22);
      ctx.quadraticCurveTo(-13, -10, -9.5, 2);
      ctx.quadraticCurveTo(-13, 12, -12, 19);
      ctx.lineTo(12, 19);
      ctx.quadraticCurveTo(13, 12, 9.5, 2);
      ctx.quadraticCurveTo(13, -10, 14, -22);
      ctx.lineTo(6, -28);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // 淡淡马甲线
      ctx.strokeStyle = 'rgba(184, 124, 96, 0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-3.2, -3); ctx.lineTo(-2.6, 8);
      ctx.moveTo(3.2, -3); ctx.lineTo(2.6, 8);
      ctx.stroke();

      // 手臂
      ctx.strokeStyle = skinBase;
      ctx.lineWidth = 5.6;
      ctx.lineCap = 'round';
      if (pose === 'peace' || pose === 'flex') {
        ctx.beginPath();
        ctx.moveTo(-13, -20); ctx.lineTo(-20, -4);
        ctx.moveTo(13, -20); ctx.lineTo(24, -36);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-13, -20); ctx.lineTo(-18, 4);
        ctx.moveTo(13, -20); ctx.lineTo(18, 4);
        ctx.stroke();
      }

      // 4 款泳装
      if (outfitId === 'ocean_onepiece') {
        ctx.fillStyle = '#0F8B9D';
        ctx.beginPath();
        ctx.moveTo(-10, -21); ctx.lineTo(-7, -14); ctx.lineTo(7, -14); ctx.lineTo(10, -21);
        ctx.lineTo(11, -7); ctx.quadraticCurveTo(8, 2, 12.2, 18);
        ctx.quadraticCurveTo(4, 25, 0, 26); ctx.quadraticCurveTo(-4, 25, -12.2, 18);
        ctx.quadraticCurveTo(-8, 2, -11, -7);
        ctx.closePath();
        ctx.fill();
      } else if (outfitId === 'sport_trunks') {
        ctx.fillStyle = '#2A9D8F';
        ctx.beginPath(); ctx.roundRect(-12, -19, 24, 12, 4); ctx.fill();
        ctx.fillStyle = '#1D3557';
        ctx.beginPath();
        ctx.moveTo(-12.5, 12); ctx.lineTo(12.5, 12); ctx.lineTo(13.5, 27);
        ctx.lineTo(2, 27); ctx.lineTo(0, 22); ctx.lineTo(-2, 27); ctx.lineTo(-13.5, 27);
        ctx.closePath(); ctx.fill();
      } else {
        const col = outfitId === 'obsidian' ? '#20242A' : '#E85D5A';
        const trim = outfitId === 'obsidian' ? '#E9C46A' : '#FFF1DC';
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.ellipse(-5.5, -13, 6.2, 4.8, 0.15, 0, Math.PI * 2); ctx.ellipse(5.5, -13, 6.2, 4.8, -0.15, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = trim; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-8, -17); ctx.lineTo(-6, -26); ctx.moveTo(8, -17); ctx.lineTo(6, -26); ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(-12.2, 13); ctx.lineTo(12.2, 13); ctx.quadraticCurveTo(5, 24, 0, 26); ctx.quadraticCurveTo(-5, 24, -12.2, 13);
        ctx.closePath(); ctx.fill();
      }

      // 头部 + 热带扶桑花发饰
      ctx.save();
      ctx.translate(0, -42);
      ctx.scale(1.05, 1.05);
      drawCharacterCanvas(ctx, id, 0, 0, 1, { mode: 'vector_head' });
      ctx.fillStyle = '#FF5E7E';
      ctx.beginPath(); ctx.arc(10.5, -7, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#FFE066';
      ctx.beginPath(); ctx.arc(10.5, -7, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else {
      // ===== 动物主角：软萌海滩泳裤 + 游泳圈 =====
      const furMap = { capybara: '#C99361', panda: '#FFFFFF', shiba: '#E69B45' };
      const fur = furMap[id] || '#C99361';

      // 短腿
      ctx.fillStyle = id === 'panda' ? '#262A2E' : fur;
      ctx.beginPath();
      ctx.roundRect(-12, 18, 9, 26, 4);
      ctx.roundRect(3, 18, 9, 26, 4);
      ctx.fill();

      // 圆滚滚毛茸茸身体
      ctx.fillStyle = fur;
      ctx.strokeStyle = 'rgba(40,30,20,0.35)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.roundRect(-20, -22, 40, 44, 16);
      ctx.fill();
      ctx.stroke();

      // 可爱小手
      ctx.strokeStyle = id === 'panda' ? '#262A2E' : fur;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      if (pose === 'flex' || pose === 'peace') {
        ctx.beginPath();
        ctx.moveTo(-18, -10); ctx.lineTo(-30, -26);
        ctx.moveTo(18, -10); ctx.lineTo(30, -26);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-18, -8); ctx.lineTo(-26, 6);
        ctx.moveTo(18, -8); ctx.lineTo(26, 6);
        ctx.stroke();
      }

      // 泳裤
      const shortsCol = outfitId === 'stripe' ? '#E86A33' : outfitId === 'obsidian' ? '#232930' : '#1696A8';
      ctx.fillStyle = shortsCol;
      ctx.beginPath();
      ctx.roundRect(-19, 8, 38, 17, 6);
      ctx.fill();
      if (outfitId === 'tropical') {
        ctx.fillStyle = '#FF6F61';
        ctx.beginPath(); ctx.arc(-9, 16, 3.2, 0, Math.PI * 2); ctx.arc(9, 17, 3, 0, Math.PI * 2); ctx.fill();
      } else if (outfitId === 'stripe') {
        ctx.fillStyle = '#FFF5E1';
        ctx.fillRect(-19, 14, 38, 3.5);
      }

      // 鸭鸭游泳圈
      if (outfitId === 'duck_ring') {
        ctx.fillStyle = '#FFD166';
        ctx.strokeStyle = '#E09F3E';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.ellipse(0, 6, 28, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 小鸭头
        ctx.beginPath(); ctx.arc(24, -2, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#F77F00';
        ctx.beginPath(); ctx.ellipse(29, -1, 3.5, 1.8, 0, 0, Math.PI * 2); ctx.fill();
      }

      // 动物头部
      ctx.save();
      ctx.translate(0, -34);
      ctx.scale(1.15, 1.15);
      drawCharacterCanvas(ctx, id, 0, 0, 1, { mode: 'vector_head' });
      // 墨镜彩蛋
      if (outfitId === 'stripe') {
        ctx.fillStyle = '#181E24';
        ctx.beginPath(); ctx.roundRect(-10, -4, 8.5, 5, 2); ctx.roundRect(1.5, -4, 8.5, 5, 2); ctx.fill();
        ctx.fillRect(-1.5, -2.5, 3, 1.6);
      }
      ctx.restore();
    }

    ctx.restore();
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
    getSwimwearCatalog,
    drawCharacterSwimwearCanvas,
    drawCharacterInPhoto,
    getSceneCharacterOverlaySVG,
  };
})();
