import { CapacitorHttp } from '@capacitor/core'

/**
 * AIHOT Public API v2（https://aihot.news/api/v1）
 *
 * 全部为匿名只读 GET，无需 API Key；服务端返回 `Access-Control-Allow-Origin: *`，
 * 因此 WebView 里可以直接 fetch，Capacitor 原生环境则走 CapacitorHttp 绕过 WebView 限制。
 *
 * 契约见 https://aihot.news/openapi-v1.json（schemaVersion: 1）。
 */
export const API_ORIGIN = 'https://aihot.news'
export const SITE_URL = API_ORIGIN
export const API_ROOT = `${API_ORIGIN}/api/v1`

const FALLBACK_UA =
  'Mozilla/5.0 (Linux; Android 14; Xiaomi 14) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36'

const getUserAgent = () =>
  typeof navigator !== 'undefined' && navigator.userAgent ? navigator.userAgent : FALLBACK_UA

export const isCapacitorApp = () =>
  typeof window !== 'undefined' &&
  !!(window.Capacitor?.isNativePlatform && window.Capacitor.isNativePlatform())

/** 精选/全部 */
export const MODES = [
  { label: '精选', value: 'selected' },
  { label: '全部', value: 'all' },
]

/** 与站点一致的六个分类 */
export const CATEGORIES = [
  { label: '全部', value: '' },
  { label: '模型', value: 'ai-models' },
  { label: '产品', value: 'ai-products' },
  { label: '行业', value: 'industry' },
  { label: '论文', value: 'paper' },
  { label: '教程', value: 'tip' },
  { label: '观点', value: 'opinion' },
]

/** 时间窗 */
export const WINDOWS = [
  { label: '24 小时', value: '24h' },
  { label: '近 7 天', value: '7d' },
]

export class ApiError extends Error {
  constructor(message, { status = 0, code = '', requestId = '', url = '' } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.requestId = requestId
    this.url = url
  }
}

export function buildUrl(path, params = {}) {
  const url = new URL(/^https?:\/\//.test(path) ? path : `${API_ROOT}${path}`)
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

async function parseProblem(payload, fallback) {
  if (!payload || typeof payload !== 'object') return { message: fallback, code: '', requestId: '' }
  return {
    message: payload.detail || payload.title || fallback,
    code: payload.code || '',
    requestId: payload.requestId || '',
  }
}

async function requestJson(path, params) {
  const url = buildUrl(path, params)

  if (isCapacitorApp()) {
    const response = await CapacitorHttp.get({
      url,
      headers: { Accept: 'application/json', 'User-Agent': getUserAgent() },
    })
    if (response.status >= 400 || response.status === 0) {
      const problem = await parseProblem(response.data, `API ${response.status}`)
      throw new ApiError(problem.message, {
        status: response.status,
        code: problem.code,
        requestId: problem.requestId,
        url,
      })
    }
    return response.data
  }

  const response = await fetch(url, { headers: { Accept: 'application/json' } })
  if (!response.ok) {
    let payload = null
    try {
      payload = await response.json()
    } catch {
      payload = null
    }
    const problem = await parseProblem(payload, `API ${response.status}`)
    throw new ApiError(problem.message, {
      status: response.status,
      code: problem.code,
      requestId: problem.requestId,
      url,
    })
  }
  return response.json()
}

/**
 * 动态列表。
 * @param {object} options
 * @param {'selected'|'all'} [options.mode]
 * @param {string} [options.category] ai-models|ai-products|industry|paper|tip|opinion
 * @param {'24h'|'7d'} [options.window]
 * @param {'timeline'|'published'} [options.by]
 * @param {string} [options.q] 2-200 个码点
 * @param {string|null} [options.cursor] 不透明游标，仅对同一查询有效
 * @param {number} [options.limit]
 */
export function fetchItems(options = {}) {
  const { mode, category, window, by, q, cursor, limit } = options
  return requestJson('/items', { mode, category, window, by, q, cursor, limit })
}

/** 热点榜（固定 Top10） */
export function fetchHotTopics(options = {}) {
  return requestJson('/hot-topics', options)
}

/** 日报归档列表 */
export function fetchDailies(options = {}) {
  return requestJson('/dailies', options)
}

/** 最新日报 */
export function fetchLatestDaily() {
  return requestJson('/dailies/latest')
}

/** 指定日期（Asia/Shanghai 日历日 YYYY-MM-DD）的日报 */
export function fetchDailyByDate(date) {
  if (!date) return fetchLatestDaily()
  return requestJson(`/dailies/${encodeURIComponent(date)}`)
}

/** 周报列表 */
export function fetchWeeklies(options = {}) {
  return requestJson('/weeklies', options)
}

/** 周报（ISO 周，如 2026-W39），不传则取最新 */
export function fetchWeekly(week) {
  return week ? requestJson(`/weeklies/${encodeURIComponent(week)}`) : requestJson('/weeklies/latest')
}

/** 月报列表 */
export function fetchMonthlies(options = {}) {
  return requestJson('/monthlies', options)
}

/** 月报（YYYY-MM），不传则取最新 */
export function fetchMonthly(month) {
  return month
    ? requestJson(`/monthlies/${encodeURIComponent(month)}`)
    : requestJson('/monthlies/latest')
}

/** 事件（热点背后的来龙去脉） */
export function fetchStory(publicId) {
  if (!publicId) throw new ApiError('缺少事件 ID')
  return requestJson(`/stories/${encodeURIComponent(publicId)}`)
}

/** Codex 额度重置事件 */
export function fetchCodexResets() {
  return requestJson('/codex-resets/recent')
}

/** 相对路径补全为 aihot.news 绝对地址（原接口可能返回相对 URL） */
export function resolveApiUrl(url) {
  if (!url) return ''
  if (/^(?:https?:)?\/\//i.test(url)) return url
  return `${API_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`
}

/** 规范站内链接：旧域 aihot.virxact.com 迁移到 aihot.news */
export function toSiteUrl(url) {
  if (!url) return ''
  return resolveApiUrl(url).replace(/^https?:\/\/aihot\.virxact\.com/i, API_ORIGIN)
}
