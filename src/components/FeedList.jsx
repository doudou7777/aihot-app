import { useEffect, useRef, useCallback } from 'react'
import FeedItem from './FeedItem'

function groupByDate(items) {
  const groups = []
  for (const item of items) {
    const last = groups[groups.length - 1]
    if (last && last.key === item.dateKey) {
      last.items.push(item)
    } else {
      groups.push({ key: item.dateKey, label: item.dateLabel, items: [item] })
    }
  }
  return groups
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-muted">
      <svg className="w-12 h-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
      </svg>
      <p className="text-sm">暂无内容</p>
    </div>
  )
}

function ErrorState({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-muted">
      <svg className="w-12 h-12 mb-3 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
      <p className="text-sm mb-3">加载失败: {message}</p>
      <button onClick={onRetry} className="text-sm text-accent active:text-accent/70">
        点击重试
      </button>
    </div>
  )
}

export default function FeedList({ items, loading, refreshing, hasNext, error, onLoadMore, onRetry }) {
  const sentinelRef = useRef(null)

  // Infinite scroll with IntersectionObserver
  useEffect(() => {
    const el = sentinelRef.current
    if (!el) return
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && hasNext && !loading && !refreshing && !error) {
          onLoadMore()
        }
      },
      { rootMargin: '300px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [error, hasNext, loading, refreshing, onLoadMore])

  const groups = groupByDate(items)

  return (
    <div className="px-4 pt-2 pb-8 max-w-lg mx-auto">
      {groups.map(group => (
        <div key={group.key} className="mb-6">
          {/* Date header */}
          <div className="flex items-center gap-3 mb-3 sticky top-[var(--feed-header-height)] z-30 bg-bg/90 backdrop-blur py-2">
            <span className="text-sm font-semibold text-white">{group.label}</span>
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted">{group.items.length} 条</span>
          </div>

          {/* Items */}
          <div className="space-y-3">
            {group.items.map(item => (
              <FeedItem key={item.id} item={item} />
            ))}
          </div>
        </div>
      ))}

      {/* Empty state */}
      {!loading && !refreshing && items.length === 0 && !error && <EmptyState />}

      {/* Error state */}
      {error && items.length === 0 && (
        <ErrorState message={error} onRetry={onRetry} />
      )}

      {/* Loading spinner */}
      {(loading || (refreshing && items.length === 0)) && (
        <div className="flex justify-center py-6">
          <div className="w-6 h-6 border-2 border-muted border-t-accent rounded-full animate-spin" />
        </div>
      )}

      {/* End marker */}
      {!hasNext && items.length > 0 && (
        <p className="text-center text-xs text-muted py-6">— 没有更多了 —</p>
      )}

      {/* Sentinel for infinite scroll */}
      <div ref={sentinelRef} className="h-4" />
    </div>
  )
}
