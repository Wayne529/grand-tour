---
description: 《漫游 · Grand Tour》AI Agent 项目总控指南、架构速查与不可违背红线
---

# 《漫游 · Grand Tour》项目总控规则（AGENTS.md）

本项目是一款**移动端竖屏优先、零构建纯静态（HTML5/CSS3/ES6/Canvas/SVG/Web Audio）的可玩旅行攻略副本 H5 & PWA 小游戏**。
目前包含 **6 大可玩目的地、48 个真实站点、19 个全屏互动小游戏、6 位吉卜力漫画风主角、4 款四驱瓦罐旅行车（6 款车漆）**。

> **给未来 AI Agent 的快速导航**：
> - 产品策划与玩法全貌：[docs/GAME_DESIGN.md](docs/GAME_DESIGN.md)
> - 技术架构、模块职责与数据契约：[docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
> - 历史踩坑复盘与质量防线：[.agents/rules/grand-tour-quality-rules.md](.agents/rules/grand-tour-quality-rules.md)
> - 项目技能清单：
>   1. 新增全球目的地副本：[.agents/skills/add-destination/SKILL.md](.agents/skills/add-destination/SKILL.md)
>   2. 角色头像/品牌美术管线：[.agents/skills/character-art-pipeline/SKILL.md](.agents/skills/character-art-pipeline/SKILL.md)
>   3. 腾讯云 + GitHub Pages 双端发布（**仅在用户明确指令时执行**）：[.agents/skills/dual-deploy/SKILL.md](.agents/skills/dual-deploy/SKILL.md)

---

## 1. 开发与发布工作流红线（Local-First, Manual Deploy Gate）
- **本地热更新必开**：每次修改代码/样式/素材后，必须保持本地无缓存热更新服务运行（如 `http://localhost:8765/`），并通过 `node --check <changed-js>` 校验语法，让用户在本地即时预览。
- **严禁自动发布远端**：**绝对不要**在改完代码后自动推送到 GitHub 或部署到腾讯云服务器（`81.68.249.211`）；仅在用户明确说出「发布 / 部署 / 推到 GitHub / 同步到服务器」时，才按 `.agents/skills/dual-deploy/SKILL.md` 执行双端上线。
- **缓存版本号同步递增**：只要改动 `style.css`、`js/*.js` 或静态图片资源，必须同步递增 `index.html` 对应 `?v=YYYYMMDDx` 与 `sw.js` 中的 `CACHE_NAME`（及 `js/data.js` 中的头像 `?v=`），防止手机端 PWA Service Worker 命中旧缓存。
- **凭据安全**：严禁读取、打印、回显或提交 `~/.ssh/id_rsa_deploy`、`GH_TOKEN` 或任何密钥。

## 2. 核心工程契约（不可破坏）
- **小游戏全屏画布契约（`js/minigames.js`）**：
  - `setupFullCanvas(canvas)` 返回 **`{ state, resize }`**（不是 `state`），必须解构 `const { state: cs, resize } = setupFullCanvas(canvas);` 并监听 `window.addEventListener('resize', resize)`（退出时移除）。
  - 舞台 DOM 必须严格使用 `.mg-stage-full` → `<canvas id="mg-full-canvas" class="mg-full-canvas">` + `.mg-full-topbar`（供 `attachExitButton` 自动挂载右上角 `✕` 退出按钮）+ `.mg-full-controls`。
- **拍立得与站点图片契约**：
  - 所有 `photo` 对象必须使用 `image: 'assets/...'`（禁止只写 `scene`）。
  - 每个目的地 **1 站 1 图（8 站 8 张独立 `assets/scene_<prefix>_*.svg`）**，禁止多站复用。
  - 新增场景必须在 `js/data.js` 的 `SCENE_CHAR_SPOTS` 注册主角站位，确保卡片/封面/拍立得中的主角与玩家所选一致。
- **首页视觉锁定**：Step 1 首页背景 `.home-bg-img` 必须锁定为高级杂志风暮海背景 `assets/home-bg-editorial.svg`，禁止在 `renderRoutePreview()` 中被目的地封面或旧卡通车图覆盖。

## 3. 移动端竖屏体验与美术红线
- **3 步引导 + 一键跳过**：`1 选目的地 › 2 拼路线 › 3 主角与车`，保留「⚡ 直接出发」「⚡ 跳过选车」快捷通道。
- **路线顺序完全自由**：按用户点击先后顺序排线，支持「⇄ 反向」与点选互换；仅在明显绕路时提供非阻塞的「💡 少走冤枉路建议 + 一键顺路优化」（Held-Karp 算法），绝不强锁 `geoOrder`。
- **全宽分屏装箱**：`#screen-pack` 上半部车顶箱 + 后备箱网格固定常驻（响应式 `--pack-cell-w/h` + `wide-row` 横向排版），下半部 5 列紧凑装备托盘独立滚动，配 `📥 放入` 自动旋转落位与 `✨ 一键装箱`。
- **情绪价值评分 & 零阻塞机制**：5 档评价（`SSR / S / A / B / C`），油量/精力归零触发温馨路边救援继续行程，低分绝不阻塞通关。
- **声音默认静音**：`js/audio.js` 初始 `muted = true`，`index.html` 按钮初始 `🔇`。
- **禁止粗糙 Emoji 糊弄**：小游戏核心元素手绘 Canvas 矢量；摄影类统一使用 `drawProViewfinder`。
- **统一角色头像风格**：6 位主角（3 动物 + 3 人类）全部采用统一**吉卜力手绘水彩漫画 3/4 侧脸近景风**（360×360 JPEG），卡片名称下不加多余灰底 tag。
- **长按防误触 + 存图白名单**：全局拦截长按菜单，仅白名单放行 `#poster-preview-img` 与 `#map-preview-img` 原生手势长按保存到相册；长图画布按文本换行动态算高，零截断。
