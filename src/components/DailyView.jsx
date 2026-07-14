function DailyItem({ item }) {
  return (
    <a
      href={item.sourceUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="block bg-card border border-border rounded-lg p-3 active:scale-[0.99] transition-transform"
    >
      <h4 className="text-sm font-medium text-white leading-snug mb-1">{item.title}</h4>
      {item.summary && (
        <p className="text-xs text-muted leading-relaxed mb-2">{item.summary}</p>
      )}
      {item.sourceName && (
        <span className="text-[11px] text-muted/70">{item.sourceName}</span>
      )}
    </a>
  )
}

export default function DailyView({ date, sections, flashes, loading, error, refresh }) {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="w-5 h-5 border-2 border-muted border-t-accent rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center py-20 gap-3">
        <p className="text-sm text-muted">加载失败: {error}</p>
        <button onClick={refresh} className="text-sm text-accent underline">点击重试</button>
      </div>
    )
  }

  return (
    <div className="px-4 max-w-lg mx-auto pb-6">
      {date && (
        <div className="mb-4">
          <h2 className="text-lg font-bold text-white">AI 日报</h2>
          <p className="text-xs text-muted">{date}</p>
        </div>
      )}

      {flashes.length > 0 && (
        <div className="mb-6 bg-accent/10 border border-accent/30 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-accent mb-2">快讯</h3>
          <ul className="space-y-2">
            {flashes.map((f, i) => (
              <li key={f.id || f.permalink || `${f.content || f.title}-${i}`} className="text-sm text-white/80">{f.content || f.title}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="space-y-6">
        {sections.map((section, i) => (
          <div key={section.label || i}>
            <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
              <span className="w-1 h-4 bg-accent rounded-full" />
              {section.label}
            </h3>
            <div className="space-y-2">
              {section.items.map((item, j) => (
                <DailyItem key={item.permalink || item.sourceUrl || `${section.label}-${j}`} item={item} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {sections.length === 0 && flashes.length === 0 && (
        <p className="text-center text-muted text-sm py-20">暂无日报内容</p>
      )}
    </div>
  )
}
