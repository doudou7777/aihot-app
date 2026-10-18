const PREFIX = 'aihot:'
const READ_KEY = `${PREFIX}read-items`
const THEME_KEY = `${PREFIX}theme`
const PREFS_KEY = `${PREFIX}prefs`
const READ_LIMIT = 1200

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export const DEFAULT_PREFS = {
  unreadOnly: false,
  expandSummary: false,
}

export function loadPrefs() {
  const stored = read(PREFS_KEY, null)
  if (!stored || typeof stored !== 'object') return { ...DEFAULT_PREFS }
  return { ...DEFAULT_PREFS, ...stored }
}

export function savePrefs(prefs) {
  write(PREFS_KEY, { ...DEFAULT_PREFS, ...prefs })
}

export function loadTheme() {
  const value = read(THEME_KEY, 'system')
  return ['system', 'light', 'dark'].includes(value) ? value : 'system'
}

export function saveTheme(theme) {
  write(THEME_KEY, theme)
}

export function loadReadIds() {
  const ids = read(READ_KEY, [])
  return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string') : []
}

export function saveReadIds(ids) {
  write(READ_KEY, ids.slice(-READ_LIMIT))
}

export function createReadTracker(initial = []) {
  const set = new Set(initial)
  let dirty = false

  return {
    has(id) {
      return set.has(id)
    },
    mark(id) {
      if (!id || set.has(id)) return false
      set.add(id)
      dirty = true
      return true
    },
    get size() {
      return set.size
    },
    flush() {
      if (!dirty) return
      dirty = false
      saveReadIds([...set])
    },
    clear() {
      set.clear()
      dirty = true
      saveReadIds([])
    },
  }
}
