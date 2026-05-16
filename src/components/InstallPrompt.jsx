import { useState, useEffect } from 'react'

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null)
  const [show, setShow] = useState(false)

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault()
      setDeferred(e)
      setShow(true)
    }
    window.addEventListener('beforeinstallprompt', handler)
    // 已安装的 PWA 不显示
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setShow(false)
    }
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  if (!show) return null

  const install = async () => {
    if (!deferred) return
    deferred.prompt()
    const { outcome } = await deferred.userChoice
    if (outcome === 'accepted') {
      setShow(false)
    }
    setDeferred(null)
  }

  return (
    <div className="fixed bottom-20 inset-x-4 z-50 flex justify-center pointer-events-none">
      <div className="bg-card border border-border rounded-xl px-4 py-3 shadow-lg pointer-events-auto max-w-sm w-full">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white">添加到主屏幕</p>
            <p className="text-xs text-muted mt-0.5">安装后获得更流畅的浏览体验</p>
          </div>
          <div className="flex items-center gap-2 ml-3 shrink-0">
            <button onClick={() => setShow(false)} className="text-xs text-muted hover:text-white px-2 py-1">
              稍后
            </button>
            <button onClick={install} className="text-xs bg-accent text-white px-3 py-1.5 rounded-lg font-medium">
              安装
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
