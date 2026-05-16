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
| API 请求 | CapacitorHttp（原生 HTTP 层，绕过 CORS） |
| UA 注入 | MainActivity.java 覆写 WebView User-Agent |

## 构建

```bash
# 安装依赖
npm install

# 构建前端
npm run build

# 同步 Capacitor
npx cap sync android

# 构建 APK（需要 Android SDK + JDK 21）
cd android && ./gradlew assembleDebug
```

APK 输出位置：`android/app/build/outputs/apk/debug/app-debug.apk`

## 下载

[Releases](https://github.com/doudou7777/aihot-app/releases) 获取最新 APK。
