import { CHANNELS, CATEGORIES } from '../api'

export default function Header({ activeChannel, activeCategory, onChannelChange, onCategoryChange }) {
  return (
    <header>
      <div className="flex items-center justify-between h-10 px-4 max-w-lg mx-auto">
        <span className="text-xs text-muted">AI 自动挑选的高价值内容</span>
      </div>

      {/* Channel filter row */}
      <div className="flex gap-1 px-4 py-1.5 overflow-x-auto no-scrollbar max-w-lg mx-auto">
        {CHANNELS.map(ch => (
          <button
            key={ch.slug}
            onClick={() => onChannelChange(ch.slug)}
            className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
              activeChannel === ch.slug
                ? 'bg-accent text-white'
                : 'bg-card text-muted hover:text-white hover:bg-border'
            }`}
          >
            {ch.label}
          </button>
        ))}
      </div>

      {/* Category filter row */}
      <div className="flex gap-1 px-4 py-1.5 overflow-x-auto no-scrollbar max-w-lg mx-auto">
        {CATEGORIES.map(cat => (
          <button
            key={cat.slug}
            onClick={() => onCategoryChange(cat.slug)}
            className={`shrink-0 px-2.5 py-1 rounded-full text-xs font-medium transition-colors ${
              activeCategory === cat.slug
                ? 'bg-accent text-white'
                : 'bg-card text-muted hover:text-white hover:bg-border'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </header>
  )
}
