---
description: 《漫游 · Grand Tour》移动端 H5 质量与交互细则（含全量历史踩坑复盘与永久防线）
---

# Grand Tour 质量与避坑细则

## 历史问题复盘与永久防线

| 历史问题 | 根因 | 永久防线 |
| --- | --- | --- |
| 泳装拍照小游戏进入后完全白屏 | `setupFullCanvas(canvas)` 返回 `{ state, resize }` 却误写 `let cs = setupFullCanvas(canvas)` 导致 `ctx` 为 `undefined`，且 DOM 未使用 `.mg-stage-full` / `.mg-full-canvas` / `.mg-full-topbar` | 所有小游戏严格使用 `const { state: cs, resize } = setupFullCanvas(canvas)` 与 `.mg-stage-full` 标准舞台模板，并通过浏览器实测确认 0 控制台报错 |
| 首页换了高级背景但打开仍是旧卡通车 | `js/game.js` 中 `renderRoutePreview()` 自动把 `.home-bg-img` 覆盖为 `dest.heroImage`，而默认土耳其 `heroImage` 指向旧图 `assets/hero.jpg` | 1) `renderRoutePreview()` 锁定 `.home-bg-img` 为 `assets/home-bg-editorial.svg`；2) 土耳其 `heroImage` 改为 `assets/scene_cappadocia.svg` |
| 冰岛/北海道拍立得显示纯色渐变 | `photo` 对象误写 `scene` 字段而非 `image` | 1) 数据统一写 `image`；2) `poster.js` 兜底读取 `phItem.image \|\| phItem.scene` |
| 路线选点卡片图片重复 | 8 个站点只做了 5 张 SVG 并互相复用 | 每个新增目的地必须做到 **1 站 1 图（8 站 8 张独立 SVG）** |
| 后备箱装行李上下翻找难用、底部留白多 | 整个 `.pack-workspace` 整体滚动、网格未撑满宽度 | `.pack-workspace` 锁定 `overflow: hidden`；上方车箱固定 + 响应式 `--pack-cell-w/h` + `wide-row` 横向并排；下方 5 列紧凑装备托盘独立滚动 + `📥 放入` |
| 人类主角头像画风像僵硬证件照、与动物不统一 | 早期人物头像为写实正面半身，与 3 只吉卜力手绘漫画动物割裂 | 统一采用 **吉卜力手绘水彩漫画 3/4 侧脸近景风**（暖褐墨线 + 腮红排线 + 暖光圆晕），并逐张串行生图避免 HTTP 429 并发限流 |
| 主角卡片下方标签文字显得杂乱 | `.char-card-tag` 灰底胶囊占空间且信息冗余 | 移除 `.char-card-tag`，放大 `.char-avatar-svg` 至 `72×70px` |
| 首页单页拉太长、选车步骤繁琐 | 目的地、路线、主角、车漆、车型堆在一页 | 拆为 3 步向导（选地 → 拼线 → 主角与车）+ Step 1 默认方案速览 + `⚡ 直接出发` / `⚡ 跳过选车` |
| 路线只能按固定顺序选点、无法反向出发 | 早期按 `geoOrder` 强行排序覆盖用户顺序 | 严格保留用户点击顺序 + `⇄ 反向` + 点击两站互换 + Held-Karp 非强制绕路优化提示 |
| 手机端打开即自动出声打扰用户 | `audio.js` 初始 `muted = false` | 默认 `muted = true`，右上角图标初始为 `🔇` |
| 路书/手账底部文字超出容器被截断 | 固定画布高度 + 手机浏览器/PWA 缓存旧版 JS | 动态计算多行换行总高 + 充足底部 padding + 每次改动递增 `?v=` 与 `sw.js` `CACHE_NAME` |
| 按钮长按弹出系统复制菜单干扰操作 | 移动端浏览器默认长按选中行为 | 全局拦截 `contextmenu/selectstart/dragstart`，仅白名单放行 `#poster-preview-img` 与 `#map-preview-img` |
| `git push` HTTPS 挂起 / 旧 Keychain PAT 401 | 本机直连 GitHub HTTPS 易卡死，旧 PAT 过期 | 统一使用已登录的 `gh api`（Git Data API：blob → tree → commit → ref）推送，严禁打印任何 Token |
| 每次小改动就自动发布远端打扰节奏 | 未区分本地预览与远端发版 | 遵循全局技能 `game-local-dev-workflow`：改动后仅在本地热更新预览，**听用户明确指令再推送 GitHub 与腾讯云** |

## 项目技能与文档索引
- 新增全球目的地副本：[.agents/skills/add-destination/SKILL.md](../skills/add-destination/SKILL.md)
- 角色头像与品牌美术管线：[.agents/skills/character-art-pipeline/SKILL.md](../skills/character-art-pipeline/SKILL.md)
- 双端发布（仅听指令执行）：[.agents/skills/dual-deploy/SKILL.md](../skills/dual-deploy/SKILL.md)
- 完整策划与架构文档：[docs/GAME_DESIGN.md](../../docs/GAME_DESIGN.md)、[docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md)
