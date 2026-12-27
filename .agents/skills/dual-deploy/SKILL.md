---
name: dual-deploy
description: >-
  Manual-gate dual deployment runbook for Grand Tour H5 to both Tencent Cloud server and GitHub Pages.
  ONLY invoke when the user explicitly instructs to publish, push, or deploy (never auto-deploy after local edits).
---

# 双端同步发布流程（Tencent Cloud + GitHub Pages）

> **⚠️ 触发前提（硬性红线）**：
> 本技能**仅在用户明确下达发布/部署/推送指令时执行**。日常开发改动只需在本地热更新服务器（`http://localhost:8765/`）验证，严禁擅自发布远端。

本项目维护两个线上访问入口，发布时同步更新两端并确保浏览器与 PWA 缓存即时刷新：
1. **腾讯云服务器（国内推荐秒开）**：`http://81.68.249.211/grand-tour/`
2. **GitHub Pages**：`https://wayne529.github.io/grand-tour/`

## 第 1 步：发布前检查
1. 确认 `index.html` 中所有改动过的 CSS / JS / 静态图 `?v=YYYYMMDDx` 已统一递增。
2. 确认 `sw.js` 中的 `CACHE_NAME` 已递增至同一版本号（如 `'grand-tour-pwa-v20261227x'`）。
3. 若改动了主角头像，确认 `js/data.js` 中对应 `avatarImage` 已附带新 `?v=` 参数。
4. 对所有修改的 JS 文件执行语法检查：
   ```bash
   node --check js/data.js js/game.js js/minigames.js js/poster.js js/guideMap.js sw.js
   ```
5. 提交本地 Git commit（保持工作区干净）。

## 第 2 步：同步到腾讯云服务器
- 静态目录：`/var/www/grand-tour/`（由 `/etc/nginx/conf.d/tcgame.conf` 中 `location ^~ /grand-tour/` 托管，严禁改动同机其他服务）。
- SSH 私钥：`~/.ssh/id_rsa_deploy`（**严禁读取或打印私钥内容**）。
- 排除内部工程文档与隐藏目录（`.git` / `.agents` / `AGENTS.md` / `docs`），执行命令：
  ```bash
  rsync -avz --delete \
    --exclude='.git' --exclude='.DS_Store' --exclude='.gitignore' --exclude='.nojekyll' \
    --exclude='.agents' --exclude='AGENTS.md' --exclude='docs' \
    -e "ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes" \
    /Users/liuwei/.gemini/antigravity/scratch/wagon-roadtrip-h5/ \
    root@81.68.249.211:/var/www/grand-tour/ && \
  ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes root@81.68.249.211 \
    'chmod -R a+rX /var/www/grand-tour'
  ```

## 第 3 步：发布到 GitHub Pages（`Wayne529/grand-tour` `main`）
- 本机直连 `git push` HTTPS 容易挂起且旧 Keychain PAT 已失效，统一通过已登录的 **`gh api`**（GitHub Git Data API）推送变更文件（**严禁打印或日志输出任何 Token**）：
  1. `GET repos/Wayne529/grand-tour/git/ref/heads/main` 获取最新 `base_sha` 与 `base_tree`。
  2. 为本次变更文件逐一 `POST .../git/blobs`（Base64 编码）。
  3. `POST .../git/trees` 基于 `base_tree` 创建新 Tree。
  4. `POST .../git/commits` 创建新 Commit。
  5. `PATCH .../git/refs/heads/main` 更新分支指向，并仅输出 7 位短 SHA 确认成功。

## 第 4 步：交付回报
- 回复用户时同时给出两个线上访问链接与最新 GitHub Commit 短 SHA，提醒刷新页面即可加载最新版本。
