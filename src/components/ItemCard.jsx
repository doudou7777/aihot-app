import { useState } from 'react'
import { toSiteUrl } from '../api'
import { categoryLabel, formatTime, itemTimestamp, SCORE_TONE_CLASS, scoreTone } from '../lib/format'

export default function ItemCard({ item, unread = false, onRead }) {
  const [expanded, setExpanded] = useState(false)
  const timestamp = itemTimestamp(item)
  const score = typeof item.score === 'number' ? item.score : null
  const original = toSiteUrl(item.links?.original)
  const detail = toSiteUrl(item.links?.aihot)

  const toggle = () => {
    setExpanded((value) => !value)
    onRead?.(item.id)
  }

  return (
    <article className="card px-3.5 py-3 shadow-card">
      <div className="flex items-center gap-1.5 text-[11px] text-ink-4">
        {item.category ? (
          <span className="shrink-0 rounded-mark bg-accent-soft px-1.5 py-[1px] font-medium text-accent-ink">
            {categoryLabel(item.category)}
          </span>
        ) : null}
        <span className="truncate text-ink-3">{item.source?.name || '未知来源'}</span>
        <span className="ml-auto flex shrink-0 items-center gap-1.5">
          {item.selected ? (
            <span className="rounded-mark bg-accent-softer px-1.5 py-[1px] text-accent-ink">精选</span>
          ) : null}
          {score !== null ? (
            <span className={`rounded-mark px-1.5 py-[1px] font-mono tabular-nums ${SCORE_TONE_CLASS[scoreTone(score)]}`}>
              {score}
            </span>
          ) : null}
        </span>
      </div>

      <button type="button" onClick={toggle} className="mt-2 block w-full text-left" aria-expanded={expanded}>
        <h3 className="flex items-start gap-1.5 text-[15px] font-semibold leading-[1.45] text-ink">
          {unread ? <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-accent" aria-label="未读" /> : null}
          <span className={expanded ? undefined : 'line-clamp-3'}>{item.title}</span>
        </h3>
        {item.summary ? (
          <p className={`mt-1.5 text-[13px] leading-[1.65] text-ink-3 ${expanded ? '' : 'line-clamp-3'}`}>
            {item.summary}
          </p>
        ) : null}
      </button>

      {expanded && item.reason ? (
        <div className="mt-2.5 border-l-2 border-accent/45 pl-2.5 text-[12px] leading-relaxed text-ink-3">
          <span className="font-medium text-accent-ink">推荐理由 </span>
          {item.reason}
        </div>
      ) : null}

      <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-4">
        <span className="font-mono tabular-nums">{formatTime(timestamp)}</span>
        <span className="flex items-center gap-3">
          {detail ? (
            <a href={detail} target="_blank" rel="noopener noreferrer" className="text-ink-4 no-underline">
              详情
            </a>
          ) : null}
          {original ? (
            <a href={original} target="_blank" rel="noopener noreferrer" className="text-accent no-underline">
              原文 ↗
            </a>
          ) : null}
        </span>
      </div>
    </article>
  )
}
