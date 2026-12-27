# 《漫游 · Grand Tour》技术架构与 AI Agent 开发指南

## 1. 架构概览

本项目采用 **零依赖、零构建（No-Build）纯静态前端架构**（原生 HTML5 + CSS3 + ES6 IIFE 模块 + Canvas 2D + SVG + Web Audio API + PWA Service Worker），具备以下特点：
- **零构建即改即看**：无 Webpack/Vite/npm 依赖，编辑文件后在本地热更新服务（`http://localhost:8765/`）毫秒级预览。
- **双端静态托管友好**：直接兼容腾讯云 Nginx（`/var/www/grand-tour/`）与 GitHub Pages（`Wayne529/grand-tour` `main`）。
- **轻量化资源体系**：所有 48 站场景插画（SVG）、首页杂志风背景（SVG）与 8 轨地域 BGM（Web Audio 合成）体积极小；6 位主角头像统一压缩为 360×360 JPEG（每张 ~36–52KB）。

---

## 2. 目录结构

```text
wagon-roadtrip-h5/
├── index.html                    # 主页面（4大屏 + 路书弹窗 + 全屏小游戏舞台 + PWA meta + ?v= 缓存控制）
├── style.css                     # 移动端竖屏优先 + 桌面宽屏自适应样式体系 + iOS safe-area 适配
├── manifest.webmanifest          # PWA 清单（主题色 #0E3354、standalone、蓝海拱门图标）
├── sw.js                         # PWA Service Worker（代码 Network-First / 图片 SWR，CACHE_NAME 版本控制）
├── AGENTS.md                     # 项目级 AI Agent 总控入口规则（自动加载）
├── .agents/
│   ├── rules/
│   │   └── grand-tour-quality-rules.md       # 历史踩坑复盘表与永久防线
│   └── skills/
│       ├── add-destination/SKILL.md          # 新增目的地 8 步标准作业流程
│       ├── character-art-pipeline/SKILL.md   # 角色头像/品牌视觉统一美术与压缩管线
│       └── dual-deploy/SKILL.md              # 腾讯云 + GitHub Pages 手动触发双端发布流程
├── docs/
│   ├── GAME_DESIGN.md            # 完整游戏策划与产品方案
│   └── ARCHITECTURE.md           # 技术架构、模块契约与运维指南（本文件）
├── assets/
│   ├── home-bg-editorial.svg     # 首页锁定暮海蔚蓝 × 香槟金杂志风竖屏背景
│   ├── icon-brand.svg            # 蓝海晴空拱门品牌矢量源图（导出 icon-180/192/512.png）
│   ├── char_*.jpg                # 6 位吉卜力漫画风主角头像（360×360 JPEG）
│   ├── scene_*.svg / .jpg        # 6 大目的地共 48 站场景图（含土耳其/日本/云南/冰岛8张/北海道8张/菲律宾8张）
└── js/
    ├── audio.js                  # 多轨 Web Audio 地域 BGM & SFX 合成引擎（默认 muted = true）
    ├── data.js                   # 车型、车漆、6 大主角头像/Canvas 绘制、装备数据、SCENE_CHAR_SPOTS
    ├── planner.js                # 自由顺序拼线引擎（保留点击顺序、双向 legMatrix、Held-Karp 绕路建议）
    ├── liveMap.js                # 首页双向联动 SVG 交互地图 + 旅途站间地图流转 Canvas 动画
    ├── roadCanvas.js             # 多地貌公路视差滚动 Canvas 渲染引擎（含 ph_island / ph_sunset 等）
    ├── minigames.js              # 19 个全屏交互小游戏 + setupFullCanvas + drawProViewfinder + wrapWithExit
    ├── guideMap.js               # 1080px 动态自适应长图高清路书生成器
    ├── poster.js                 # 1080px 动态自适应长图杂志级旅行手账生成器（含 5 档评级与温暖评语）
    ├── game.js                   # 主状态机（3 步首页、全宽分屏装箱、驾驶奇遇、零阻塞救援、评分与存图）
    └── destinations/
        ├── turkey.js             # 🇹🇷 土耳其副本（8站 · 4小游戏）
        ├── japan.js              # 🇯🇵 日本副本（8站 · 3小游戏）
        ├── yunnan.js             # 🇨🇳 云南副本（8站 · 3小游戏）
        ├── iceland.js            # 🇮🇸 冰岛副本（8站 · 3小游戏）
        ├── hokkaido.js           # ❄️ 北海道副本（8站 · 3小游戏）
        ├── philippines.js        # 🇵🇭 菲律宾副本（8站 · 3小游戏）
        └── index.js              # 全球副本注册表 window.DESTINATION_REGISTRY
```

---

