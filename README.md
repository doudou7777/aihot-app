# AIHOT 精选

AI 自动挑选的高价值内容阅读器。基于 [aihot.virxact.com](https://aihot.virxact.com/) 构建的 Android 原生 APP。

## 功能

- **AI动态** — 双层筛选浏览：信源（全部/一手信源/资讯/推文）× 分类（全部/模型/产品/行业/论文/技巧）
- **AI日报** — 按板块分组（模型发布/更新、产品发布/更新、行业动态、技巧与观点）

## 技术栈

| 层 | 技术 |
|---|---|
| 前端框架 | React 18 + Vite 6 |
| UI | TailwindCSS 3 |
| 原生壳 | Capacitor 8 (Android WebView) |
| API 请求 | `@capacitor/core` 内置 CapacitorHttp（原生 HTTP 层，绕过 CORS） |

## 构建

需要 Node.js 22.13–22.x 或 24+（建议 LTS 24）、JDK 21，以及包含 Platform 36 的 Android SDK（当前构建使用 Build Tools 35.0.0）。

```bash
# 按锁文件安装依赖并运行测试
npm ci
npm test

# 构建前端
npm run build

# 同步 Capacitor
npx cap sync android

# 构建本地调试 APK
cd android && ./gradlew assembleDebug
```

Windows PowerShell 使用 `cd android; .\gradlew.bat assembleDebug`。调试 APK 输出到
`android/app/build/outputs/apk/debug/app-debug.apk`。

调试 APK 使用 Android Debug 证书，只能用于本地开发。公开分发前必须使用受保护的
release/upload keystore 签名，并确认 `debuggable=false`；不要把 APK 或签名材料提交到仓库。

## 下载

正式签名的安装包应通过 [GitHub Releases](https://github.com/doudou7777/aihot-app/releases) 发布。
