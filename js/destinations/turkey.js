// ============================================================
// 攻略副本 01：土耳其 6 日经典自驾环线
// 路线：卡帕多奇亚(格雷梅) → 图兹湖/棉花堡 → 费特希耶 → D400 沿海公路/卡什 → 安塔利亚
// ============================================================

window.DESTINATIONS = window.DESTINATIONS || {};

window.DESTINATIONS.turkey = {
  id: 'turkey',
  country: '土耳其',
  flag: '🇹🇷',
  name: '土耳其 · 星月与地中海 6 日自驾',
  shortName: '土耳其环线',
  subtitle: '卡帕热气球 · 棉花堡 · 费特希耶滑翔伞 · D400 最美沿海公路',
  days: 6,
  totalKm: 980,
  budgetLabel: '预算参考 ¥8k~1.2w / 人',
  bestSeason: '4–6月 / 9–10月',
  status: 'playable',
  heroImage: 'assets/hero.jpg',
  routeStops: ['格雷梅', '图兹湖', '棉花堡', '费特希耶', 'D400·卡什', '安塔利亚'],
  highlights: ['🎈 卡帕多奇亚热气球', '🪂 死海 1969m 滑翔伞', '🛣️ D400 沿海自驾', '🐱 伊斯坦布尔/卡什撸猫'],

  // 真实地理轮廓与站点坐标（用于生成可保存手机的高清手绘攻略地图，未来其他国家副本按同样结构扩展）
  mapData: {
    regionTitle: '安纳托利亚高原 · 地中海星月环线',
    seaLabels: [
      { text: '黑 海  Black Sea', x: 0.50, y: 0.08 },
      { text: '爱 琴 海', x: 0.09, y: 0.44 },
      { text: '地 中 海  Mediterranean Sea', x: 0.73, y: 0.91 },
    ],
    // 土耳其半岛简化真实轮廓（0~1 归一化坐标）
    landPolygon: [
      [0.14, 0.19], [0.28, 0.16], [0.46, 0.13], [0.68, 0.15], [0.89, 0.16],
      [0.95, 0.28], [0.94, 0.49], [0.87, 0.64], [0.76, 0.69], [0.68, 0.78],
      [0.62, 0.72], [0.51, 0.75], [0.44, 0.70], [0.36, 0.79], [0.27, 0.76],
      [0.20, 0.66], [0.16, 0.53], [0.18, 0.37], [0.14, 0.27],
    ],
    // 图兹湖真实位置（安卡拉与卡帕之间）
    saltLake: { x: 0.55, y: 0.41, rx: 0.022, ry: 0.036 },
    // 6 站真实相对地理坐标与路程标注
    pins: [
      { id: 'goreme', idx: 1, name: '格雷梅/卡帕', day: 'Day 1-2', tag: '🎈 热气球日出·玫瑰谷', x: 0.64, y: 0.47, labelPos: 'right', nextKm: '130km' },
      { id: 'tuz', idx: 2, name: '图兹湖', day: 'Day 3 AM', tag: '🪞 天空之镜盐湖', x: 0.55, y: 0.41, labelPos: 'top', nextKm: '360km' },
      { id: 'pamukkale', idx: 3, name: '棉花堡', day: 'Day 3 PM', tag: '♨️ 16:30 错峰落日池', x: 0.31, y: 0.56, labelPos: 'left', nextKm: '200km' },
      { id: 'fethiye', idx: 4, name: '费特希耶死海', day: 'Day 4', tag: '🪂 1969m 果冻海滑翔伞', x: 0.30, y: 0.73, labelPos: 'left', nextKm: '110km' },
      { id: 'kas', idx: 5, name: 'D400·卡什', day: 'Day 5', tag: '🛣️ 最美悬崖海滩·撸猫', x: 0.38, y: 0.78, labelPos: 'bottom', nextKm: '180km' },
      { id: 'antalya', idx: 6, name: '安塔利亚老城', day: 'Day 6', tag: '🏛️ 罗马古港日落收官', x: 0.48, y: 0.69, labelPos: 'right', nextKm: '' },
    ],
    practicalTips: [
      '1. 自驾规矩：左舵靠右行驶，提车确认含 HGS 高速贴纸，备好驾照翻译件。',
      '2. 热气球：格雷梅住 2 晚优先排第 1 个清晨飞，防大风停飞，务必穿冲锋衣。',
      '3. 滑翔伞：11:00–13:00 光线海水最果冻蓝，16:30 看落日，起飞前别吃太饱。',
      '4. D400 公路：费特希耶→卡什→安塔利亚方向靠海侧行驶，停车看海最顺手。',
    ],
  },

  // 真实行程节点（每日行程安排 + 景点核心玩法 + 实用避坑贴士）
  itinerary: [
    // ==================== DAY 1 ====================
    {
      id: 'day1_cappadocia_plan',
      day: 1,
      location: '卡帕多奇亚 · 格雷梅 (Göreme)',
      kmTarget: 80,
      biome: 'cappadocia',
      weather: 'clear',
      type: 'schedule', // 行程安排节点
      emoji: '📅',
      artBg: 'linear-gradient(135deg, #F5CBA7 0%, #E59866 100%)',
      title: 'Day 1 · 抵达格雷梅，安排首日行程',
      desc: '开着四驱瓦罐车驶入月球地貌般的卡帕多奇亚。明天清晨能否飞热气球全看风速，今天下午你怎么安排？',
      guideTip: '💡 真实攻略：热气球受风速影响常停飞，强烈建议在格雷梅至少住 2 晚，把热气球排在第一个清晨，停飞还有次日补救机会！',
      choices: [
        {
          label: '早点入住洞穴酒店养精蓄锐 + 预约明早头班热气球',
          sub: '行程稳妥 · 精力 +20 · 锁定明天 04:30 首飞窗口',
          effects: { energy: 20, mood: 12, score: 120 },
          setFlag: 'bookedFirstFlight',
          scheduleLog: 'Day 1 格雷梅洞穴酒店休整，锁定首班热气球',
          result: '傍晚在洞穴露台喝了杯土耳其苹果茶，看着夕阳把精灵烟囱染成琥珀色，为明早四点半起床攒足精力！',
        },
        {
          label: '立刻开四驱瓦罐冲「玫瑰谷」看日落越野！',
          sub: 'AWD 体验 · 油量 -10 · 精力 -8 · 心情 +25',
          requireAwdOrCar: ['wilderness', 'quattro'],
          isSpecial: true,
          effects: { fuel: -10, energy: -8, mood: 25, score: 220 },
          photo: {
            id: 'tr_rose_valley',
            title: '玫瑰谷日落越野',
            palette: ['#E59866', '#B9770E', '#FAD7A0'],
            icon: '🏜️',
            caption: '红岩峡谷与瓦罐车的火星大片',
          },
          scheduleLog: 'Day 1 瓦罐四驱探秘玫瑰谷日落',
          result: '普通两驱小车只能停在土路外，你的四驱瓦罐稳稳开上观景坡，独享整片玫瑰色峡谷日落！',
        },
        {
          label: '逛格雷梅小镇地毯店 + 吃瓦罐焖牛肉',
          sub: '轻松打卡 · 心情 +18 · 精力 +5',
          effects: { mood: 18, energy: 5, score: 100 },
          scheduleLog: 'Day 1 格雷梅小镇地毯屋与瓦罐焖肉',
          result: '服务员当场敲开滚烫的陶罐（Testi Kebab），牛肉香气扑鼻，阿豚头顶的橘子都晃动了两下。',
        },
      ],
    },

    // ==================== DAY 2（核心互动：热气球） ====================
    {
      id: 'day2_balloon',
      day: 2,
      location: '格雷梅峡谷 · 05:15 AM',
      kmTarget: 160,
      biome: 'cappadocia_dawn',
      weather: 'sunset',
      type: 'minigame_balloon', // 热气球控火升空小游戏！
      emoji: '🎈',
      artBg: 'linear-gradient(135deg, #F8C471 0%, #E67E22 100%)',
      title: 'Day 2 · 卡帕多奇亚百球齐飞！',
      desc: '凌晨 04:45 收到绿灯放飞通知！上百只彩色热气球正同时在精灵烟囱山谷中充气点火。准备登篮升空，掌控火焰高度抓拍日出大片！',
      guideTip: '💡 真实攻略：清晨高空比地面冷 8~10°C，一定要穿防风冲锋衣！站吊篮边缘角落视角最无遮挡。',
      minigameConfig: {
        durationSec: 12,
        windJacketBonus: 'jacket', // 携带防风冲锋衣提高容错与心情
        cameraBonus: 'camera', // 携带运动/拍立得相机拍照分更高
      },
      scheduleLog: 'Day 2 凌晨 05:15 卡帕多奇亚热气球日出飞行',
    },

    // ==================== DAY 3（长途自驾：图兹湖 + 棉花堡） ====================
    {
      id: 'day3_tuz_pamukkale',
      day: 3,
      location: '图兹湖 → 棉花堡 (Pamukkale)',
      kmTarget: 520,
      biome: 'pamukkale',
      weather: 'clear',
      type: 'event',
      emoji: '🏔️',
      artBg: 'linear-gradient(135deg, #AED6F1 0%, #F9EBEA 100%)',
      title: 'Day 3 · 穿越高原盐湖，奔赴雪白棉花堡',
      desc: '今日长途转场 360km！途经土耳其第二大湖「图兹湖」天空之镜，傍晚抵达雪白梯田温泉「棉花堡」。怎么规划停靠节奏？',
      guideTip: '💡 真实攻略：棉花堡中午紫外线极强且旅行团扎堆，建议 16:30 后从北门（希拉波利斯古城）进、赤脚走到南门看落日钙化池最绝！',
      choices: [
        {
          label: '图兹湖快拍 + 16:30 错峰进棉花堡看落日',
          sub: '最佳攻略节奏 · 需要 📸 相机可拍双大片',
          requireItem: 'camera',
          isSpecial: true,
          effects: { fuel: -14, energy: -8, mood: 28, score: 260 },
          photo: {
            id: 'tr_pamukkale',
            title: '棉花堡落日钙化池',
            palette: ['#AED6F1', '#F5B7B1', '#FFFFFF'],
            icon: '♨️',
            caption: '赤脚踩在温热钙化梯田，看晚霞倒映水中',
          },
          scheduleLog: 'Day 3 图兹湖天空之镜 + 错峰日落游棉花堡',
          result: '完美避开旅游大巴！夕阳把雪白钙化池染成粉蓝渐变，赤脚泡在温热泉水里彻底洗去长途疲惫。',
        },
        {
          label: '开 AWD 巡航直奔棉花堡，顺路泡天然温泉回血',
          sub: '舒适休整 · 油量 -14 · 精力 +20 · 心情 +18',
          effects: { fuel: -14, energy: 20, mood: 18, score: 160 },
          scheduleLog: 'Day 3 安纳托利亚高原直奔棉花堡温泉',
          result: '在希拉波利斯古迹旁的温泉水里泡了半小时，满血复活准备迎接明天的地中海！',
        },
        {
          label: '在图兹湖畔起飞无人机，拍一张天空之镜上帝视角！',
          sub: '需要 🚁 折叠无人机 · SSR 级盐湖航拍大片',
          requireItem: 'drone',
          isSpecial: true,
          effects: { fuel: -12, mood: 30, score: 310 },
          photo: {
            id: 'tr_tuz_drone',
            title: '图兹湖上帝视角(航拍)',
            palette: ['#FADBD8', '#AED6F1', '#FFFFFF'],
            icon: '🚁',
            caption: '瓦罐车停在粉白天空之镜中央，像驶入云端',
          },
          scheduleLog: 'Day 3 图兹湖天空之镜航拍 + 棉花堡日落',
          result: '无人机拉高到 120 米，粉白盐湖倒映着蓝天与瓦罐车的剪影，朋友圈直接封神！',
        },
        {
          label: '在图兹湖畔停下瓦罐车，摆蛋卷椅喝红茶发呆',
          sub: '需要 🪑 露营椅/帐篷 · 心情 +32 · 精力 +15',
          requireItem: 'tent',
          isSpecial: true,
          effects: { fuel: -12, energy: 15, mood: 32, score: 230 },
          scheduleLog: 'Day 3 图兹湖畔瓦罐露营下午茶',
          result: '把瓦罐尾门对着一望无际的粉白色盐湖，微风拂面，连路过的当地牧民都来竖大拇指！',
        },
      ],
    },

    // ==================== DAY 4（核心互动：费特希耶死海滑翔伞） ====================
    {
      id: 'day4_paragliding',
      day: 4,
      location: '费特希耶 · 死海 (Ölüdeniz)',
      kmTarget: 720,
      biome: 'fethiye',
      weather: 'clear',
      type: 'minigame_paraglide', // 滑翔伞迎风滑翔抓拍小游戏！
      emoji: '🪂',
      artBg: 'linear-gradient(135deg, #48C9B0 0%, #2E86C1 100%)',
      title: 'Day 4 · 巴巴达格 1969m 死海滑翔伞！',
      desc: '乘缆车登上 1969 米巴巴达格山顶，脚下就是果冻般透亮的土耳其蓝死海（Ölüdeniz）！准备助跑起飞，顺着海风滑翔穿环并拍下最美航拍！',
      guideTip: '💡 真实攻略：11:00–13:00 太阳直射海水最蓝（果冻蓝），16:30 场次可看海上日落；飞行前别吃太饱，教练会带你做轻微螺旋失重动作（可提前说不要特技）。',
      minigameConfig: {
        durationSec: 13,
        sunglassesBonus: 'jacket',
        cameraBonus: 'camera',
      },
      scheduleLog: 'Day 4 费特希耶 1969m 巴巴达格死海滑翔伞',
    },

    // ==================== DAY 5（D400 沿海自驾 + 卡什猫城） ====================
    {
      id: 'day5_d400_kas',
      day: 5,
      location: 'D400 沿海公路 · 卡普塔什 & 卡什小镇',
      kmTarget: 870,
      biome: 'd400',
      weather: 'clear',
      type: 'event',
      emoji: '🛣️',
      artBg: 'linear-gradient(135deg, #5DADE2 0%, #48C9B0 100%)',
      title: 'Day 5 · 驰骋世界十大最美公路 D400！',
      desc: '左手悬崖白石，右手果冻蓝地中海！从费特希耶向东开往卡什，正好靠海侧行驶。前方弯道惊现网红悬崖海滩「卡普塔什（Kaputaş）」与满街猫咪的卡什小镇！',
      guideTip: '💡 真实攻略：D400 最精华段在费特希耶→卡什之间（约 110km），顺时针自驾靠海侧停车观景更安全；卡普塔什海滩路边车位紧张，建议上午 10 点前或下午 4 点后到。',
      isRoughRoad: true,
      choices: [
        {
          label: '开启 AWD 丝滑攻弯 + 卡普塔什悬崖公路大片',
          sub: 'AWD 加持 + 📸 相机 · D400 顶级明信片',
          requireItem: 'camera',
          requireAwdOrAuto: true,
          isSpecial: true,
          effects: { fuel: -12, mood: 30, score: 290 },
          photo: {
            id: 'tr_d400',
            title: 'D400 悬崖与果冻海',
            palette: ['#2E86C1', '#48C9B0', '#FDEBD0'],
            icon: '🌊',
            caption: '瓦罐车停在果冻蓝悬崖弯道，风都是自由的味道',
          },
          scheduleLog: 'Day 5 D400 悬崖公路驾驶 + 卡普塔什海滩打卡',
          result: '低重心瓦罐车贴着地中海悬崖弯道划过，快门定格下果冻蓝海浪拍打金色沙滩的瞬间！',
        },
        {
          label: '跳进卡普塔什玻璃海浮潜！',
          sub: '需要 🤿 浮潜面镜 · 解锁果冻海浮潜彩蛋',
          requireItem: 'snorkel',
          isSpecial: true,
          effects: { fuel: -8, energy: -6, mood: 34, score: 280 },
          photo: {
            id: 'tr_snorkel',
            title: '卡普塔什玻璃海浮潜',
            palette: ['#1ABC9C', '#2E86C1', '#FDEBD0'],
            icon: '🤿',
            caption: '能见度 20 米的地中海果冻水，与小鱼同游',
          },
          scheduleLog: 'Day 5 D400 卡普塔什玻璃海浮潜 + 卡什小镇',
          result: '顺着悬崖台阶走下海湾，一头扎进透亮的土耳其蓝海水中，彻底忘掉一切烦恼！',
        },
        {
          label: '在卡什小镇停靠，掏出小鱼干喂满街土耳其猫',
          sub: '消耗 🐟 小鱼干 · 心情回满 + 萌宠明信片',
          requireItem: 'snacks',
          consumeItem: 'snacks',
          isSpecial: true,
          effects: { fuel: -8, mood: 35, energy: 10, score: 250 },
          photo: {
            id: 'tr_kas_cats',
            title: '卡什小镇的猫老板',
            palette: ['#FAD7A0', '#5DADE2', '#E59866'],
            icon: '🐱',
            caption: '在卡什，每家海景咖啡馆都有一位晒太阳的猫老板',
          },
          scheduleLog: 'Day 5 卡什小镇海风漫步与撸猫日记',
          result: '刚撕开小鱼干，三角梅花墙下瞬间围来五只圆滚滚的土耳其街猫，阿豚和后座橘猫直接被包围！',
        },
        {
          label: '海边公路放起吉他歌单，悠闲巡航到卡什吃海鲜',
          sub: '油量 -10 · 精力 +10 · 心情 +16',
          effects: { fuel: -10, energy: 10, mood: 16, score: 130 },
          scheduleLog: 'Day 5 D400 慢速海景巡航 + 卡什海鲜晚餐',
          result: '迎着地中海的落日余晖驶入白色小镇卡什，在港口边吃了一顿烤海鲈鱼配冰柠檬汁。',
        },
      ],
    },

    // ==================== DAY 6（收官：安塔利亚老城 & 攻略结算） ====================
    {
      id: 'day6_antalya',
      day: 6,
      location: '安塔利亚 · 卡莱伊奇老城 (Antalya)',
      kmTarget: 980,
      biome: 'antalya_dusk',
      weather: 'sunset',
      type: 'event',
      emoji: '🏛️',
      artBg: 'linear-gradient(135deg, #F1948A 0%, #85C1E9 100%)',
      title: 'Day 6 · 抵达安塔利亚，完美收官星月环线！',
      desc: '穿过最后一个海岸隧道，红顶白墙的安塔利亚老城与罗马古港映入眼帘。在还车返程前，选一个最具仪式感的告别方式吧！',
      guideTip: '💡 真实攻略：安塔利亚老城（Kaleiçi）石板路窄，车停外围停车场步行进老城最省心；可在悬崖电梯处俯瞰整个地中海古港日落。',
      choices: [
        {
          label: '在罗马古港听海弹吉他，告别土耳其 6 日之旅',
          sub: '需要 🎸 旅行小吉他 · 心情回满 +300分',
          requireItem: 'guitar',
          isSpecial: true,
          effects: { mood: 30, score: 300 },
          scheduleLog: 'Day 6 安塔利亚古港日落音乐收官',
          result: '夕阳沉入地中海，海港边围坐的旅人们跟着吉他声轻轻打拍子，这趟土耳其自驾彻底刻进了记忆！',
        },
        {
          label: '买一盒土耳其软糖 + 悬崖电梯拍全景落日',
          sub: '稳妥收官 · 心情 +20 · 精力 +10',
          effects: { mood: 20, energy: 10, score: 180 },
          scheduleLog: 'Day 6 安塔利亚老城漫步 + 悬崖古港日落',
          result: '买好了给朋友的开心果软糖和土耳其红茶，给满身尘土的瓦罐车拍下最后一帧毕业照！',
        },
      ],
    },
  ],
};
