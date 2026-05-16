import { useState, useEffect, useCallback, useRef } from 'react'
import { fetchDaily } from '../api'

export function useDaily() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const loadingRef = useRef(false)

  const load = useCallback(async () => {
    if (loadingRef.current) return
    loadingRef.current = true
    setLoading(true)
    setError(null)
    try {
      const result = await fetchDaily()
      setData(result)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
      loadingRef.current = false
    }
  }, [])

  useEffect(() => { load() }, [load])

  return {
    date: data?.date,
    sections: data?.sections || [],
    flashes: data?.flashes || [],
    loading,
    error,
    refresh: load,
  }
}
