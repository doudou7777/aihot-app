import { useEffect, useRef } from 'react'

/** 触底自动加载：返回需要挂在列表尾部的哨兵 ref */
export function useInfiniteScroll(onLoadMore, enabled = true) {
  const ref = useRef(null)
  const callbackRef = useRef(onLoadMore)
  callbackRef.current = onLoadMore

  useEffect(() => {
    const node = ref.current
    if (!node || !enabled) return undefined
    if (typeof IntersectionObserver === 'undefined') return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callbackRef.current?.()
      },
      { rootMargin: '320px 0px' },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [enabled])

  return ref
}
