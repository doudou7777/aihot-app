import { useCallback, useRef, useState } from 'react'
import { createReadTracker, loadReadIds } from '../lib/storage'

export function useReadTracker() {
  const trackerRef = useRef(null)
  if (!trackerRef.current) trackerRef.current = createReadTracker(loadReadIds())
  const [, setVersion] = useState(0)

  const has = useCallback((id) => trackerRef.current.has(id), [])

  const mark = useCallback((id) => {
    if (trackerRef.current.mark(id)) {
      trackerRef.current.flush()
      setVersion((value) => value + 1)
    }
  }, [])

  const clear = useCallback(() => {
    trackerRef.current.clear()
    setVersion((value) => value + 1)
  }, [])

  const count = trackerRef.current.size

  return { has, mark, clear, count }
}
