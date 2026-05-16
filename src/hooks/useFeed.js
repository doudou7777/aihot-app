import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchFeed } from '../api'

export function useFeed({ channel, category } = {}) {
  const [items, setItems] = useState([])
  const [cursor, setCursor] = useState('')
  const [hasNext, setHasNext] = useState(true)
  const [loading, setLoading] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const loadingRef = useRef(false)

  const load = useCallback(async (isRefresh = false) => {
    if (loadingRef.current) return
    loadingRef.current = true

    if (isRefresh) {
      setRefreshing(true)
    } else {
      setLoading(true)
    }
    setError(null)

    try {
      const data = await fetchFeed({
        channel,
        category,
        cursor: isRefresh ? '' : cursor,
      })

      if (isRefresh) {
        setItems(data.items || [])
      } else {
        setItems(prev => {
          const seen = new Set(prev.map(i => i.id))
          const newItems = (data.items || []).filter(i => !seen.has(i.id))
          return [...prev, ...newItems]
        })
      }
      setCursor(data.cursor || '')
      setHasNext(data.hasNext ?? false)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
      loadingRef.current = false
    }
  }, [channel, category, cursor])

  // Reset + reload when channel or category changes
  useEffect(() => {
    setItems([])
    setCursor('')
    setHasNext(true)
    load(true)
  }, [channel, category])

  const loadMore = useCallback(() => {
    if (hasNext && !loading) load(false)
  }, [hasNext, loading, load])

  const refresh = useCallback(() => load(true), [load])

  return { items, loading, refreshing, hasNext, error, loadMore, refresh }
}
