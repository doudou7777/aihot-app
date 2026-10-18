import { toSiteUrl } from '../api'
import { useStory } from '../hooks/useContent'
import { navigate } from '../hooks/useRoute'
import { formatTime, relativeTime } from '../lib/format'
import { ErrorState, LoadingBlock } from './States'

function ReportRow({ report }) {
  const original = toSiteUrl(report.links?.original)
  return (
    <li className="border-t border-line-soft pt-2.5 first:border-t-0 first:pt-0">
      <div className="flex items-start gap-2">
        <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-line-strong" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h3 className="text-[13px] font-medium leading-snug text-ink">{report.title}</h3>
          {report.summary ? <p className="mt-1 text-[12px] leading-relaxed text-ink-3">{report.summary}</p> : null}
          <p className="mt-1 flex items-center gap-2 text-[11px] text-ink-4">
            {report.source?.firstParty ? (
              <span className="rounded-mark bg-accent-soft px-1 py-[1px] text-accent-ink">一手</span>
            ) : null}
            <span className="truncate">{report.source?.name}</span>
            <span className="font-mono tabular-nums">{formatTime(report.publishedAt)}</span>
            {original ? (
              <a href={original} target="_blank" rel="noopener noreferrer" className="ml-auto shrink-0 text-accent no-underline">
                原文
              </a>
            ) : null}
          </p>
        </div>
      </div>
    </li>
  )
}

export default function StoryView({ publicId }) {
  const { data, loading, error, refresh } = useStory(publicId)
  const story = data?.story

  return (
    <div className="px-4">
      <button type="button" onClick={() => navigate('#/hot')} className="pt-3 text-[12px] text-accent">
        ← 返回热点榜
      </button>

      {loading && !story ? <LoadingBlock rows={3} /> : null}
      {error ? <ErrorState error={error} onRetry={refresh} /> : null}

      {story ? (
        <>
          <header className="border-b border-line-soft pb-3 pt-2">
            <div className="flex items-center gap-2">
              <span
                className={`rounded-mark px-1.5 py-[1px] text-[10px] ${
                  story.status === 'settled' ? 'bg-bg-muted text-ink-3' : 'bg-hot-soft text-hot'
                }`}
              >
                {story.status === 'settled' ? '已沉淀' : '发酵中'}
              </span>
              <span className="text-[11px] text-ink-4">
                {story.sourceCount} 个来源 · {story.reportCount} 条报道
              </span>
              <span className="ml-auto text-[11px] text-ink-4">{relativeTime(story.latestAt)}更新</span>
            </div>
            <h1 className="mt-2 text-[18px] font-semibold leading-snug text-ink">{story.title}</h1>
            {story.latest ? <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">最新进展：{story.latest}</p> : null}
          </header>

          {story.digest ? (
            <section className="card mt-3 px-3.5 py-3 shadow-card">
              <h2 className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
                <span className="h-3 w-[3px] rounded-full bg-accent" aria-hidden="true" />
                AI 综述
              </h2>
              <p className="mt-1.5 whitespace-pre-line text-[13px] leading-[1.7] text-ink-2">{story.digest}</p>
            </section>
          ) : null}

          {story.reports?.length ? (
            <section className="card mt-2.5 px-3.5 py-3 shadow-card">
              <h2 className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
                <span className="h-3 w-[3px] rounded-full bg-amber" aria-hidden="true" />
                报道时间线
              </h2>
              <ul className="mt-2.5 space-y-2.5">
                {story.reports.map((report) => (
                  <ReportRow key={report.id} report={report} />
                ))}
              </ul>
            </section>
          ) : null}

          {story.related?.length ? (
            <section className="pb-4 pt-3">
              <h2 className="pb-1.5 text-[12px] font-medium text-ink-3">相关事件</h2>
              <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
                {story.related.map((entry, index) => (
                  <button
                    key={entry.publicId}
                    type="button"
                    onClick={() => navigate(`#/story/${entry.publicId}`)}
                    className={`flex w-full items-center gap-2 px-3 py-2.5 text-left active:bg-bg-sunk ${
                      index ? 'border-t border-line-soft' : ''
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">{entry.title}</span>
                    <span className="shrink-0 text-[11px] text-ink-4">›</span>
                  </button>
                ))}
              </div>
            </section>
          ) : null}

          <p className="pb-4 text-[11px] text-ink-4">
            <a href={toSiteUrl(story.links?.aihot)} target="_blank" rel="noopener noreferrer" className="text-ink-4 no-underline">
              在 AIHOT 网站查看完整事件 ↗
            </a>
          </p>
        </>
      ) : null}
    </div>
  )
}
