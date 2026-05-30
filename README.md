# 番茄时钟 · Pomodoro Timer

一个零依赖、纯前端的番茄工作法计时器。打开 `index.html` 即用。

## 功能

- **三种模式**：25 分钟工作 · 5 分钟短休息 · 15 分钟长休息（每完成 4 个工作番茄自动安排长休息）
- **环形进度** + 大数字倒计时，标签页标题与时间同步
- **任务列表**：添加 / 选中 / 完成 / 删除，工作番茄结束自动累加到当前任务
- **本地持久化**：任务、当前任务、历史记录全部存在 `localStorage`
- **声音 + 桌面通知**：阶段结束 Web Audio 双音提示 + Notification API 推送
- **键盘快捷键**：空格 开始/暂停，R 重置
- **后台准确性**：基于 `Date.now()` 锚定结束时间，切到其他标签页也不丢帧
- **响应式 + 半透明蓝色毛玻璃主题**，休息模式自动切换为绿色调

## 打开方式

任选一种：

1. 双击 `index.html`
2. 起个本地服务器（推荐，桌面通知更稳定）：
   ```bash
   python -m http.server 8000
   # 访问 http://localhost:8000/
   ```

## 技术栈

- 原生 HTML + CSS + JavaScript，无构建步骤
- 图标来自 [IconPark](https://iconpark.oceanengine.com/official)（字节跳动开源，MIT），通过 `esm.sh` 动态加载 `@icon-park/svg`，离线时回退到内置 SVG
- 视觉：CSS 变量驱动主题色 + `backdrop-filter` 毛玻璃 + SVG 进度环

## 文件结构

```
pomodoro-timer/
├── index.html       # 页面骨架
├── style.css        # 蓝色毛玻璃样式
└── app.js           # 计时器状态机 / 任务 / 持久化 / 通知
```

## 快捷键

| 键   | 动作         |
| ---- | ------------ |
| 空格 | 开始 / 暂停  |
| R    | 重置当前阶段 |

## License

[MIT](./LICENSE)
