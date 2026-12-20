# 《漫游 · Grand Tour》技术架构与开发指南

## 1. 架构概览

本项目采用 **零依赖、零构建（No-Build）纯静态前端架构**（原生 HTML5 + CSS3 + ES6 IIFE 模块 + Canvas 2D + SVG + Web Audio API），保证：
- 打开即玩、首屏极速加载，无需 Webpack/Vite 打包或后端数据库。
- 直接兼容腾讯云 Nginx 静态托管与 GitHub Pages。
- 所有美术插画（SVG）与地域 BGM（Web Audio 合成）体积极小，适合微信/手机浏览器弱网环境。

---

## 2. 目录结构

```text
wagon-roadtrip-h5/
├── index.html                    # 主页面（4大屏 + 路书弹窗 + 全屏小游戏舞台 + ?v= 缓存控制）
├── style.css                     # 移动端竖屏优先 + 桌面宽屏自适应样式体系
├── AGENTS.md                     # 项目级全局规则（自动加载）
├── .agents/
│   ├── rules/
│   │   └── grand-tour-quality-rules.md   # 历史踩坑防线与质量细则
│   └── skills/
│       ├── add-destination/SKILL.md      # 新增目的地标准作业流程
│       └── dual-deploy/SKILL.md          # 腾讯云 + GitHub Pages 双端发布流程
├── docs/
│   ├── GAME_DESIGN.md            # 完整游戏策划与产品方案
│   └── ARCHITECTURE.md           # 技术架构与数据契约说明（本文件）
├── assets/
│   ├── hero.jpg / scene_*.jpg    # 土耳其写实风景图
│   ├── scene_jp_*.svg            # 日本 5 张原创矢量场景
│   ├── scene_yn_*.svg            # 云南 5 张原创矢量场景
│   ├── scene_is_*.svg            # 冰岛 8 张独立原创矢量场景（1 站 1 图）
│   └── scene_hk_*.svg            # 北海道 8 张独立原创矢量场景（1 站 1 图）
└── js/
    ├── audio.js                  # 多轨 Web Audio 地域 BGM & SFX 合成引擎（默认静音）
    ├── data.js                   # 车型、车漆、6 大主角矢量/Canvas 绘制、装备数据、SCENE_CHAR_SPOTS
    ├── planner.js                # 自由拼站路线规划引擎（按地理顺路排线 + 倒推天数/公里/耗时）
    ├── liveMap.js                # 首页双向联动 SVG 交互地图 + 旅途站间地图流转 Canvas 动画
    ├── roadCanvas.js             # 多地貌公路视差滚动 Canvas 渲染引擎
    ├── minigames.js              # 16 个全屏交互小游戏 + 专业取景框 drawProViewfinder
    ├── guideMap.js               # 1080px 动态自适应长图高清路书生成器
    ├── poster.js                 # 1080px 动态自适应长图杂志级旅行手账生成器
    ├── game.js                   # 主状态机（3 步首页、分屏装箱、驾驶奇遇、结算与存图）
    └── destinations/
        ├── turkey.js             # 🇹🇷 土耳其副本
        ├── japan.js              # 🇯🇵 日本副本
        ├── yunnan.js             # 🇨🇳 云南副本
        ├── iceland.js            # 🇮🇸 冰岛副本
        ├── hokkaido.js           # ❄️ 北海道副本
        └── index.js              # 全球副本注册表 window.DESTINATION_REGISTRY
```

---

## 3. 核心数据契约

### 3.1 Destination（目的地对象）
挂载于 `window.DESTINATIONS[id]`：
- `id` / `country` / `flag` / `name` / `shortName` / `subtitle` / `bestSeason` / `status` / `heroImage`
- `presets[]`: `{ id, name, days, pace, budget, stopIds[] }`
- `mapData`: `{ regionTitle, seaLabels[], landPolygon[][], pinsByStopId, practicalTips[], ...customLandmarks }`
- `legMatrix`: `{ "stopA->stopB": { km, hours, label } }`
- `itineraryPool[]`: 8 个站点对象（按 `geoOrder` 排序）。

### 3.2 Stop & Photo（站点与拍立得契约）
```js
{
  id: 'hk_hakodate',
  geoOrder: 5,
  shortName: '函馆百万夜景',
  tag: '世界三大夜景',
  legKm: 156,
  recommendedPriority: 1,
  location: '函馆 · 函馆山山顶展望台',
  biome: 'hk_night',          // 对应 RoadCanvas 地貌
  weather: 'clear',
  type: 'event',
  emoji: '🌃',
  image: 'assets/scene_hk_hakodate.svg', // 必须每站唯一！
  title: '...',
  desc: '...',
  guideTip: '...',
  choices: [
    {
      label: '...',
      chips: ['...'],
      minigame: 'hk_hakodate_night', // 可选：触发全屏小游戏
      photo: {
        id: 'hk_hakodate_bay',
        title: '函馆山与金森雪夜',
        location: 'Mt. Hakodate',
        image: 'assets/scene_hk_hakodate.svg', // 强制使用 image 字段！
        caption: '...',
      },
    }
  ]
}
```

---

## 4. 关键子系统说明

1. **主角跨场景一致性渲染（`js/data.js`）**
   - 提供三套接口：`getCharacterSVG`（头像选卡）、`drawCharacterCanvas`（Canvas 全身/头像，用于公路车窗、小游戏、手账徽章）、`drawCharacterInPhoto` & `getSceneCharacterOverlaySVG`（按 `SCENE_CHAR_SPOTS` 将所选主角精准叠加到任意景点图与拍立得上）。
2. **分屏装箱网格系统（`js/game.js` & `style.css`）**
   - 移动端锁定 `.pack-workspace { overflow: hidden }`，上半部车箱 `flex-shrink: 0`，下半部 `.item-tray` 独立纵向滚动；`renderPlacedLayer` 将多格装备合并渲染为单一完整实体块，支持拖拽、点格与 `quickPlaceActiveItem()` 自动旋转落位。
3. **动态高度长图导出（`js/poster.js` & `js/guideMap.js`）**
   - 渲染前通过 `wrapLines` 精确预测量所有行程条目、拍立得配文与避坑锦囊的多行高度，动态设置 `canvas.height`，彻底杜绝文字截断与底部溢出。
   - 通过 `toDataURL('image/png')` 渲染到 `<img>` 标签，配合白名单 `isSaveableImage` 支持手机端直接长按存相册，并优先调用 `navigator.share({ files })`。
4. **双端静态部署架构**
   - **腾讯云**：`81.68.249.211:/var/www/grand-tour/`，Nginx 使用 `location ^~ /grand-tour/` 避免被全局静态后缀正则拦截。
   - **GitHub Pages**：`Wayne529/grand-tour` `main` 分支根目录托管，通过 GitHub Git Data API 推送更新。
