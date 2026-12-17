# ixmr447.io

[个人博客](https://ixmr447.github.io/) 使用 Eleventy 生成静态页面。推送到 `main` 后，GitHub Actions 会构建、检查内部链接，并将 `_site` 发布到 GitHub Pages。

## 本地预览

使用 Node.js 24，首次运行 `npm ci`，再运行 `npm run dev`。按终端显示的本地地址访问。发布前可运行 `npm run build` 和 `npm test`。

## 添加内容

- 自我介绍写入 `src/profile.md` 下方，保留文件开头的元数据。
- 专业知识放在 `src/notes/`，软硬件文章和项目放在 `src/lab/`，杂货铺放在 `src/misc/`。
- 图片放在 `src/assets/images/`，在正文使用 `![图片说明](/assets/images/example.webp)`。
- 仓库公开，未公开的资料、草稿和密钥请勿提交。

每篇文章使用独立的 Markdown 文件，例如 `src/notes/example.md` 对应 `/notes/example/`。标题和日期放在开头，摘要可省略。

```markdown
---
title: "文章标题"
date: 2026-12-17
summary: "一行摘要"
---

正文
```

栏目按日期倒序排列，首页显示最近四篇。栏目名称、简介与空状态文案在 `src/_data/spaces.json`，首页在 `src/index.njk`。字体 DM Sans 由 Fontsource 提供，随站点发布字体许可。
