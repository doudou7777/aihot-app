import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, MODES, WINDOWS } from '../api'
import { useInfiniteScroll } from '../hooks/useInfiniteScroll'
import { useItems } from '../hooks/useItems'
import { usePullToRefresh } from '../hooks/usePullToRefresh'
import { useReadTracker } from '../hooks/useReadTracker'
import { formatCount, groupByDay } from '../lib/format'
import { loadPrefs, savePrefs } from '../lib/storage'
import ItemCard from './ItemCard'
import NoticeBanner from './NoticeBanner'
import { EmptyState, ErrorState, InlineSpinner, LoadingBlock } from './States'

export default function FeedView() {
  const [mode, setMode] = useState('selected')
  const [category, setCategory] = useState('')
  const [window, setWindow] = useState('7d')
  const [queryInput, setQueryInput] = useState('')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [unreadOnly, setUnreadOnly] = useState(() => loadPrefs().unreadOnly)
  const [noticeDismissed, setNoticeDismissed] = useState(false)

  const { has, mark, count: readCount } = useReadTracker()
  const { items, page, loading, refreshing, error, notice, loadMore, refresh, retry } = useItems({
    mode,
    category,
    window,
    q: query,
  })

  useEffect(() => {
    const timer = setTimeout(() => {
      const next = queryInput.trim()
      setQuery(next.length >= 2 ? next : '')
    }, 350)
    return () => clearTimeout(timer)
  }, [queryInput])

  useEffect(() => {
    savePrefs({ unreadOnly })
  }, [unreadOnly])

  const visibleItems = useMemo(
    () => (unreadOnly ? items.filter((item) => !has(item.id)) : items),
    [items, unreadOnly, has],
  )
  const groups = useMemo(() => groupByDay(visibleItems), [visibleItems])
  const unreadCount = useMemo(() => items.reduce((total, item) => (has(item.id) ? total : total + 1), 0), [items, has])

  const sentinelRef = useInfiniteScroll(loadMore, page.hasMore && !loading && !error)
  const { pull, handlers } = usePullToRefresh(refresh, { enabled: !refreshing })

  const enabledFilters = [
    mode !== 'selected' ? MODES.find((entry) => entry.value === mode)?.label : null,
    category ? CATEGORIES.find((entry) => entry.value === category)?.label : null,
    window !== '7d' ? WINDOWS.find((entry) => entry.value === window)?.label : null,
    query ? `“${query}”` : null,
  ].filter(Boolean)

  return (
    <div>
      {notice && !noticeDismissed ? (
        <NoticeBanner notice={notice} onDismiss={() => setNoticeDismissed(true)} />
      ) : null}

      <div className="sticky top-[var(--app-header)] z-30 border-b border-line-soft bg-bg pt-2">
        <div className="flex items-center gap-2 px-4">
          <div className="flex rounded-control bg-bg-muted p-[3px]">
            {MODES.map((entry) => (
              <button
                key={entry.value}
                type="button"
                onClick={() => setMode(entry.value)}
                aria-pressed={mode === entry.value}
                className={`rounded-[6px] px-3 py-[5px] text-[12px] transition-colors duration-150 ${
                  mode === entry.value ? 'bg-surface font-medium text-ink shadow-card' : 'text-ink-3'
                }`}
              >
                {entry.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-1">
            {WINDOWS.map((entry) => (
              <button
                key={entry.value}
                type="button"
                onClick={() => setWindow(entry.value)}
                aria-pressed={window === entry.value}
                className={`rounded-control px-2 py-1 text-[11px] transition-colors duration-150 ${
                  window === entry.value ? 'bg-accent-soft font-medium text-accent-ink' : 'text-ink-4'
                }`}
              >
                {entry.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setSearchOpen((value) => !value)}
              aria-label={searchOpen ? '收起搜索' : '搜索'}
              aria-pressed={searchOpen}
              className={`btn-icon ml-0.5 h-7 w-7 ${searchOpen ? 'text-accent' : ''}`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className="h-[17px] w-[17px]" aria-hidden="true">
                <circle cx="11" cy="11" r="6.2" />
                <path d="m15.6 15.6 3.4 3.4" />
              </svg>
            </button>
          </div>
        </div>

        {searchOpen ? (
          <div className="px-4 pt-2">
            <div className="flex items-center gap-2 rounded-control border border-line bg-surface px-2.5 py-1.5">
              <input
                autoFocus
                type="search"
                value={queryInput}
                onChange={(event) => setQueryInput(event.target.value)}
                placeholder="搜索标题与摘要，至少 2 个字"
                className="min-w-0 flex-1 bg-transparent text-[13px] text-ink outline-none placeholder:text-ink-4"
              />
              {queryInput ? (
                <button
                  type="button"
                  onClick={() => {
                    setQueryInput('')
                    setQuery('')
                  }}
                  aria-label="清空搜索"
                  className="shrink-0 text-ink-4"
                >
                  ×
                </button>
              ) : null}
            </div>
          </div>
        ) : null}

        <div className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto px-4 pb-2">
          {CATEGORIES.map((entry) => (
            <button
              key={entry.value || 'all'}
              type="button"
              onClick={() => setCategory(entry.value)}
              aria-pressed={category === entry.value}
              className="chip shrink-0"
              data-active={category === entry.value}
            >
              {entry.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setUnreadOnly((value) => !value)}
            aria-pressed={unreadOnly}
            className="chip shrink-0"
            data-active={unreadOnly}
          >
            未读 {unreadCount > 0 ? unreadCount : ''}
          </button>
        </div>
      </div>

      <div {...handlers} style={{ transform: pull ? `translateY(${pull}px)` : undefined }} className="transition-transform duration-100">
        {pull > 0 ? (
          <div className="flex items-center justify-center py-2 text-[11px] text-ink-4">
            {pull >= 56 ? '松开刷新' : '下拉刷新'}
          </div>
        ) : null}

        {loading && !items.length ? <LoadingBlock rows={4} /> : null}
        {error && !items.length ? <ErrorState error={error} onRetry={retry} /> : null}

        {!loading && !error && !visibleItems.length ? (
          <EmptyState
            title={unreadOnly && items.length ? '都读完了' : '没有匹配的内容'}
            hint={
              unreadOnly && items.length
                ? '关掉「未读」筛选可以看到全部内容。'
                : enabledFilters.length
                  ? `当前筛选：${enabledFilters.join(' · ')}，试试更宽的时间窗口。`
                  : '稍后再来，或切到「全部」看看。'
            }
            action={
              unreadOnly || enabledFilters.length ? (
                <button
                  type="button"
                  onClick={() => {
                    setUnreadOnly(false)
                    setMode('all')
                    setCategory('')
                    setWindow('7d')
                    setQueryInput('')
                  }}
                  className="btn-ghost mt-2 px-3 py-1.5 text-xs"
                >
                  重置筛选
                </button>
              ) : null
            }
          />
        ) : null}

        <div className="px-4">
          {groups.map((group) => (
            <section key={group.key}>
              <div className="flex items-baseline gap-2 pb-2 pt-4">
                <h2 className="text-[13px] font-semibold text-ink-2">{group.label}</h2>
                <span className="text-[11px] text-ink-4">
                  {group.monthDay} {group.weekday}
                </span>
                <span className="ml-auto font-mono text-[11px] tabular-nums text-ink-4">{group.items.length} 条</span>
              </div>
              <div className="space-y-2">
                {group.items.map((item) => (
                  <ItemCard key={item.id} item={item} unread={!has(item.id)} onRead={mark} />
                ))}
              </div>
            </section>
          ))}
        </div>

        <div ref={sentinelRef} />
        {page.hasMore && !error ? <InlineSpinner label="加载更多" /> : null}
        {!page.hasMore && items.length > 0 ? (
          <p className="py-6 text-center text-[11px] text-ink-4">
            已加载 {formatCount(items.length)} 条 · 已读 {formatCount(readCount)} 条
          </p>
        ) : null}
      </div>
    </div>
  )
}
