import { useRef, useState } from 'react'

const MAX_PULL = 92
const RESISTANCE = 0.5

/** 移动端下拉刷新：仅在页面顶部生效 */
export function usePullToRefresh(onRefresh, { enabled = true, threshold = 56 } = {}) {
  const [pull, setPull] = useState(0)
  const startRef = useRef(null)
  const pullRef = useRef(0)
  const callbackRef = useRef(onRefresh)
  callbackRef.current = onRefresh

  const reset = () => {
    startRef.current = null
    pullRef.current = 0
    setPull(0)
  }

  const onTouchStart = (event) => {
    if (!enabled || typeof window === 'undefined') return
    if (window.scrollY > 0) return
    startRef.current = event.touches[0]?.clientY ?? null
  }

  const onTouchMove = (event) => {
    if (startRef.current === null) return
    const current = event.touches[0]?.clientY ?? 0
    const delta = current - startRef.current
    if (delta <= 0) {
      if (pullRef.current !== 0) {
        pullRef.current = 0
        setPull(0)
      }
      return
    }
    const next = Math.min(MAX_PULL, delta * RESISTANCE)
    pullRef.current = next
    setPull(next)
  }

  const onTouchEnd = () => {
    if (startRef.current === null) return
    const shouldRefresh = pullRef.current >= threshold && enabled
    reset()
    if (shouldRefresh) callbackRef.current?.()
  }

  return { pull, refreshing: pull > 0, handlers: { onTouchStart, onTouchMove, onTouchEnd } }
}
