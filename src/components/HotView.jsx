import { useMemo, useState } from 'react'
import { toSiteUrl } from '../api'
import { useHotTopics } from '../hooks/useContent'
import { usePullToRefresh } from '../hooks/usePullToRefresh'
import { formatCount, formatTime, itemTimestamp, relativeTime } from '../lib/format'
import NoticeBanner from './NoticeBanner'
import { ErrorState, LoadingBlock } from './States'

const RANK_CLASS = {
  1: 'text-rank-1',
  2: 'text-rank-2',
  3: 'text-rank-3',
}

function storyPublicId(href) {
  const match = /\/stor(?:y|ies)\/([^/?#]+)/.exec(toSiteUrl(href))
  return match ? match[1] : ''
}

function HotRow({ topic }) {
  const storyId = storyPublicId(topic.links?.story)
  const detail = toSiteUrl(topic.links?.aihot)
  const href = storyId ? `#/story/${storyId}` : detail || toSiteUrl(topic.links?.original)
  const external = !storyId
  const sources = Array.isArray(topic.sourceNames) ? topic.sourceNames : []

  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className="block border-b border-line-soft px-4 py-3 no-underline transition-colors duration-150 active:bg-bg-sunk"
    >
      <div className="flex gap-3">
        <span
          className={`w-7 shrink-0 pt-[1px] font-mono text-[15px] font-semibold tabular-nums ${
            RANK_CLASS[topic.rank] || 'text-rank-rest'
          }`}
        >
          {String(topic.rank).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-semibold leading-[1.5] text-ink">{topic.title}</h3>
          <p className="mt-1 truncate text-[11px] text-ink-4">
            {topic.source?.name}
            {sources.length > 1 ? ` 等 ${sources.length} 家` : ''}
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-ink-4">
            <span>{formatCount(topic.sourceCount)} 个来源</span>
            {typeof topic.participantCount === 'number' ? (
              <span>{formatCount(topic.participantCount)} 位参与者</span>
            ) : null}
            {typeof topic.signalCount === 'number' ? <span>{formatCount(topic.signalCount)} 条信号</span> : null}
            <span className="ml-auto font-mono tabular-nums">{formatTime(topic.latestAt)}</span>
          </div>
        </div>
      </div>
    </a>
  )
}

export default function HotView() {
  const { data, loading, error, refresh } = useHotTopics()
  const [noticeDismissed, setNoticeDismissed] = useState(false)
  const { pull, handlers } = usePullToRefresh(refresh)

  const topics = useMemo(() => (Array.isArray(data?.items) ? data.items : []), [data])
  const updatedAt = useMemo(() => {
    const latest = topics.reduce((value, topic) => {
      const time = itemTimestamp({ publishedAt: topic.latestAt })
      return time && (!value || time > value) ? time : value
    }, null)
    return latest ? relativeTime(latest) : ''
  }, [topics])

  return (
    <div>
      {data?.notice && !noticeDismissed ? (
        <NoticeBanner notice={data.notice} onDismiss={() => setNoticeDismissed(true)} />
      ) : null}

      <header className="border-b border-line-soft px-4 pb-3 pt-3">
        <h1 className="text-[15px] font-semibold leading-snug text-ink">过去 48 小时 AI 圈讨论最多的 10 件事</h1>
        <p className="mt-1 text-[11px] text-ink-4">
          {updatedAt ? `${updatedAt}更新 · ` : ''}按讨论热度排序
        </p>
      </header>

      <div {...handlers} style={{ transform: pull ? `translateY(${pull}px)` : undefined }}>
        {pull > 0 ? (
          <div className="py-2 text-center text-[11px] text-ink-4">{pull >= 56 ? '松开刷新' : '下拉刷新'}</div>
        ) : null}

        {loading && !topics.length ? <LoadingBlock rows={4} /> : null}
        {error && !topics.length ? <ErrorState error={error} onRetry={refresh} /> : null}

        <div className="rounded-none">
          {topics.map((topic) => (
            <HotRow key={`${topic.rank}-${topic.id}`} topic={topic} />
          ))}
        </div>

        {topics.length ? (
          <div className="px-4 py-4 text-[11px] leading-relaxed text-ink-4">
            <p className="font-medium text-ink-3">热度是怎么算的？</p>
            <p className="mt-1">
              同一家媒体重复发布只算一次，越近的讨论权重越高，每 24 小时减半；榜单只覆盖过去 48 小时。
            </p>
          </div>
        ) : null}
      </div>
    </div>
  )
}
