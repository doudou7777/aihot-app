/** @vitest-environment jsdom */

import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import FeedList from '../src/components/FeedList'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe('FeedList', () => {
  it('pauses automatic pagination while an error is awaiting manual retry', () => {
    const onLoadMore = vi.fn()

    class IntersectionObserverMock {
      constructor(callback) {
        this.callback = callback
      }

      observe() {
        this.callback([{ isIntersecting: true }])
      }

      disconnect() {}
    }

    vi.stubGlobal('IntersectionObserver', IntersectionObserverMock)

    render(
      <FeedList
        items={[]}
        loading={false}
        refreshing={false}
        hasNext
        error="offline"
        onLoadMore={onLoadMore}
        onRetry={vi.fn()}
      />
    )

    expect(onLoadMore).not.toHaveBeenCalled()
  })
})
