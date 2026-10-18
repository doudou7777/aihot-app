import { useEffect, useState } from 'react'

export const TABS = [
  { key: 'feed', label: '精选', path: '#/' },
  { key: 'hot', label: '热点', path: '#/hot' },
  { key: 'reports', label: '日报', path: '#/daily' },
  { key: 'me', label: '我的', path: '#/me' },
]

export function parseHash(hash) {
  const raw = (hash || '').replace(/^#\/?/, '')
  if (!raw) return { name: 'feed', param: '' }
  const [head, ...rest] = raw.split('/')
  const param = decodeURIComponent(rest.join('/') || '')
  switch (head) {
    case 'hot':
      return { name: 'hot', param: '' }
    case 'daily':
      return { name: 'daily', param }
    case 'weekly':
      return { name: 'weekly', param }
    case 'monthly':
      return { name: 'monthly', param }
    case 'story':
      return { name: 'story', param }
    case 'me':
      return { name: 'me', param: '' }
    case 'feed':
      return { name: 'feed', param: '' }
    default:
      return { name: 'feed', param: '' }
  }
}

export function navigate(path) {
  if (typeof window === 'undefined') return
  const next = path.startsWith('#') ? path : `#${path.startsWith('/') ? '' : '/'}${path}`
  if (window.location.hash === next) return
  window.location.hash = next
}

export function useRoute() {
  const [route, setRoute] = useState(() =>
    typeof window === 'undefined' ? { name: 'feed', param: '' } : parseHash(window.location.hash),
  )

  useEffect(() => {
    const onHashChange = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [route.name, route.param])

  return route
}
