---
name: add-destination
description: >-
  Step-by-step runbook for adding a new playable travel destination to Grand Tour H5.
  Use when the user asks to create or expand a new country/region destination (e.g., Switzerland,
  Norway, Xinjiang, New Zealand) with stops, SVG scenes, mini-games, BGM, road biomes, and maps.
---

# 新增目的地副本标准作业流程（Add Destination）

为《漫游 · Grand Tour》新增一个可玩目的地副本（如瑞士、新疆、挪威、新西兰）时，按以下 8 步严格执行，确保零漏项、零重复配图、零拍立得异常、零小游戏黑/白屏。

## 第 1 步：确定站点与素材清单（1 站 1 图）
- 规划 **8 个真实代表性站点**（按地理参考顺序设置 `geoOrder: 1..8`，玩家仍可自由逆序/乱序拼线），包含：
  - 3 套路线灵感 `presets`（4 日精华 / 6 日经典 / 8 日全景）。
  - 至少 1 个 **四驱 AWD 越野/雪地/山路**特色站点（`isRoughRoad: true` + `requireAwdOrAuto: true`）。
  - **3 个全屏互动小游戏站点**（玩法差异化：例如特色体验/物理操控/节奏或收集/摄影类）。
- **强制规则**：为 8 个站点制作 **8 张互不重复** 的原创矢量插画 `assets/scene_<prefix>_<stop>.svg`（`viewBox="0 0 800 500"`），严禁多站复用同一张图。

## 第 2 步：编写目的地配置文件 `js/destinations/<id>.js`
- 参考最新范本 [philippines.js](../../../js/destinations/philippines.js) 或 [hokkaido.js](../../../js/destinations/hokkaido.js)。
- 必须包含完整字段：
  - 基本信息：`id`, `country`, `flag`, `name`, `shortName`, `subtitle`, `defaultDays`, `minDays`, `maxDays`, `bestSeason`, `status: 'playable'`, `heroImage`（必须是本国代表性风景图，严禁用旧 `assets/hero.jpg`）。
  - `mapData`：`regionTitle`, `seaLabels`, `landPolygon`（0~1 归一化手绘轮廓）, 1–2 个专属地标坐标, `legendText`, `pinsByStopId`（覆盖全部 8 站）, `practicalTips`（4 条真实避坑锦囊）。
  - `legMatrix`：主要站间双向真实公里数与车程小时数（支持正向与反向自由拼线）。
  - `itineraryPool`：8 个站点对象；**所有 `photo` 对象必须使用 `image: 'assets/...'` 字段**（禁止只写 `scene`）。

## 第 3 步：开发 3 个全屏互动小游戏（`js/minigames.js`）
- 在 `js/minigames.js` 中新增 3 个小游戏函数并通过 `wrapWithExit` 导出。
- **必须严格遵守舞台契约（防白屏）**：
  - DOM 结构统一为：`.mg-stage-full` → `<canvas id="mg-full-canvas" class="mg-full-canvas">` + `.mg-full-topbar`（自动挂载 `✕` 退出按钮）+ `.mg-full-controls`。
  - 画布初始化必须解构：`const { state: cs, resize } = setupFullCanvas(canvas);` 并绑定/清理 `window.addEventListener('resize', resize)`。
  - 摄影类统一调用 `drawProViewfinder(...)` 与 `drawPolaroidSnapToast(...)`。
  - 舞台核心元素使用手绘 Canvas 矢量图形，禁止用简陋 emoji 敷衍。
  - 通过 `window.GAME_DATA.drawCharacterCanvas(...)` 将当前所选旅行主角同步画入舞台。
  - 返回的 `photo` 对象必须包含 `id`, `title`, `location`, `image`, `caption`。

## 第 4 步：注册主角入镜站位（`js/data.js`）
- 在 `js/data.js` 的 `SCENE_CHAR_SPOTS` 中为新增的 8 张 `scene_<prefix>_*` 注册 `{ x, y, scale, cheer, prop }`，确保主角站在地面/观景台自然位置且不遮挡画面主体。

## 第 5 步：新增地域特色 BGM 与公路地貌
- **`js/audio.js`**：在 `TRACK_META` 和 `SEQUENCES` 中新增 `<id>` 音轨（Web Audio 零外部依赖合成，保持默认静音）。
- **`js/roadCanvas.js`**：新增 2 种专属公路地貌 `biome`（如白天海岛/雪山段 + 日落/夜景段）。

## 第 6 步：新增地图专属地标（`js/liveMap.js` & `js/guideMap.js`）
- 在 `js/liveMap.js`（首页交互 SVG 地图）和 `js/guideMap.js`（高清长图路书 Canvas）同步渲染该目的地的专属地理地标。

## 第 7 步：接入主控与缓存版本（`index.html`, `sw.js`, `js/destinations/index.js`, `js/game.js`）
1. `index.html`：引入 `<script src="js/destinations/<id>.js?v=...">`，并将改动资源 `?v=` 与 `sw.js` `CACHE_NAME` 统一递增。
2. `js/destinations/index.js`：将 `<id>` 加入 `order` 数组。
3. `js/game.js`：
   - 更新 BGM 切换列表与首页卡片 `subLine` 副标题（2 列网格自适应）。
   - 在 `resolveChoice` 中接入 3 个 `ch.minigame` 分发（并接入主角特性加分）。
   - 在 `finishTrip` 中添加该目的地的专属通关称号。

## 第 8 步：本地验证（不自动发布远端）
- 运行 `node --check` 检查所有新建与修改的 `.js` 文件。
- 检查 `itineraryPool` 中 8 个站点的 `image` 路径全部唯一且文件真实存在。
- 在本地热更新服务（`http://localhost:8765/`）实测进入全部 3 个小游戏并确认 0 控制台报错。
- **等待用户明确指令**后，再调用 `.agents/skills/dual-deploy/SKILL.md` 发布到腾讯云与 GitHub Pages。
