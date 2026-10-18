import AppHeader from './components/AppHeader'
import FeedView from './components/FeedView'
import HotView from './components/HotView'
import ProfileView from './components/ProfileView'
import ReportsView from './components/ReportsView'
import StoryView from './components/StoryView'
import TabBar from './components/TabBar'
import { useReadTracker } from './hooks/useReadTracker'
import { useRoute } from './hooks/useRoute'
import { useTheme } from './hooks/useTheme'

const NEXT_THEME = { system: 'light', light: 'dark', dark: 'system' }

function activeTab(name) {
  if (name === 'hot') return 'hot'
  if (name === 'daily' || name === 'weekly' || name === 'monthly') return 'reports'
  if (name === 'me') return 'me'
  return 'feed'
}

export default function App() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const route = useRoute()
  const { count: readCount, clear: clearRead } = useReadTracker()

  return (
    <div className="min-h-dvh bg-bg text-ink antialiased">
      <AppHeader theme={theme} resolvedTheme={resolvedTheme} onCycleTheme={() => setTheme(NEXT_THEME[theme] || 'system')} />

      <main className="tabbar-offset mx-auto w-full max-w-[46rem] pt-[var(--app-header)]">
        {route.name === 'feed' ? <FeedView /> : null}
        {route.name === 'hot' ? <HotView /> : null}
        {route.name === 'story' ? <StoryView publicId={route.param} /> : null}
        {route.name === 'me' ? (
          <ProfileView theme={theme} setTheme={setTheme} readCount={readCount} onClearRead={clearRead} />
        ) : null}
        {route.name === 'daily' || route.name === 'weekly' || route.name === 'monthly' ? (
          <ReportsView route={route} />
        ) : null}
      </main>

      <TabBar active={activeTab(route.name)} />
    </div>
  )
}
