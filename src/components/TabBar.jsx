import { TABS } from '../hooks/useRoute'

const ICONS = {
  feed: (
    <>
      <path d="M12 4.2 13.6 9l4.8 1.6-4.8 1.6L12 17l-1.6-4.8L5.6 10.6 10.4 9 12 4.2Z" />
      <path d="M18.4 15.6l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7.7-2Z" />
    </>
  ),
  hot: (
    <>
      <path d="M12 3.5c2.6 2.4 3.2 4.6 2.4 6.6 1.6-.6 2.6-1.7 3.1-3.1 1.4 2.1 1.9 4.2 1.2 6.3a7 7 0 0 1-13.4 0c-.6-2 .1-4.1 1.9-6.2" />
      <path d="M12 20.2c-1.9 0-3.2-1.3-3.2-3.1 0-1.6 1.1-2.7 2-3.9.5-.8.9-1.6 1.2-2.5 1.4 1.6 3.2 3.6 3.2 6.4 0 1.8-1.3 3.1-3.2 3.1Z" />
    </>
  ),
  reports: (
    <>
      <path d="M5 4.5h11.5A2.5 2.5 0 0 1 19 7v12.5H7.5A2.5 2.5 0 0 1 5 17V4.5Z" />
      <path d="M19 8.5h1.5v11H7.5" />
      <path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" />
    </>
  ),
  me: (
    <>
      <circle cx="12" cy="8.5" r="3.6" />
      <path d="M5 20c.6-3.4 3.4-5.2 7-5.2s6.4 1.8 7 5.2" />
    </>
  ),
}

export default function TabBar({ active }) {
  return (
    <nav
      aria-label="底部导航"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="shell-max grid grid-cols-4">
        {TABS.map((tab) => {
          const isActive = active === tab.key
          return (
            <li key={tab.key}>
              <a
                href={tab.path}
                aria-current={isActive ? 'page' : undefined}
                className={`flex flex-col items-center gap-1 py-2 text-[10px] no-underline transition-colors duration-150 ${
                  isActive ? 'text-accent' : 'text-ink-4'
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={isActive ? 1.8 : 1.5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-[21px] w-[21px]"
                  aria-hidden="true"
                >
                  {ICONS[tab.key]}
                </svg>
                <span className={isActive ? 'font-medium' : undefined}>{tab.label}</span>
              </a>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
