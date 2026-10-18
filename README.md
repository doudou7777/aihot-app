# AIHOT for Android

AI 行业动态聚合阅读器：每日精选、热点榜、AI 日报 / 周报 / 月报。基于 [aihot.news](https://aihot.news/) 公共 API v2 重建的 Android 原生 APP（Capacitor WebView）。

> v3.0.0 起数据源从已下线的 `aihot.virxact.com/api/public/*` 整体迁移到 `https://aihot.news/api/v1/*`（[OpenAPI 文档](https://aihot.news/openapi-v1.json)），界面按新版网站重做，支持浅色 / 深色 / 跟随系统三态外观。

## 功能

- **精选 / 全部** — 精选流与全量流切换，可按 6 个分类（模型、产品、行业、论文、教程、观点）、时间窗（24 小时 / 近 7 天）与关键词搜索筛选；按上海时区日历日分组，支持「只看未读」、下拉刷新与触底自动加载。
- **热点** — 过去 48 小时讨论最多的 10 件事，展示来源数、参与者数与最新进展。
- **事件详情** — 单个热点的报道时间线、一手信源标记与 AI 综述，可跳转相关事件。
- **日报** — 当天头条、分板块正文、快讯与往期归档。
- **周报 / 月报** — 每周 / 每月回顾，含要点概览与往期归档。
- **我的** — 外观切换、本机已读记录管理、RSS / OpenAPI / 反馈入口。
- **公告条** — 自动展示 API 返回的 `notice`（旧域下线、域名迁移、Skill 更新等）。

## 技术栈

| 层 | 技术 |
|---|---|
| 前端框架 | React 18 + Vite 6 |
| UI | TailwindCSS 3（CSS 变量 token，对齐新版网站配色与圆角） |
| 路由 | 原生 `location.hash`（`#/`、`#/hot`、`#/daily`、`#/story/{id}` …），无需服务端 rewrite |
| 原生壳 | Capacitor 8 (Android WebView) |
| API 请求 | 浏览器 `fetch`；原生环境走 `@capacitor/core` 的 CapacitorHttp |

## 数据接口

全部为匿名只读 GET，服务端返回 `Access-Control-Allow-Origin: *`，无需 API Key。

| 用途 | 端点 |
|---|---|
| 动态列表 | `GET /api/v1/items?mode=selected\|all&category=&window=24h\|7d&q=&cursor=&limit=` |
| 热点榜 | `GET /api/v1/hot-topics` |
| 事件 | `GET /api/v1/stories/{publicId}` |
| 日报 | `GET /api/v1/dailies/latest`、`/api/v1/dailies`、`/api/v1/dailies/{YYYY-MM-DD}` |
| 周报 / 月报 | `GET /api/v1/weeklies[/{week}]`、`/api/v1/monthlies[/{month}]` |

注意：`cursor` 与查询条件绑定，滚动窗口滑出后会返回 `invalid_cursor`，此时 APP 自动从第一页重新加载（见 `src/hooks/useItems.js`）。公共 API 的 Item 不含头像 / 配图，因此界面不使用任何远程图片。

## 构建

需要 Node.js 22.13–22.x 或 24+（建议 LTS 24）、JDK 21，以及包含 Platform 36 的 Android SDK（当前构建使用 Build Tools 35.0.0）。

```bash
# 按锁文件安装依赖并运行测试
npm ci
npm test

# 本地开发（浏览器）
npm run dev

# 构建前端 + 同步 Capacitor
npm run android:sync

# 构建本地调试 APK
cd android; .\gradlew.bat assembleDebug     # PowerShell
```

调试 APK 输出到 `android/app/build/outputs/apk/debug/app-debug.apk`。

调试 APK 使用 Android Debug 证书，只能用于本地开发。公开分发前必须使用受保护的 release/upload keystore 签名，并确认 `debuggable=false`；不要把 APK 或签名材料提交到仓库。

## 目录

```
src/
  api.js                公共 API 客户端（items / hot-topics / stories / dailies / weeklies / monthlies）
  App.jsx               Shell：顶栏 + 路由视图 + 底部导航
  components/           FeedView、HotView、ReportsView、ReportBody、StoryView、ProfileView …
  hooks/                useItems、useRemote、useContent、useRoute、useTheme、useReadTracker、usePullToRefresh
  lib/format.js         Asia/Shanghai 日期分组与文案格式化
  lib/storage.js        localStorage：主题、偏好、已读记录
test/                   vitest + jsdom + @testing-library/react
```

## 下载

正式签名的安装包通过 [GitHub Releases](https://github.com/doudou7777/aihot-app/releases) 发布。
