const TZ = 'Asia/Shanghai'

const DATE_PARTS = new Intl.DateTimeFormat('zh-CN', {
  timeZone: TZ,
  month: 'numeric',
  day: 'numeric',
})

const TIME_FMT = new Intl.DateTimeFormat('zh-CN', {
  timeZone: TZ,
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
})

const FULL_FMT = new Intl.DateTimeFormat('zh-CN', {
  timeZone: TZ,
  year: 'numeric',
  month: 'long',
  day: 'numeric',
  weekday: 'short',
})

const WEEKDAY = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export const CATEGORY_LABELS = {
  'ai-models': '模型',
  'ai-products': '产品',
  industry: '行业',
  paper: '论文',
  tip: '教程',
  opinion: '观点',
}

export function categoryLabel(category) {
  if (!category) return '动态'
  return CATEGORY_LABELS[category] || category
}

/** 分类对应的强调色类名，用于卡片左侧小圆点/标签 */
export function categoryTone(category) {
  switch (category) {
    case 'ai-models':
      return 'text-ok-ink'
    case 'ai-products':
      return 'text-accent-ink'
    case 'industry':
      return 'text-amber-ink'
    case 'paper':
      return 'text-ink-4'
    case 'tip':
      return 'text-accent-ink'
    case 'opinion':
      return 'text-hot'
    default:
      return 'text-ink-3'
  }
}

export function parseDate(value) {
  if (!value) return null
  const date = value instanceof Date ? value : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** 事件时间（发布优先，缺失时用收录时间） */
export function itemTimestamp(item) {
  return item?.publishedAt || item?.discoveredAt || null
}

/** 上海时区的 YYYY-MM-DD */
export function shanghaiDayKey(value) {
  const date = parseDate(value)
  if (!date) return ''
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const get = (type) => parts.find((part) => part.type === type)?.value || ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function todayKey() {
  return shanghaiDayKey(new Date())
}

/** 上海时区的 HH:MM */
export function formatTime(value) {
  const date = parseDate(value)
  if (!date) return ''
  return TIME_FMT.format(date)
}

/** 10月18日（zh-CN 的 numeric 模式会输出 10/18，这里手动拼） */
export function formatMonthDay(value) {
  const date = parseDate(value)
  if (!date) return ''
  const parts = DATE_PARTS.formatToParts(date)
  const get = (type) => parts.find((part) => part.type === type)?.value || ''
  return `${Number(get('month'))}月${Number(get('day'))}日`
}

/** 2026年10月18日 周日 */
export function formatFullDate(value) {
  const date = parseDate(value)
  if (!date) return ''
  return FULL_FMT.format(date)
}

/** 周一 … 周日 */
export function formatWeekday(value) {
  const date = parseDate(value)
  if (!date) return ''
  const weekday = new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short' }).format(date)
  const map = { Mon: '周一', Tue: '周二', Wed: '周三', Thu: '周四', Fri: '周五', Sat: '周六', Sun: '周日' }
  return map[weekday] || WEEKDAY[date.getUTCDay()]
}

/** 今天 / 昨天 / 10月18日 周日 */
export function formatDayLabel(dayKey) {
  if (!dayKey) return ''
  const today = todayKey()
  if (dayKey === today) return '今天'
  const yesterday = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date(Date.now() - 86_400_000))
  if (dayKey === yesterday) return '昨天'
  const [, month, day] = dayKey.split('-')
  return `${Number(month)}月${Number(day)}日`
}

/** 按上海日历日分组，保持顺序 */
export function groupByDay(items = []) {
  const groups = []
  const index = new Map()
  for (const item of items) {
    const key = shanghaiDayKey(itemTimestamp(item)) || 'unknown'
    let group = index.get(key)
    if (!group) {
      group = {
        key,
        label: key === 'unknown' ? '未知日期' : formatDayLabel(key),
        monthDay: key === 'unknown' ? '' : formatMonthDay(itemTimestamp(item)),
        weekday: itemTimestamp(item) ? formatWeekday(itemTimestamp(item)) : '',
        items: [],
      }
      index.set(key, group)
      groups.push(group)
    }
    group.items.push(item)
  }
  return groups
}

/** 相对时间：刚刚 / 12 分钟前 / 3 小时前 / 2 天前 */
export function relativeTime(value) {
  const date = parseDate(value)
  if (!date) return ''
  const diff = Date.now() - date.getTime()
  if (diff < 0) return formatTime(value)
  const minutes = Math.floor(diff / 60_000)
  if (minutes < 1) return '刚刚'
  if (minutes < 60) return `${minutes} 分钟前`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} 小时前`
  const days = Math.floor(hours / 24)
  if (days < 8) return `${days} 天前`
  return formatMonthDay(value)
}

/** 评分色阶：>=75 高、>=60 中、其余低 */
export function scoreTone(score) {
  if (typeof score !== 'number') return 'none'
  if (score >= 75) return 'high'
  if (score >= 60) return 'mid'
  return 'low'
}

export const SCORE_TONE_CLASS = {
  high: 'bg-hot-soft text-hot',
  mid: 'bg-amber-soft text-amber-ink',
  low: 'bg-bg-muted text-ink-3',
  none: 'bg-bg-muted text-ink-4',
}

export function formatCount(value) {
  if (!Number.isFinite(value)) return '0'
  if (value < 10_000) return String(value)
  return `${(value / 10_000).toFixed(value % 10_000 === 0 ? 0 : 1)} 万`
}

/** 2026-W39 → 2026 第 39 周 */
export function formatWeekLabel(week) {
  if (!week) return ''
  const match = /^(\d{4})-W(\d{2})$/.exec(week)
  if (!match) return week
  return `${match[1]} 第 ${Number(match[2])} 周`
}

/** 2026-09 → 2026 年 9 月 */
export function formatMonthLabel(month) {
  if (!month) return ''
  const match = /^(\d{4})-(\d{2})$/.exec(month)
  if (!match) return month
  return `${match[1]} 年 ${Number(match[2])} 月`
}

/** 2026-10-18 → 10月18日 周日 */
export function formatDateKey(dateKey) {
  if (!dateKey) return ''
  const date = new Date(`${dateKey}T00:00:00+08:00`)
  if (Number.isNaN(date.getTime())) return dateKey
  return `${formatMonthDay(date)} ${formatWeekday(date)}`
}

export function truncate(text, max = 120) {
  if (!text) return ''
  const trimmed = String(text).trim()
  return trimmed.length > max ? `${trimmed.slice(0, max)}…` : trimmed
}
