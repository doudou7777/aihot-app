import { toSiteUrl } from '../api'
import { formatDateKey, formatTime } from '../lib/format'

function ItemLink({ links, children }) {
  const href = toSiteUrl(links?.original) || toSiteUrl(links?.aihot)
  if (!href) return <span>{children}</span>
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className="no-underline">
      {children}
    </a>
  )
}

function SectionItem({ item }) {
  return (
    <li className="border-t border-line-soft pt-2.5 first:border-t-0 first:pt-0">
      <ItemLink links={item.links}>
        <h4 className="text-[13.5px] font-medium leading-snug text-ink">{item.title}</h4>
      </ItemLink>
      {item.summary ? <p className="mt-1 text-[12.5px] leading-relaxed text-ink-3">{item.summary}</p> : null}
      <p className="mt-1.5 flex items-center gap-2 text-[11px] text-ink-4">
        <span className="truncate">{item.source?.name}</span>
        {item.publishedAt ? <span className="font-mono tabular-nums">{formatTime(item.publishedAt)}</span> : null}
        {toSiteUrl(item.links?.original) ? (
          <a
            href={toSiteUrl(item.links.original)}
            target="_blank"
            rel="noopener noreferrer"
            className="ml-auto shrink-0 text-accent no-underline"
          >
            原文
          </a>
        ) : null}
      </p>
    </li>
  )
}

function Section({ label, summary, items = [] }) {
  return (
    <section className="card px-3.5 py-3 shadow-card">
      <h3 className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
        <span className="h-3 w-[3px] rounded-full bg-accent" aria-hidden="true" />
        {label}
      </h3>
      {summary ? <p className="mt-1.5 text-[12.5px] leading-relaxed text-ink-3">{summary}</p> : null}
      {items.length ? (
        <ul className="mt-2.5 space-y-2.5">
          {items.map((item, index) => (
            <SectionItem key={`${item.title}-${index}`} item={item} />
          ))}
        </ul>
      ) : null}
    </section>
  )
}

export default function ReportBody({ kind, report }) {
  if (!report) return null
  const isDaily = kind === 'daily'
  const title = isDaily ? formatDateKey(report.date) : report.headline || ''
  const sections = Array.isArray(report.sections) ? report.sections : []
  const flashes = Array.isArray(report.flashes) ? report.flashes : []

  return (
    <article className="space-y-2.5 px-4 pb-2">
      <header className="pb-1 pt-3">
        <p className="text-[11px] uppercase tracking-wide text-ink-4">
          {isDaily ? 'AI 日报' : kind === 'weekly' ? 'AI 周报' : 'AI 月报'}
        </p>
        <h1 className="mt-1 text-[18px] font-semibold leading-snug text-ink">
          {isDaily ? report.lead?.title || title : title}
        </h1>
        <p className="mt-1 text-[11px] text-ink-4">
          {isDaily ? title : `${report.periodStart || ''} — ${report.periodEnd || ''}`}
          {report.generatedAt ? ` · 生成于 ${formatTime(report.generatedAt)}` : ''}
        </p>
      </header>

      {isDaily && report.lead?.leadParagraph ? (
        <div className="card px-3.5 py-3 shadow-card">
          <h2 className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
            <span className="h-3 w-[3px] rounded-full bg-hot" aria-hidden="true" />
            头条
          </h2>
          <p className="mt-1.5 text-[13px] leading-[1.7] text-ink-2">{report.lead.leadParagraph}</p>
        </div>
      ) : null}

      {!isDaily && report.overview ? (
        <div className="card px-3.5 py-3 shadow-card">
          <p className="text-[13px] leading-[1.7] text-ink-2">{report.overview}</p>
        </div>
      ) : null}

      {sections.map((section, index) => (
        <Section key={`${section.label}-${index}`} label={section.label} summary={section.summary} items={section.items} />
      ))}

      {flashes.length ? (
        <section className="card px-3.5 py-3 shadow-card">
          <h3 className="flex items-center gap-2 text-[12.5px] font-semibold text-ink-2">
            <span className="h-3 w-[3px] rounded-full bg-amber" aria-hidden="true" />
            快讯
          </h3>
          <ul className="mt-2 space-y-2">
            {flashes.map((flash, index) => (
              <li key={`${flash.title}-${index}`} className="flex items-start gap-2">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ink-4" aria-hidden="true" />
                <div className="min-w-0">
                  <ItemLink links={flash.links}>
                    <p className="text-[12.5px] leading-snug text-ink-2">{flash.title}</p>
                  </ItemLink>
                  <p className="mt-0.5 text-[11px] text-ink-4">
                    {flash.source?.name}
                    {flash.publishedAt ? ` · ${formatTime(flash.publishedAt)}` : ''}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="pb-2 pt-1 text-center text-[11px] text-ink-4">内容由 AIHOT 整理 · 原文版权归原作者</p>
    </article>
  )
}
