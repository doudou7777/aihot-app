import { act, renderHook, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

const fetchItems = vi.fn()

vi.mock('../src/api', () => ({
  fetchItems: (...args) => fetchItems(...args),
}))

const { useItems } = await import('../src/hooks/useItems')

function page(items, { hasMore = false, nextCursor = null } = {}) {
  return { schemaVersion: 1, items, page: { count: items.length, hasMore, nextCursor } }
}

beforeEach(() => {
  fetchItems.mockReset()
})

describe('useItems', () => {
  it('首屏加载并暴露分页状态', async () => {
    fetchItems.mockResolvedValueOnce(page([{ id: 'a' }, { id: 'b' }], { hasMore: true, nextCursor: 'c1' }))

    const { result } = renderHook(() => useItems({ mode: 'selected' }))

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.items.map((item) => item.id)).toEqual(['a', 'b'])
    expect(result.current.page).toEqual({ hasMore: true, nextCursor: 'c1' })
    expect(fetchItems).toHaveBeenCalledWith(
      expect.objectContaining({ mode: 'selected', category: '', window: '7d', q: '', cursor: null }),
    )
  })

  it('loadMore 带上游标并去重', async () => {
    fetchItems
      .mockResolvedValueOnce(page([{ id: 'a' }], { hasMore: true, nextCursor: 'c1' }))
      .mockResolvedValueOnce(page([{ id: 'a' }, { id: 'b' }], { hasMore: false, nextCursor: null }))

    const { result } = renderHook(() => useItems({ mode: 'all' }))
    await waitFor(() => expect(result.current.items).toHaveLength(1))

    act(() => result.current.loadMore())

    await waitFor(() => expect(result.current.items).toHaveLength(2))
    expect(result.current.items.map((item) => item.id)).toEqual(['a', 'b'])
    expect(fetchItems).toHaveBeenLastCalledWith(expect.objectContaining({ cursor: 'c1', mode: 'all' }))
    expect(result.current.page.hasMore).toBe(false)
  })

  it('游标失效时自动从第一页重载', async () => {
    fetchItems
      .mockResolvedValueOnce(page([{ id: 'a' }], { hasMore: true, nextCursor: 'expired' }))
      .mockRejectedValueOnce(Object.assign(new Error('invalid cursor'), { code: 'invalid_cursor', status: 400 }))
      .mockResolvedValueOnce(page([{ id: 'a' }, { id: 'c' }], { hasMore: false, nextCursor: null }))

    const { result } = renderHook(() => useItems({ mode: 'selected' }))
    await waitFor(() => expect(result.current.items).toHaveLength(1))

    act(() => result.current.loadMore())

    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(['a', 'c']))
    expect(result.current.error).toBeNull()
    expect(fetchItems).toHaveBeenCalledTimes(3)
    expect(fetchItems).toHaveBeenLastCalledWith(expect.objectContaining({ cursor: null }))
  })

  it('丢弃过期请求的响应', async () => {
    let resolveFirst
    let resolveSecond

    fetchItems
      .mockImplementationOnce(() => new Promise((resolve) => { resolveFirst = resolve }))
      .mockImplementationOnce(() => new Promise((resolve) => { resolveSecond = resolve }))

    const { result, rerender } = renderHook((props) => useItems(props), { initialProps: { mode: 'selected' } })

    rerender({ mode: 'all' })

    await act(async () => {
      resolveSecond(page([{ id: 'new' }]))
    })
    await waitFor(() => expect(result.current.items.map((item) => item.id)).toEqual(['new']))

    await act(async () => {
      resolveFirst(page([{ id: 'old' }]))
    })

    expect(result.current.items.map((item) => item.id)).toEqual(['new'])
  })
})
