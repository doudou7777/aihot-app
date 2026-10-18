import { useCallback, useEffect, useRef, useState } from 'react'
import { fetchItems } from '../api'

function dedupeById(items) {
  const seen = new Set()
  const result = []
  for (const item of items) {
    if (!item?.id || seen.has(item.id)) continue
    seen.add(item.id)
    result.push(item)
  }
  return result
}

/**
 * 动态列表：支持筛选、游标分页、下拉刷新与失效游标自动重载。
 *
 * @param {{mode?: 'selected'|'all', category?: string, window?: '24h'|'7d', q?: string}} filters
 */
export function useItems(filters = {}) {
  const mode = filters.mode || 'selected'
  const category = filters.category || ''
  const window = filters.window || '7d'
  const q = filters.q || ''

  const [items, setItems] = useState([])
  const [page, setPage] = useState({ hasMore: false, nextCursor: null })
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState(null)

  const sequenceRef = useRef(0)
  const itemsRef = useRef([])
  const pageRef = useRef({ hasMore: false, nextCursor: null })
  const queryRef = useRef({ mode, category, window, q })
  const cursorExpiredRef = useRef(false)

  queryRef.current = { mode, category, window, q }

  const load = useCallback(async ({ append = false, refresh = false, restart = false } = {}) => {
    const requestId = ++sequenceRef.current
    const { mode: m, category: c, window: w, q: query } = queryRef.current
    const isRestart = restart || !append
    const cursor = append && !isRestart ? pageRef.current.nextCursor : null

    if (refresh) setRefreshing(true)
    if (!append) setLoading(true)
    setError(null)

    try {
      const data = await fetchItems({ mode: m, category: c, window: w, q: query, cursor })
      if (requestId !== sequenceRef.current) return
      const incoming = Array.isArray(data?.items) ? data.items : []
      const merged = isRestart ? dedupeById(incoming) : dedupeById([...itemsRef.current, ...incoming])
      itemsRef.current = merged
      setItems(merged)
      const nextPage = {
        hasMore: Boolean(data?.page?.hasMore),
        nextCursor: data?.page?.nextCursor ?? null,
      }
      pageRef.current = nextPage
      setPage(nextPage)
      if (data?.notice) setNotice(data.notice)
      cursorExpiredRef.current = false
    } catch (err) {
      if (requestId !== sequenceRef.current) return
      if (append && err?.code === 'invalid_cursor') {
        // 滚动窗口已滑过游标锚点：从第一页重新拉取
        cursorExpiredRef.current = true
        await load({ append: false, refresh: true, restart: true })
        return
      }
      setError(err)
    } finally {
      if (requestId === sequenceRef.current) {
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [])

  const reset = useCallback(() => {
    itemsRef.current = []
    pageRef.current = { hasMore: false, nextCursor: null }
    setItems([])
    setPage({ hasMore: false, nextCursor: null })
  }, [])

  useEffect(() => {
    reset()
    load({ append: false, restart: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, category, window, q])

  const loadMore = useCallback(() => {
    if (!pageRef.current.hasMore || !pageRef.current.nextCursor) return
    load({ append: true })
  }, [load])

  const refresh = useCallback(() => load({ append: false, refresh: true, restart: true }), [load])
  const retry = useCallback(() => load({ append: false, restart: true }), [load])

  return {
    items,
    page,
    loading,
    refreshing,
    error,
    notice,
    loadMore,
    refresh,
    retry,
    reset,
    cursorExpired: cursorExpiredRef.current,
  }
}
