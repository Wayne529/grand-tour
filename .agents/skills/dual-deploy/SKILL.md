---
name: dual-deploy
description: >-
  Dual deployment runbook for Grand Tour H5 to both Tencent Cloud server and GitHub Pages.
  Use whenever deploying code, art, or documentation updates for this repository.
---

# 双端同步发布流程（Tencent Cloud + GitHub Pages）

本项目维护两个线上访问入口，每次发版必须同步更新两端，并保证浏览器缓存即时刷新：
1. **腾讯云服务器（推荐国内秒开）**：`http://81.68.249.211/grand-tour/`
2. **GitHub Pages**：`https://wayne529.github.io/grand-tour/`

## 第 1 步：发布前检查
1. 确认 `index.html` 中所有改动过的 CSS / JS 资源已更新 `?v=YYYYMMDDx` 缓存版本号。
2. 对所有修改的 JS 文件执行语法检查：
   ```bash
   node --check js/game.js js/poster.js js/minigames.js
   ```
3. 提交本地 Git commit（保持工作区干净）。

## 第 2 步：同步到腾讯云服务器
- 静态目录：`/var/www/grand-tour/`（由 `/etc/nginx/conf.d/tcgame.conf` 中 `location ^~ /grand-tour/` 托管，严禁改动同机其他服务）。
- SSH 私钥：`~/.ssh/id_rsa_deploy`（严禁读取或打印私钥内容）。
- 执行命令：
  ```bash
  rsync -avz --delete \
    --exclude='.git' --exclude='.DS_Store' --exclude='.gitignore' --exclude='.nojekyll' \
    -e "ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes" \
    /Users/liuwei/.gemini/antigravity/scratch/wagon-roadtrip-h5/ \
    root@81.68.249.211:/var/www/grand-tour/ && \
  ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes root@81.68.249.211 \
    'chmod -R a+rX /var/www/grand-tour'
  ```

## 第 3 步：发布到 GitHub Pages（`Wayne529/grand-tour` `main`）
- 本机直连 `git push` HTTPS 容易超时挂起，统一通过 `api.github.com` Git Data API 推送（参考全局技能 `github-keychain-push`）：
  1. 在 Python 脚本中通过 `git -c credential.https://github.com.useHttpPath=false credential fill` 从 macOS Keychain 读取 Token（**严禁打印或日志输出 Token**）。
  2. 为本次变更文件创建 Blob → 基于当前 `main` Tree 创建新 Tree → 创建 Commit → `PATCH /git/refs/heads/main`。
  3. 仅输出更新后的 7 位短 Commit SHA 确认成功。

## 第 4 步：交付回报
- 回复用户时同时给出两个可访问链接，并提醒刷新页面即可加载最新版本。
