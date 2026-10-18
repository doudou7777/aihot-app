import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { loadTheme } from './lib/storage'
import './index.css'

// 首帧前先落地主题，避免浅色/深色闪烁
const stored = loadTheme()
const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false
document.documentElement.dataset.theme = stored === 'system' ? (prefersDark ? 'dark' : 'light') : stored

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
