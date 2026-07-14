import { CapacitorHttp } from '@capacitor/core'

const API_HOST = 'https://aihot.virxact.com'

const isCapacitorApp = () =>
  typeof window !== 'undefined' &&
  !!(window.Capacitor?.isNativePlatform && window.Capacitor.isNativePlatform())

const FALLBACK_UA =
  'Mozilla/5.0 (Linux; Android 14; Xiaomi 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36'

const getUserAgent = () =>
  typeof navigator !== 'undefined' && navigator.userAgent
    ? navigator.userAgent
    : FALLBACK_UA

export const CHANNELS = [
  { label: '全部', slug: '' },
  { label: '一手信源', slug: 'firstParty' },
  { label: '资讯', slug: 'news' },
  { label: '推文', slug: 'x' },
]

export const CATEGORIES = [
  { label: '全部', slug: '' },
  { label: '模型', slug: 'ai-models' },
  { label: '产品', slug: 'ai-products' },
  { label: '行业', slug: 'industry' },
  { label: '论文', slug: 'paper' },
  { label: '技巧', slug: 'tip' },
]

export async function fetchFeed({ channel = '', category = '', cursor = null } = {}) {
  const params = { mode: 'all' }
  if (channel) params.channel = channel
  if (category) params.category = category
  if (cursor?.at != null && cursor?.id) {
    params.cursorAt = String(cursor.at)
    params.cursorId = String(cursor.id)
  }

  if (isCapacitorApp()) {
    const response = await CapacitorHttp.get({
      url: `${API_HOST}/api/public/feed`,
      params,
      headers: { 'User-Agent': getUserAgent() },
    })
    if (response.status !== 200) throw new Error(`API ${response.status}`)
    return response.data
  }

  const url = `/api/public/feed?${new URLSearchParams(params).toString()}`
  const res = await fetch(url)
  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json()
}

export async function fetchDaily() {
  if (isCapacitorApp()) {
    const response = await CapacitorHttp.get({
      url: `${API_HOST}/api/public/daily`,
      headers: { 'User-Agent': getUserAgent() },
    })
    if (response.status !== 200) throw new Error(`API ${response.status}`)
    return response.data
  }

  const res = await fetch('/api/public/daily')
  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json()
}

export function resolveApiUrl(url) {
  if (!url || /^(?:https?:)?\/\//i.test(url)) return url || ''
  const path = url.startsWith('/') ? url : `/${url}`
  return `${isCapacitorApp() ? API_HOST : ''}${path}`
}

export function proxyImage(url) {
  if (!url) return ''
  const host = isCapacitorApp() ? API_HOST : ''
  return `${host}/api/img-proxy?u=${encodeURIComponent(url)}`
}
