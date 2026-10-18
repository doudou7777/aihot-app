const ICONS = {
  light: (
    <path d="M12 4.5v-1M12 20.5v-1M4.5 12h-1M20.5 12h-1M6.7 6.7l-.7-.7M18 18l-.7-.7M17.3 6.7l.7-.7M6 18l.7-.7M12 8.2a3.8 3.8 0 1 0 0 7.6 3.8 3.8 0 0 0 0-7.6Z" />
  ),
  dark: <path d="M20 13.2A8 8 0 0 1 10.8 4a8 8 0 1 0 9.2 9.2Z" />,
  system: (
    <>
      <path d="M4 5.5h16v9H4z" />
      <path d="M9 18.5h6M12 14.5v4" />
    </>
  ),
}

export default function AppHeader({ theme, resolvedTheme, onCycleTheme }) {
  const icon = theme === 'system' ? ICONS.system : resolvedTheme === 'dark' ? ICONS.dark : ICONS.light
  const label = theme === 'system' ? '跟随系统' : resolvedTheme === 'dark' ? '深色' : '浅色'
  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-line bg-bg pt-[env(safe-area-inset-top)]">
      <div className="shell-max flex h-[var(--bar-h)] items-center justify-between">
        <a href="#/" className="flex items-baseline gap-1.5 text-ink no-underline">
          <span className="text-[17px] font-semibold tracking-tight">AIHOT</span>
          <span className="h-1.5 w-1.5 translate-y-[-1px] rounded-full bg-accent" />
          <span className="text-[11px] font-normal text-ink-4">AI 精选</span>
        </a>
        <button
          type="button"
          onClick={onCycleTheme}
          className="btn-icon"
          aria-label={`当前外观：${label}，点击切换`}
          title={label}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-[18px] w-[18px]"
            aria-hidden="true"
          >
            {icon}
          </svg>
        </button>
      </div>
    </header>
  )
}
