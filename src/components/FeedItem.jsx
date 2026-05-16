import { useState } from 'react'
import { proxyImage } from '../api'

function ScoreBadge({ score }) {
  if (score == null) return null
  let color = 'text-muted'
  if (score >= 75) color = 'text-orange-400'
  else if (score >= 65) color = 'text-yellow-400'
  else if (score >= 50) color = 'text-green-400'
  return (
    <span className={`text-xs font-mono font-bold ${color}`}>
      精选{score}
    </span>
  )
}

function formatTime(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
}

export default function FeedItem({ item }) {
  const [expanded, setExpanded] = useState(false)
  const { titleZh, summaryZh, author, publishedAt, aiSelected, aiSelectedReason, aiTags, finalScore, source, rawJson } = item

  const avatar = rawJson?.author?.avatar
  const media = rawJson?.media
  const mainMedia = media?.find(m => m.type === 'photo') || media?.[0]

  return (
    <article className="bg-card border border-border rounded-xl p-4 active:scale-[0.99] transition-transform">
      {/* Header: source + score */}
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2 min-w-0">
          {avatar && (
            <img
              src={proxyImage(avatar)}
              alt=""
              className="w-5 h-5 rounded-full shrink-0 bg-border"
              loading="lazy"
              onError={e => { e.target.style.display = 'none' }}
            />
          )}
          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-xs text-muted truncate">
              {source?.name || author}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {aiSelected && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/20 text-accent font-medium">
              精选
            </span>
          )}
          <ScoreBadge score={finalScore} />
        </div>
      </div>

      {/* Title */}
      {titleZh && (
        <h3
          className={`text-[15px] font-semibold leading-snug text-white mb-1.5 cursor-pointer ${expanded ? '' : 'line-clamp-2'}`}
          onClick={() => setExpanded(!expanded)}
        >
          {titleZh}
        </h3>
      )}

      {/* Summary */}
      {summaryZh && (
        <p
          className={`text-sm text-muted leading-relaxed mb-2.5 cursor-pointer ${expanded ? '' : 'line-clamp-3'}`}
          onClick={() => setExpanded(!expanded)}
        >
          {summaryZh}
        </p>
      )}

      {/* Main image */}
      {mainMedia?.url && (
        <div className="mb-3 -mx-1 rounded-lg overflow-hidden">
          <img
            src={proxyImage(mainMedia.url)}
            alt=""
            className="w-full h-auto max-h-48 object-cover bg-border"
            loading="lazy"
          />
        </div>
      )}

      {/* Tags */}
      {aiTags?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-2">
          {aiTags.map(t => (
            <span key={t.tag} className="text-[11px] px-2 py-0.5 rounded-full bg-accent-dim text-accent">
              {t.tag}
            </span>
          ))}
        </div>
      )}

      {/* AI recommendation reason */}
      {aiSelected && aiSelectedReason && (
        <div className="mt-2 pt-2.5 border-t border-border">
          <p className="text-xs text-muted leading-relaxed">
            <span className="text-accent font-medium">推荐理由：</span>
            {aiSelectedReason}
          </p>
        </div>
      )}

      {/* Time + expand toggle + source link */}
      <div className="mt-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-muted">{formatTime(publishedAt)}</span>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[11px] text-accent/70 active:text-accent"
          >
            {expanded ? '收起' : '展开'}
          </button>
        </div>
        {item.url && (
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] text-accent active:text-accent/70"
            onClick={e => e.stopPropagation()}
          >
            查看原文 →
          </a>
        )}
      </div>
    </article>
  )
}
