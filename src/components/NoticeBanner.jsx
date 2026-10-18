const STYLES = {
  legacy_sunset: 'border-hot/30 bg-hot-soft text-hot',
  domain_move: 'border-amber/35 bg-amber-soft text-amber-ink',
  skill_update: 'border-accent/30 bg-accent-soft text-accent-ink',
}

export default function NoticeBanner({ notice, onDismiss }) {
  if (!notice?.message) return null
  const tone = STYLES[notice.type] || 'border-line-strong bg-raised text-ink-3'
  return (
    <div className={`flex items-start gap-2 border-b px-4 py-2.5 text-[12px] leading-relaxed ${tone}`}>
      <div className="min-w-0 flex-1">
        <p className="whitespace-pre-line">{notice.message}</p>
        {notice.hint ? <p className="mt-1 opacity-80">{notice.hint}</p> : null}
        {notice.url ? (
          <a href={notice.url} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block underline">
            查看详情
          </a>
        ) : null}
      </div>
      {onDismiss ? (
        <button type="button" onClick={onDismiss} aria-label="关闭公告" className="-mr-1 shrink-0 px-1 text-base leading-none opacity-60">
          ×
        </button>
      ) : null}
    </div>
  )
}
