---
name: character-art-pipeline
description: >-
  Art & asset pipeline for Grand Tour H5 character avatars, PWA brand icons, and editorial SVG backgrounds.
  Use when generating, refreshing, or compressing character portraits or brand visuals to keep 100% style cohesion.
---

# 角色头像与品牌视觉美术管线（Character & Art Pipeline）

本技能确保《漫游 · Grand Tour》所有主角头像、品牌图标和首页杂志风背景保持高度统一的艺术质感与轻量化体积。

## 1. 六大主角头像统一画风规范
所有 6 位主角（动物：`capybara` / `panda` / `shiba`；人类：`coder` / `athlete` / `film_girl`）必须严格遵循同一套 **吉卜力 / 日系独立旅行绘本手绘水彩漫画近景风**：
- **线条**：暖褐色手绘墨线（warm hand-inked brown-sepia linework），严禁僵硬证件照（ID-photo）、扁平企业矢量或写实照片。
- **构图**：1:1 满出血正方形，生动 3/4 侧脸近景大头照（自然微倾，面带温暖阳光笑容），无边框、无圆角、无文字水印。
- **光影与肌理**：柔和手绘水彩/水粉上色、精致斜排线微红腮红（rosy cheek blush hatching）、人物背后居中柔和暖米色圆形日光光晕（glowing warm cream circular halo）+ 柔和水彩马卡龙渐变底色。
- **旅伴配饰呼应**：动物戴旅行领巾/橘子，人类配对应旅行元素（程序员：圆框眼镜+牛仔外套+牛油果绿领巾；运动男：清爽渐变短寸+深灰蓝运动短袖+陶土红领边+户外背包带；胶片旅拍女：焦糖色贝雷帽+麻花毛衣+珊瑚红领巾+复古旁轴胶片机）。

## 2. 生图防限流与本地压缩流程
1. **串行生图（每次只生成 1 张）**：调用 `image-generator` 时严禁并行请求多张，防止触发 HTTP 429 并发/配额限流。
2. **肉眼验收**：每张生成后必须先用 `read_file` 查看成品，确认画风与现有头像完全统一。
3. **统一压缩至 360×360 JPEG（~35–55KB）**：
   ```bash
   sips -Z 360 -s format jpeg -s formatOptions 85 \
     <generated_image_path> \
     --out /Users/liuwei/.gemini/antigravity/scratch/wagon-roadtrip-h5/assets/char_<id>.jpg
   ```
4. **刷新缓存版本**：
   - 在 `js/data.js` 中为更新的 `avatarImage` 递增 `?v=YYYYMMDDx`；
   - 同步递增 `index.html` 中 `js/data.js?v=...` 与 `sw.js` `CACHE_NAME`。

## 3. 品牌图标与首页背景规范
- **PWA 品牌图标**：蓝海晴空拱门主题（`assets/icon-brand.svg` 导出 `icon-180.png`、`icon-192.png`、`icon-512.png`，配合 `manifest.webmanifest` 主题色 `#0E3354`）。
- **首页杂志风背景**：`assets/home-bg-editorial.svg`（900×1600 竖屏暮海蔚蓝 × 香槟金地平线 + 极细航海经纬与拱门暗纹 + 微胶片颗粒），锁定用于首页 `.home-bg-img`，不随目的地切换被旧图覆盖。
