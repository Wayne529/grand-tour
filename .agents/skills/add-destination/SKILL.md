---
name: add-destination
description: >-
  Step-by-step runbook for adding a new playable travel destination to Grand Tour H5.
  Use when the user asks to create or expand a new country/region destination (e.g., Switzerland,
  Norway, Xinjiang, New Zealand) with stops, SVG scenes, mini-games, BGM, road biomes, and maps.
---

# 新增目的地副本标准作业流程（Add Destination）

为《漫游 · Grand Tour》新增一个可玩目的地副本（如瑞士、新疆、挪威、新西兰）时，按以下 8 步严格执行，确保零漏项、零重复配图、零拍立得异常。

## 第 1 步：确定站点与素材清单（1 站 1 图）
- 规划 **8 个真实代表性站点**（按地理自驾顺序设置 `geoOrder: 1..8`），包含：
  - 3 套路线灵感 `presets`（4 日精华 / 6 日经典 / 8 日全景）。
  - 至少 1 个 **四驱 AWD 越野/雪地/山路**特色站点（`isRoughRoad: true` + `requireAwdOrAuto: true`）。
  - **3 个全屏互动小游戏站点**（玩法差异化：例如摄影类、驾驶/航行/滑雪类、节奏/收集类）。
- **强制规则**：为 8 个站点制作 **8 张互不重复** 的原创矢量插画 `assets/scene_<prefix>_<stop>.svg`（viewBox `0 0 800 500`），严禁多站复用同一张图。

## 第 2 步：编写目的地配置文件 `js/destinations/<id>.js`
- 参考现有 [iceland.js](../../../js/destinations/iceland.js) 或 [hokkaido.js](../../../js/destinations/hokkaido.js)。
- 必须包含完整字段：
  - 基本信息：`id`, `country`, `flag`, `name`, `shortName`, `subtitle`, `bestSeason`, `status: 'playable'`, `heroImage`。
  - `mapData`：`regionTitle`, `seaLabels`, `landPolygon`（0~1 归一化手绘轮廓）, 1–2 个专属地标坐标, `legendText`, `pinsByStopId`（覆盖全部 8 站）, `practicalTips`（4 条真实避坑锦囊）。
  - `legMatrix`：主要站间真实公里数与车程小时数。
  - `itineraryPool`：8 个站点对象；**所有 `photo` 对象必须使用 `image: 'assets/...'` 字段**（禁止用 `scene`）。

## 第 3 步：开发 3 个全屏互动小游戏（`js/minigames.js`）
- 在 `js/minigames.js` 中新增 3 个小游戏函数并通过 `wrapWithExit` 导出。
- 必须遵守：
  - 使用 `setupFullCanvas(canvas)` 全屏适配高 DPR。
  - 摄影类统一调用 `drawProViewfinder(...)` 与 `drawPolaroidSnapToast(...)`。
  - 舞台内核心元素使用手绘 Canvas 矢量图形，不使用简陋 emoji。
  - 通过 `window.GAME_DATA.drawCharacterCanvas(...)` 将当前所选旅行主角同步画入舞台。
  - 返回的 `photo` 对象必须包含 `id`, `title`, `location`, `image`, `caption`。

## 第 4 步：注册主角入镜站位（`js/data.js`）
- 在 `js/data.js` 的 `SCENE_CHAR_SPOTS` 中为新增的 8 张 `scene_<prefix>_*` 注册 `{ x, y, scale, cheer, prop }`，确保主角站在地面/观景台自然位置且不遮挡画面主体。

## 第 5 步：新增地域特色 BGM 与公路地貌
- **`js/audio.js`**：在 `TRACK_META` 和 `SEQUENCES` 中新增 `<id>` 音轨（Web Audio 零外部依赖合成）。
- **`js/roadCanvas.js`**：新增 2 种专属公路地貌 `biome`（例如白天风景段 + 夜景/雪山/极光段）。

## 第 6 步：新增地图专属地标（`js/liveMap.js` & `js/guideMap.js`）
- 在 `js/liveMap.js`（首页交互 SVG 地图）和 `js/guideMap.js`（高清长图路书 Canvas）同步渲染该目的地的专属地理地标。

## 第 7 步：接入主控与入口（`index.html`, `js/destinations/index.js`, `js/game.js`）
1. `index.html`：引入 `<script src="js/destinations/<id>.js?v=...">`，并将全部 CSS/JS 的 `?v=` 版本号统一递增。
2. `js/destinations/index.js`：将 `<id>` 加入 `order` 数组。
3. `js/game.js`：
   - 更新 BGM 切换列表与首页卡片 `subLine` 副标题。
   - 在 `resolveChoice` 中接入 3 个 `ch.minigame` 分发。
   - 在 `finishTrip` 中添加该目的地的专属通关称号。

## 第 8 步：验证与双端发布
- 运行 `node --check` 检查所有新建与修改的 `.js` 文件。
- 检查 `itineraryPool` 中 8 个站点的 `image` 路径全部唯一且文件真实存在。
- 调用 `.agents/skills/dual-deploy/SKILL.md` 完成本地提交、腾讯云同步与 GitHub Pages 发布。
