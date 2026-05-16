import { useState, useCallback, useRef } from 'react'
import Header from './components/Header'
import FeedList from './components/FeedList'
import DailyView from './components/DailyView'
import InstallPrompt from './components/InstallPrompt'
import BackToTop from './components/BackToTop'
import { useFeed } from './hooks/useFeed'

export default function App() {
  const [activeTab, setActiveTab] = useState('feed')
  const [activeChannel, setActiveChannel] = useState('')
  const [activeCategory, setActiveCategory] = useState('')
  const { items, loading, refreshing, hasNext, error, loadMore, refresh } = useFeed({
    channel: activeChannel,
    category: activeCategory,
  })

  const touchStartY = useRef(0)
  const [pullActive, setPullActive] = useState(false)

  const handleTouchStart = useCallback(e => {
    touchStartY.current = e.touches[0].clientY
  }, [])

  const handleTouchMove = useCallback(e => {
    if (window.scrollY > 10) return
    const dy = e.touches[0].clientY - touchStartY.current
    if (dy > 40) setPullActive(true)
  }, [])

  const handleTouchEnd = useCallback(async () => {
    if (pullActive) {
      setPullActive(false)
      await refresh()
    }
  }, [pullActive, refresh])

  return (
    <div
      className="min-h-screen bg-bg safe-bottom"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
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
      <div className={`pull-indicator ${pullActive ? 'active' : ''}`}>
        <div className="w-5 h-5 border-2 border-muted border-t-accent rounded-full animate-spin" />
      </div>

      {/* safe-top(~24) + tab-row(~48) + border(1) ≈ 73px */}
      {activeTab === 'feed' ? (
        <main className="pt-[188px]">
          <FeedList
            items={items}
            loading={loading}
            refreshing={refreshing}
            hasNext={hasNext}
            error={error}
            onLoadMore={loadMore}
            onRefresh={refresh}
          />
        </main>
      ) : (
        <main className="pt-[76px]">
          <DailyView />
        </main>
      )}

      <BackToTop />
      <InstallPrompt />

      {error && items.length > 0 && (
        <div className="fixed bottom-4 inset-x-4 z-50 flex justify-center pointer-events-none">
          <div className="bg-red-900/95 text-red-200 text-xs px-4 py-2 rounded-full pointer-events-auto shadow-lg">
            加载失败 · <button onClick={loadMore} className="underline font-medium">点击重试</button>
          </div>
        </div>
      )}
    </div>
  )
}
