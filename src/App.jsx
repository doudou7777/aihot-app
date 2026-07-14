import { useState, useCallback, useRef } from 'react'
import Header from './components/Header'
import FeedList from './components/FeedList'
import DailyView from './components/DailyView'
import InstallPrompt from './components/InstallPrompt'
import BackToTop from './components/BackToTop'
import { useFeed } from './hooks/useFeed'
import { useDaily } from './hooks/useDaily'

export default function App() {
  const [activeTab, setActiveTab] = useState('feed')
  const [activeChannel, setActiveChannel] = useState('')
  const [activeCategory, setActiveCategory] = useState('')
  const { items, loading, refreshing, hasNext, error, loadMore, refresh, retry } = useFeed({
    channel: activeChannel,
    category: activeCategory,
  })
  const daily = useDaily({ enabled: activeTab === 'daily' })

  const touchStartY = useRef(0)
  const touchStartedAtTop = useRef(false)
  const [pullActive, setPullActive] = useState(false)
  const [pullRefreshing, setPullRefreshing] = useState(false)

  const refreshCurrent = useCallback(
    () => activeTab === 'feed' ? refresh() : daily.refresh(),
    [activeTab, daily.refresh, refresh]
  )

  const handleTouchStart = useCallback(e => {
    touchStartY.current = e.touches[0].clientY
    touchStartedAtTop.current = window.scrollY <= 10
    setPullActive(false)
  }, [])

  const handleTouchMove = useCallback(e => {
    if (!touchStartedAtTop.current) return
    const dy = e.touches[0].clientY - touchStartY.current
    setPullActive(dy > 40)
  }, [])

  const handleTouchEnd = useCallback(async () => {
    touchStartedAtTop.current = false
    if (pullActive) {
      setPullActive(false)
      setPullRefreshing(true)
      try {
        await refreshCurrent()
      } finally {
        setPullRefreshing(false)
      }
    }
  }, [pullActive, refreshCurrent])

  const handleTouchCancel = useCallback(() => {
    touchStartedAtTop.current = false
    setPullActive(false)
  }, [])

  return (
    <div
      className="min-h-screen bg-bg safe-bottom"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchCancel}
    >
      {/* Top bar */}
      <div className="fixed top-0 inset-x-0 z-50 bg-bg/95 backdrop-blur border-b border-border safe-top">
        {/* Tab switcher */}
        <div className="flex items-center justify-center px-4 py-2 max-w-lg mx-auto">
          <div className="flex bg-card rounded-lg p-0.5">
            <button
              onClick={() => setActiveTab('feed')}
              className={`px-5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'feed' ? 'bg-accent text-white' : 'text-muted'
              }`}
            >
              AI动态
            </button>
            <button
              onClick={() => setActiveTab('daily')}
              className={`px-5 py-1.5 rounded-md text-sm font-medium transition-colors ${
                activeTab === 'daily' ? 'bg-accent text-white' : 'text-muted'
              }`}
            >
              AI日报
            </button>
          </div>
        </div>
        {activeTab === 'feed' && (
          <Header
            activeChannel={activeChannel}
            activeCategory={activeCategory}
            onChannelChange={setActiveChannel}
            onCategoryChange={setActiveCategory}
          />
        )}
      </div>

      {/* Pull to refresh indicator */}
      <div
        className={`pull-indicator ${pullActive || pullRefreshing ? 'active' : ''}`}
        style={{ top: activeTab === 'feed' ? 'var(--feed-header-height)' : 'var(--tab-header-height)' }}
      >
        <div className="w-5 h-5 border-2 border-muted border-t-accent rounded-full animate-spin" />
      </div>

      {/* Header offsets share the same CSS variables as sticky content. */}
      {activeTab === 'feed' ? (
        <main className="pt-[var(--feed-header-height)]">
          <FeedList
            items={items}
            loading={loading}
            refreshing={refreshing}
            hasNext={hasNext}
            error={error}
            onLoadMore={loadMore}
            onRetry={retry}
          />
        </main>
      ) : (
        <main className="pt-[var(--tab-header-height)]">
          <DailyView {...daily} />
        </main>
      )}

      <BackToTop />
      <InstallPrompt />

      {activeTab === 'feed' && error && items.length > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-50 flex justify-center pointer-events-none">
          <div className="bg-red-900/95 text-red-200 text-xs px-4 py-2 rounded-full pointer-events-auto shadow-lg">
            加载失败 · <button onClick={retry} className="underline font-medium">点击重试</button>
          </div>
        </div>
      )}
    </div>
  )
}
