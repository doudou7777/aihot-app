import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        runtimeCaching: [
          {
            // 公共 API：优先网络，5 秒超时后用最近一次成功响应兜底
            urlPattern: /^https:\/\/aihot\.news\/api\/v1\//,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'aihot-api',
              expiration: { maxEntries: 80, maxAgeSeconds: 900 },
              networkTimeoutSeconds: 5,
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],
      },
      manifest: {
        name: 'AIHOT — AI 精选与日报',
        short_name: 'AIHOT',
        lang: 'zh-CN',
        description: 'AI 行业动态聚合：AI 写中文摘要、打分筛掉水文，每天发布 AI 日报。',
        theme_color: '#faf9f6',
        background_color: '#faf9f6',
        display: 'standalone',
        orientation: 'portrait',
        start_url: './',
        scope: './',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  server: {
    host: true,
    port: 5173,
  },
  test: {
    environment: 'jsdom',
    globals: true,
    restoreMocks: true,
    clearMocks: true,
  },
})
