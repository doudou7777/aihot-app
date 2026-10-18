import { ApiError } from '../api'

function describeError(error) {
  if (!error) return { title: '出了点问题', detail: '请稍后再试。' }
  if (error instanceof ApiError) {
    if (error.status === 0 || error.code === 'network_error') {
      return { title: '网络连接失败', detail: '检查网络后重试。' }
    }
    if (error.status === 429) {
      return { title: '请求太频繁', detail: '稍等片刻再刷新。' }
    }
    if (error.status === 503) {
      return { title: '服务暂时不可用', detail: 'AIHOT 正在维护，请稍后再试。' }
    }
    return {
      title: error.title || '请求失败',
      detail: error.detail || `HTTP ${error.status || '错误'}`,
    }
  }
  return { title: '加载失败', detail: error.message || '未知错误' }
}

export function LoadingBlock({ rows = 3 }) {
  return (
    <div className="space-y-2.5 px-4 py-3" aria-busy="true" aria-live="polite">
      {Array.from({ length: rows }).map((_, index) => (
        <div key={index} className="rounded-card border border-line bg-surface p-3.5 shadow-card">
          <div className="skeleton h-3 w-16" />
          <div className="skeleton mt-3 h-4 w-11/12" />
          <div className="skeleton mt-2 h-4 w-3/4" />
          <div className="skeleton mt-3 h-3 w-full" />
          <div className="skeleton mt-2 h-3 w-5/6" />
        </div>
      ))}
    </div>
  )
}

export function EmptyState({ title = '暂时没有内容', hint, action }) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-panel bg-bg-muted text-lg text-ink-4">
        ◌
      </div>
      <p className="text-sm font-medium text-ink-2">{title}</p>
      {hint ? <p className="max-w-[16rem] text-xs leading-relaxed text-ink-4">{hint}</p> : null}
      {action}
    </div>
  )
}

export function ErrorState({ error, onRetry }) {
  const { title, detail } = describeError(error)
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-16 text-center">
      <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-panel bg-hot-soft text-lg text-hot">
        !
      </div>
      <p className="text-sm font-medium text-ink-2">{title}</p>
      <p className="max-w-[17rem] text-xs leading-relaxed text-ink-4">{detail}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry} className="btn-ghost mt-2 px-3 py-1.5 text-xs">
          重试
        </button>
      ) : null}
    </div>
  )
}

export function InlineSpinner({ label = '加载中' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-5 text-xs text-ink-4">
      <span className="h-3 w-3 animate-spin rounded-full border-[1.5px] border-line-strong border-t-accent" />
      {label}
    </div>
  )
}