## 3. 核心模块与数据契约

### 3.1 Destination（目的地对象 `window.DESTINATIONS[id]`）
- 基本元数据：`id`, `country`, `flag`, `name`, `shortName`, `subtitle`, `defaultDays`, `minDays`, `maxDays`, `bestSeason`, `status: 'playable'`, `heroImage`
- `presets[]`: `{ id, name, days, pace, budget, stopIds[] }`
- `mapData`: `{ regionTitle, seaLabels[], landPolygon[][], pinsByStopId, practicalTips[], ...customLandmarks }`（如 `chocolateHills`、`coralReef`、`mtFuji`、`auroraArc`）
- `legMatrix`: `{ "stopA->stopB": { km, hours, label } }`（`planner.js` 自动支持正向与反向查表）
- `itineraryPool[]`: 8 个站点对象，每个站点必须有独立唯一的 `image` 路径；所有 `photo` 对象强制使用 `image` 字段。

### 3.2 全屏小游戏契约（`js/minigames.js`）
所有新增小游戏必须遵守以下接口契约，防止白屏或退出按钮丢失：
1. **标准 DOM 骨架**：
   ```html
   <div class="mg-stage-full">
     <canvas id="mg-full-canvas" class="mg-full-canvas"></canvas>
     <div class="mg-full-topbar">
       <div class="mg-pill-glass">标题</div>
       <div id="mg-score-pill" class="mg-pill-glass">状态</div>
     </div>
     <div class="mg-full-controls">...</div>
   </div>
   ```
2. **画布初始化解构**：
   ```js
   const { state: cs, resize } = setupFullCanvas(canvas);
   const ctx = cs.ctx;
   window.addEventListener('resize', resize);
   // cleanup() 中必须 window.removeEventListener('resize', resize)
   ```
3. **统一出口**：所有导出函数均通过 `wrapWithExit(fn)` 包装，自动向 `.mg-full-topbar` 注入右上角 `✕` 退出按钮；结束时调用 `onFinish({ grade, score, energy, mood, summary, photo })`。

### 3.3 主角跨场景一致性渲染（`js/data.js`）
- `CHAR_AVATAR_IMGS`：预加载 6 位主角 360×360 吉卜力漫画风头像。
- `getCharacterSVG(id)`：首页选卡渲染高清头像。
- `drawCharacterCanvas(ctx, charId, x, y, scale, { mode })`：`mode: 'head'` 优先绘制圆形裁剪高清头像（用于车窗、热气球、潜水面罩、手账徽章）；`mode: 'full'` 绘制全身打卡立绘。
- `drawCharacterInPhoto` / `getSceneCharacterOverlaySVG`：根据 `SCENE_CHAR_SPOTS` 将当前主角精准叠加至所有景点封面与拍立得中。

### 3.4 路线自由排线与绕路检测（`js/planner.js`）
- 严格保留用户点击顺序（`customOrder`），不自动覆写为 `geoOrder`。
- 暴露 `reversePlan`（一键反向）、`swapStops`（互换顺序）及 `computeDetourAdvice`（基于精确 Held-Karp 最短哈密顿路径计算当前路线是否显著绕路，给出节省公里数与非强制一键优化按钮）。

### 3.5 PWA 与缓存更新策略（`sw.js` + `index.html`）
- **HTML / CSS / JS**：采用 **Network-First**，联网优先拉最新代码，离线兜底读取缓存。
- **图片 / SVG / 图标**：采用 **Stale-While-Revalidate**，秒开并后台静默刷新。
- **发版必改 2 处**：更新 `index.html` 中对应 `?v=YYYYMMDDx` 以及 `sw.js` 中的 `CACHE_NAME`（如改头像则同步更新 `js/data.js` 中的 `avatarImage` `?v=`）。

---

## 4. 本地热更新开发与双端发布机制

1. **本地开发（默认）**：遵循全局技能 `game-local-dev-workflow`
   - 每次修改代码/素材后，保持本地无缓存热更新服务运行（`http://localhost:8765/`），通过 `node --check` 校验语法，**绝不自动推送远端**。
2. **双端发布（仅听用户明确指令执行）**：遵循项目技能 `.agents/skills/dual-deploy/SKILL.md`
   - **腾讯云**：`rsync` 同步静态目录至 `root@81.68.249.211:/var/www/grand-tour/`（排除 `.git` / `.agents` / `AGENTS.md` / `docs`），Nginx 通过 `location ^~ /grand-tour/` 提供服务。
   - **GitHub Pages**：通过已登录的 `gh api`（Git Data API：blob → tree → commit → ref）推送到 `Wayne529/grand-tour` `main` 分支，绕过本机 HTTPS `git push` 挂起问题。
