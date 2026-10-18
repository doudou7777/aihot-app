import { API_ORIGIN } from '../api'

const THEMES = [
  { value: 'dark', label: '深色' },
  { value: 'system', label: '跟随系统' },
  { value: 'light', label: '浅色' },
]

const LINKS = [
  { label: 'AIHOT 官网', href: API_ORIGIN },
  { label: 'RSS · 精选', href: `${API_ORIGIN}/feed.xml` },
  { label: 'RSS · 全部', href: `${API_ORIGIN}/feed/all.xml` },
  { label: 'RSS · 日报', href: `${API_ORIGIN}/feed/daily.xml` },
  { label: '开放接口（OpenAPI）', href: `${API_ORIGIN}/openapi-v1.json` },
  { label: '意见反馈', href: `${API_ORIGIN}/feedback` },
  { label: 'GitHub 开源仓库', href: 'https://github.com/doudou7777/aihot-app' },
]

function Section({ title, children }) {
  return (
    <section className="px-4 pt-4">
      <h2 className="pb-1.5 text-[12px] font-medium text-ink-3">{title}</h2>
      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">{children}</div>
    </section>
  )
}

export default function ProfileView({ theme, setTheme, readCount = 0, onClearRead }) {
  return (
    <div className="pb-4">
      <header className="px-4 pb-1 pt-4">
        <h1 className="text-[17px] font-semibold text-ink">我的</h1>
        <p className="mt-1 text-[11.5px] leading-relaxed text-ink-4">
          AI 行业动态聚合 · 每日精选与 AI 日报，由数字生命卡兹克出品。
        </p>
      </header>

      <Section title="外观">
        <div className="grid grid-cols-3 gap-1 p-2">
          {THEMES.map((entry) => (
            <button
              key={entry.value}
              type="button"
              onClick={() => setTheme(entry.value)}
              aria-pressed={theme === entry.value}
              className={`rounded-control py-2 text-[12px] transition-colors duration-150 ${
                theme === entry.value ? 'bg-accent-soft font-medium text-accent-ink' : 'text-ink-3'
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="阅读">
        <div className="flex items-center gap-3 px-3 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="text-[13px] text-ink-2">已读记录</p>
            <p className="mt-0.5 text-[11px] text-ink-4">已标记 {readCount} 条，仅保存在本机</p>
          </div>
          <button type="button" onClick={onClearRead} className="btn-ghost px-2.5 py-1 text-[11.5px]">
            清空
          </button>
        </div>
      </Section>

      <Section title="更多">
        {LINKS.map((link, index) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center gap-3 px-3 py-2.5 text-[13px] text-ink-2 no-underline active:bg-bg-sunk ${
              index ? 'border-t border-line-soft' : ''
            }`}
          >
            <span className="flex-1">{link.label}</span>
            <span className="text-[11px] text-ink-4">↗</span>
          </a>
        ))}
      </Section>

      <p className="px-4 pt-5 text-center text-[11px] leading-relaxed text-ink-4">
        AIHOT for Android v3.0.0
        <br />
        内容版权归原作者所有 · 本站仅做聚合与摘要
      </p>
    </div>
  )
}
