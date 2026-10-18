import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 通用只读请求 hook：处理竞态、加载态、错误态与手动刷新。
 *
 * @param {() => Promise<any>} loader
 * @param {Array} deps 变化时自动重新请求
 * @param {{enabled?: boolean}} options
 */
export function useRemote(loader, deps = [], { enabled = true } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(enabled)
  const [error, setError] = useState(null)
  const [tick, setTick] = useState(0)

  const loaderRef = useRef(loader)
  loaderRef.current = loader
  const sequenceRef = useRef(0)

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return undefined
    }
    const requestId = ++sequenceRef.current
    let active = true
    setLoading(true)
    setError(null)
    loaderRef
      .current()
      .then((result) => {
        if (!active || requestId !== sequenceRef.current) return
        setData(result)
      })
      .catch((err) => {
        if (!active || requestId !== sequenceRef.current) return
        setError(err)
      })
      .finally(() => {
        if (!active || requestId !== sequenceRef.current) return
        setLoading(false)
      })
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, tick, ...deps])

  const refresh = useCallback(() => setTick((value) => value + 1), [])

  return { data, loading, error, refresh }
}
