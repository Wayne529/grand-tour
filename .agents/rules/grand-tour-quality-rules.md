---
description: 《漫游 · Grand Tour》移动端 H5 质量与交互细则（含历史踩坑复盘清单）
---

# Grand Tour 质量与避坑细则

## 历史问题复盘与永久防线

| 历史问题 | 根因 | 永久防线 |
| --- | --- | --- |
| 冰岛/北海道拍立得显示纯色渐变 | `photo` 对象误写了 `scene` 字段而非 `image` | 1) 数据统一写 `image`；2) `poster.js` 兜底读取 `phItem.image \|\| phItem.scene` |
| 路线选点卡片图片重复 | 8 个站点只做了 5 张 SVG 并互相复用 | 每个新增目的地必须做到 **1 站 1 图（8 站 8 张独立 SVG）** |
| 后备箱装行李上下翻找难用 | 整个 `.pack-workspace` 整体滚动导致选装备时车箱滚出视口 | `.pack-workspace` 锁定 `overflow: hidden`，上车箱固定 + 下抽屉独立滚动 + `📥 放入` 一键自动落位 |
| 首页单页拉太长、选车步骤繁琐 | 目的地、路线、主角、车漆、车型全部堆在一页 | 拆为 3 步向导（选地 → 拼线 → 主角与车）+ Step 1 默认方案速览 + `⚡ 直接出发` / `⚡ 跳过选车` |
| 手机端打开即自动出声打扰用户 | `audio.js` 初始 `muted = false` | 默认 `muted = true`，右上角图标初始为 `🔇` |
| 路书/手账底部文字超出容器被截断 | 固定画布高度 + 手机浏览器缓存旧版 JS | 动态计算多行换行总高 + 充足底部 padding + 每次发版递增 `index.html` 中 `?v=` |
| 按钮长按弹出系统复制菜单干扰操作 | 移动端浏览器默认长按选中行为 | 全局拦截 `contextmenu/selectstart/dragstart`，仅白名单放行 `#poster-preview-img` 与 `#map-preview-img` |
| `git push` HTTPS 挂起 | 本机网络直连 GitHub HTTPS 易卡死 | 使用 macOS Keychain Token 通过 `api.github.com` Git Data API 提交（详见 `dual-deploy` 技能） |

## 涉及详细流程时请调用项目技能
- 新增全球目的地副本：读取 `.agents/skills/add-destination/SKILL.md`
- 双端发布（腾讯云 + GitHub Pages）：读取 `.agents/skills/dual-deploy/SKILL.md`
- 完整策划与架构说明：查看 `docs/GAME_DESIGN.md` 与 `docs/ARCHITECTURE.md`
