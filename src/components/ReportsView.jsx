import { useDailyArchive, useDailyReport, useMonthlyArchive, useMonthlyReport, useWeeklyArchive, useWeeklyReport } from '../hooks/useContent'
import { navigate } from '../hooks/useRoute'
import { formatMonthLabel, formatWeekLabel } from '../lib/format'
import ReportBody from './ReportBody'
import { EmptyState, ErrorState, LoadingBlock } from './States'

const KINDS = [
  { key: 'daily', label: '日报', path: '#/daily' },
  { key: 'weekly', label: '周报', path: '#/weekly' },
  { key: 'monthly', label: '月报', path: '#/monthly' },
]

function ArchiveList({ title, entries, toPath, renderMeta }) {
  if (!entries?.length) return null
  return (
    <section className="px-4 pb-4">
      <h2 className="pb-1 pt-3 text-[12px] font-medium text-ink-3">{title}</h2>
      <div className="overflow-hidden rounded-card border border-line bg-surface shadow-card">
        {entries.map((entry, index) => (
          <button
            key={`${renderMeta(entry).key}-${index}`}
            type="button"
            onClick={() => navigate(toPath(entry))}
            className={`flex w-full items-baseline gap-3 px-3 py-2.5 text-left transition-colors duration-150 active:bg-bg-sunk ${
              index ? 'border-t border-line-soft' : ''
            }`}
          >
            <span className="shrink-0 font-mono text-[11px] tabular-nums text-ink-4">{renderMeta(entry).label}</span>
            <span className="min-w-0 flex-1 truncate text-[12.5px] text-ink-2">{renderMeta(entry).title || '（无标题）'}</span>
            <span className="shrink-0 text-[11px] text-ink-4">›</span>
          </button>
        ))}
      </div>
    </section>
  )
}

function BackLink({ children, onClick }) {
  return (
    <div className="px-4 pt-2">
      <button type="button" onClick={onClick} className="text-[12px] text-accent">
        ← {children}
      </button>
    </div>
  )
}

function DailyPane({ date }) {
  const report = useDailyReport(date)
  const archive = useDailyArchive()
  const entries = archive.data?.items || []

  return (
    <div>
      {date ? <BackLink onClick={() => navigate('#/daily')}>最新一期</BackLink> : null}
      {report.loading && !report.data ? <LoadingBlock rows={2} /> : null}
      {report.error ? <ErrorState error={report.error} onRetry={report.refresh} /> : null}
      {report.data?.report ? <ReportBody kind="daily" report={report.data.report} /> : null}
      {!report.loading && !report.error && !report.data?.report && !date ? (
        <EmptyState title="还没有日报" hint="AIHOT 每天自动生成一份 AI 日报，稍后回来看看。" />
      ) : null}
      {entries.length ? (
        <ArchiveList
          title="往期日报"
          entries={entries}
          toPath={(entry) => `#/daily/${entry.date}`}
          renderMeta={(entry) => ({ key: entry.date, label: entry.date.slice(5), title: entry.leadTitle })}
        />
      ) : null}
    </div>
  )
}

function WeeklyPane({ week }) {
  const report = useWeeklyReport(week)
  const archive = useWeeklyArchive()
  const entries = archive.data?.items || []

  return (
    <div>
      {week ? <BackLink onClick={() => navigate('#/weekly')}>最新一期</BackLink> : null}
      {report.loading && !report.data ? <LoadingBlock rows={2} /> : null}
      {report.error ? <ErrorState error={report.error} onRetry={report.refresh} /> : null}
      {report.data?.report ? <ReportBody kind="weekly" report={report.data.report} /> : null}
      {!report.loading && !report.error && !report.data?.report && !week ? (
        <EmptyState title="还没有周报" hint="每周一 AIHOT 会汇总上一周的 AI 大事。" />
      ) : null}
      {entries.length ? (
        <ArchiveList
          title="往期周报"
          entries={entries}
          toPath={(entry) => `#/weekly/${entry.week}`}
          renderMeta={(entry) => ({ key: entry.week || entry.generatedAt, label: entry.week ? formatWeekLabel(entry.week).replace(/^\d{4}\s*/, '') : '', title: entry.headline })}
        />
      ) : null}
    </div>
  )
}

function MonthlyPane({ month }) {
  const report = useMonthlyReport(month)
  const archive = useMonthlyArchive()
  const entries = archive.data?.items || []

  return (
    <div>
      {month ? <BackLink onClick={() => navigate('#/monthly')}>最新一期</BackLink> : null}
      {report.loading && !report.data ? <LoadingBlock rows={2} /> : null}
      {report.error ? <ErrorState error={report.error} onRetry={report.refresh} /> : null}
      {report.data?.report ? <ReportBody kind="monthly" report={report.data.report} /> : null}
      {!report.loading && !report.error && !report.data?.report && !month ? (
        <EmptyState title="还没有月报" hint="每月初 AIHOT 会回顾上个月的 AI 进展。" />
      ) : null}
      {entries.length ? (
        <ArchiveList
          title="往期月报"
          entries={entries}
          toPath={(entry) => `#/monthly/${entry.month}`}
          renderMeta={(entry) => ({ key: entry.month || entry.generatedAt, label: entry.month ? formatMonthLabel(entry.month).replace(/^\d{4}\s*年\s*/, '') : '', title: entry.headline })}
        />
      ) : null}
    </div>
  )
}

export default function ReportsView({ route }) {
  const kind = route.name === 'weekly' ? 'weekly' : route.name === 'monthly' ? 'monthly' : 'daily'

  return (
    <div>
      <div className="sticky top-[var(--app-header)] z-30 border-b border-line-soft bg-bg px-4 py-2">
        <div className="flex rounded-control bg-bg-muted p-[3px]">
          {KINDS.map((entry) => (
            <button
              key={entry.key}
              type="button"
              onClick={() => navigate(entry.path)}
              aria-pressed={kind === entry.key}
              className={`flex-1 rounded-[6px] py-[5px] text-[12px] transition-colors duration-150 ${
                kind === entry.key ? 'bg-surface font-medium text-ink shadow-card' : 'text-ink-3'
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      {kind === 'daily' ? <DailyPane date={route.param} /> : null}
      {kind === 'weekly' ? <WeeklyPane week={route.param} /> : null}
      {kind === 'monthly' ? <MonthlyPane month={route.param} /> : null}
    </div>
  )
}
