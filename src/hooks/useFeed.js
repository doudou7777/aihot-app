import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchFeed } from '../api'

export function useFeed({ channel, category } = {}) {
  const [items, setItems] = useState([])
  const [hasNext, setHasNext] = useState(true)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const cursorRef = useRef(null)
  const activeRequestRef = useRef(null)
  const requestSequenceRef = useRef(0)
  const failedOperationRef = useRef(null)

  const load = useCallback(async (operation, { supersede = false } = {}) => {
    if (activeRequestRef.current != null && !supersede) return

    const requestId = ++requestSequenceRef.current
    activeRequestRef.current = requestId
    const isRefresh = operation === 'refresh'

    if (isRefresh) {
      setRefreshing(true)
      setLoading(false)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const data = await fetchFeed({
        channel,
        category,
        cursor: isRefresh ? null : cursorRef.current,
      })

      if (activeRequestRef.current !== requestId) return

      const nextItems = Array.isArray(data.items) ? data.items : []

      if (isRefresh) {
        setItems(nextItems)
      } else {
        setItems(prev => {
          const seen = new Set(prev.map(i => i.id))
          const newItems = nextItems.filter(i => !seen.has(i.id))
          return [...prev, ...newItems]
        })
      }

      const nextCursor = data.nextCursor ?? null
      cursorRef.current = nextCursor
      setHasNext(Boolean(data.hasNext && nextCursor?.at != null && nextCursor?.id))
      failedOperationRef.current = null
    } catch (e) {
      if (activeRequestRef.current !== requestId) return
      failedOperationRef.current = operation
      setError(e instanceof Error ? e.message : '未知错误')
    } finally {
      if (activeRequestRef.current === requestId) {
        activeRequestRef.current = null
        setLoading(false)
        setRefreshing(false)
      }
    }
  }, [channel, category])

  // Reset + reload when channel or category changes
  useEffect(() => {
    cursorRef.current = null
    setItems([])
    setHasNext(true)
    setError(null)
    load('refresh', { supersede: true })

    return () => {
      requestSequenceRef.current += 1
      activeRequestRef.current = null
    }
  }, [load])

  const loadMore = useCallback(() => {
    if (hasNext) return load('loadMore')
  }, [hasNext, load])

  const refresh = useCallback(
    () => load('refresh', { supersede: true }),
    [load]
  )

  const retry = useCallback(() => {
    const operation = failedOperationRef.current || 'refresh'
    return load(operation, { supersede: true })
  }, [load])

  return { items, loading, refreshing, hasNext, error, loadMore, refresh, retry }
}
