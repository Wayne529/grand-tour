---
description: 《漫游 · Grand Tour》项目全局开发规范、移动端 UX 红线与防踩坑规则
---

# 《漫游 · Grand Tour》项目规则（AGENTS.md）

本项目是一款**移动端竖屏优先、零构建纯静态（HTML/CSS/JS）的可玩旅行攻略副本 H5 小游戏**。修改或扩展任何功能时，必须严格遵守以下硬性规则：

## 1. 数据契约与拍立得防坑规则
- **拍立得图片字段统一使用 `image`**（例如 `image: 'assets/scene_is_kirkjufell.svg'`），禁止只写 `scene` 导致手账生成器（`js/poster.js`）回退成纯色渐变。
- **每个景点的配图必须 100% 独立，禁止重复复用**：一个目的地有 8 个站点，就必须有 8 张独立 `assets/scene_<code_name>_*.svg`（或 `.jpg`）配图，避免路线选点卡片和拍立得出现重复图片。
- **主角入镜一致性**：所有新增的 `assets/scene_*.svg` 必须在 `js/data.js` 的 `SCENE_CHAR_SPOTS` 中注册对应坐标与道具，确保首页景点卡片、驾驶奇遇封面与拍立得手账中的人物始终与玩家当前所选主角完全一致。

## 2. 移动端竖屏交互与视觉红线
- **一屏聚焦、分步引导**：首页采用 3 步分步引导（`1 选目的地 › 2 拼路线 › 3 主角与车`），并提供「⚡ 直接出发」「⚡ 跳过选车」默认快捷通道，避免单页过长。
- **后备箱收纳分屏固定**：`#screen-pack` 必须保持**上半部车顶箱+后备箱网格固定常驻、下半部装备抽屉独立滚动**，并提供 `📥 放入` 一键智能落位，禁止让用户上下反复滚动找装备再回顶放置。
- **禁止 Canvas 简单 Emoji 糊弄**：小游戏舞台中的核心道具、动物、地标（海鹦、企鹅、海豹、转经筒、火烈鸟、梅里雪山等）必须使用手绘 Canvas 矢量图形或 SVG，不用粗糙的 emoji 敷衍；摄影类小游戏统一使用 `drawProViewfinder` 专业取景框。
- **声音默认静音**：`js/audio.js` 初始必须 `muted = true`，`index.html` 右上角按钮初始显示 `🔇`，仅在用户主动点击开启时解锁播放 BGM/SFX。
- **防误触与长按存图白名单**：全局禁止长按弹出复制/菜单影响游戏操作，但必须在 `style.css` 和 `js/game.js`（`isSaveableImage`）中放行 `#poster-preview-img` 和 `#map-preview-img` 的原生手势长按保存到手机相册。
- **长图零挤压零截断**：`js/poster.js` 与 `js/guideMap.js` 必须按文本换行动态计算总高度，并保留充足底部留白，禁止固定画布高度导致底部文字溢出容器。

## 3. 工程质量与发布纪律
- **语法检查必做**：每次修改 JS 后必须执行 `node --check <changed-files>` 通过后才可提交与发布。
- **强制更新缓存版本号**：只要改动了 `style.css` 或任意 `js/*.js`，必须在 `index.html` 中递增所有资源 `?v=YYYYMMDDx` 查询参数，防止微信/手机浏览器命中旧缓存。
- **双端同步发布**：每次发布必须同时同步到 **腾讯云服务器**（`http://81.68.249.211/grand-tour/`）和 **GitHub Pages**（`https://wayne529.github.io/grand-tour/`），详见 `.agents/skills/dual-deploy/SKILL.md`。
- **凭据安全**：严禁读取、打印、回显或提交 `~/.ssh/id_rsa_deploy` 私钥内容或 macOS Keychain 中的 GitHub Token。
