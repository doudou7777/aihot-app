/** @vitest-environment jsdom */

import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fetchFeed } from '../src/api'
import { useFeed } from '../src/hooks/useFeed'

vi.mock('../src/api', () => ({
  fetchFeed: vi.fn(),
}))

function deferred() {
  let resolve
  let reject
  const promise = new Promise((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

beforeEach(() => {
  fetchFeed.mockReset()
})

afterEach(() => {
  cleanup()
})

describe('useFeed', () => {
  it('ignores an old response and starts the new filter request immediately', async () => {
    const oldRequest = deferred()
    const currentRequest = deferred()
    fetchFeed
      .mockReturnValueOnce(oldRequest.promise)
      .mockReturnValueOnce(currentRequest.promise)

    const { result, rerender } = renderHook(
      ({ channel }) => useFeed({ channel, category: '' }),
      { initialProps: { channel: '' } }
    )

    expect(fetchFeed).toHaveBeenCalledTimes(1)
    rerender({ channel: 'x' })
    expect(fetchFeed).toHaveBeenCalledTimes(2)

    await act(async () => {
      oldRequest.resolve({
        items: [{ id: 'old' }],
        hasNext: false,
        nextCursor: null,
      })
      await oldRequest.promise
    })
    expect(result.current.items).toEqual([])

    await act(async () => {
      currentRequest.resolve({
        items: [{ id: 'current' }],
        hasNext: false,
        nextCursor: null,
      })
      await currentRequest.promise
    })
    expect(result.current.items).toEqual([{ id: 'current' }])
  })

  it('uses nextCursor for the next page and preserves it when retrying', async () => {
    const cursor = { at: 123, id: 'page-1' }
    fetchFeed
      .mockResolvedValueOnce({
        items: [{ id: 'first' }],
        hasNext: true,
        nextCursor: cursor,
      })
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({
        items: [{ id: 'second' }],
        hasNext: false,
        nextCursor: null,
      })

    const { result } = renderHook(() => useFeed({ channel: '', category: '' }))
    await waitFor(() => expect(result.current.items).toEqual([{ id: 'first' }]))

    await act(async () => {
      await result.current.loadMore()
    })
    expect(result.current.error).toBe('offline')
    expect(fetchFeed.mock.calls[1][0].cursor).toEqual(cursor)

    await act(async () => {
      await result.current.retry()
    })
    expect(fetchFeed.mock.calls[2][0].cursor).toEqual(cursor)
    expect(result.current.items).toEqual([{ id: 'first' }, { id: 'second' }])
  })
})
