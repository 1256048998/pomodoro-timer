# CLAUDE.md · 番茄时钟

> 通用工作流 / TODO / 沟通风格已在全局 `~/.claude/CLAUDE.md`，本文件只列番茄钟项目专属约定。

---

## 技术栈红线

- **零依赖、纯前端、无构建**：只有 `index.html` + `style.css` + `app.js` 三个文件，双击即用。
- **不引入** 框架、npm、打包器、TS。任何要加构建步骤的改动，先讲清收益再确认。

## 图标（IconPark）

- 图标统一走 IconPark：运行时从 `esm.sh` / `jsdelivr` 动态 `import` `@icon-park/svg`，离线回退到内置 SVG。
- **新增一个图标必须同时改两处**（[app.js](app.js)）：
  - `ICON_NAME_MAP` — slot 名 → IconPark 导出名（可填多个候选）
  - `ICON_FALLBACK` — 同名内置 SVG，保证离线 / CDN 挂掉也能显示
- HTML 里用 `data-icon` / `data-size` 占位，渲染由 `setIcon` / `applyAllIcons` 负责。

## 计时精度

- 计时靠 `Date.now()` 锚定 `state.endAt`，`setInterval` 只负责刷新显示。
- **改计时逻辑时别退回「每 tick 累减秒数」**——那样切后台会丢帧、不准。

## 持久化

- 全部存 `localStorage`，key 统一 `pomodoro.*` 前缀（`pomodoro.tasks` / `pomodoro.history` / `pomodoro.currentTaskId`）。
- 读取一律包 try/catch + 类型校验，避免脏数据让页面崩。

## 验证方式

- 优先起本地服务器：`python -m http.server 8000`（桌面通知 / Notification 在 `file://` 下不稳）。
- 双击 `index.html` 仅做快速 UI 自查。
