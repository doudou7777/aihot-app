import { useCallback, useEffect, useState } from 'react'
import { loadTheme, saveTheme } from '../lib/storage'

const QUERY = '(prefers-color-scheme: dark)'

function systemPrefersDark() {
  if (typeof window === 'undefined' || !window.matchMedia) return false
  return window.matchMedia(QUERY).matches
}

function resolveTheme(theme, dark) {
  if (theme === 'system') return dark ? 'dark' : 'light'
  return theme
}

export function useTheme() {
  const [theme, setThemeState] = useState(() => loadTheme())
  const [systemDark, setSystemDark] = useState(systemPrefersDark)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined
    const media = window.matchMedia(QUERY)
    const onChange = (event) => setSystemDark(event.matches)
    if (media.addEventListener) media.addEventListener('change', onChange)
    else media.addListener(onChange)
    return () => {
      if (media.removeEventListener) media.removeEventListener('change', onChange)
      else media.removeListener(onChange)
    }
  }, [])

  const resolvedTheme = resolveTheme(theme, systemDark)

  useEffect(() => {
    if (typeof document === 'undefined') return
    document.documentElement.dataset.theme = resolvedTheme
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#13191c' : '#faf9f6')
  }, [resolvedTheme])

  const setTheme = useCallback((next) => {
    setThemeState(next)
    saveTheme(next)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme(resolveTheme(loadTheme(), systemPrefersDark()) === 'dark' ? 'light' : 'dark')
  }, [setTheme])

  return { theme, resolvedTheme, setTheme, toggleTheme }
}
