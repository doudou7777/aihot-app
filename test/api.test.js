import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchFeed, resolveApiUrl } from '../src/api'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('feed API contract', () => {
  it('expands the object cursor into cursorAt and cursorId', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ items: [], hasNext: false, nextCursor: null }),
    })
    vi.stubGlobal('fetch', fetchMock)

    await fetchFeed({
      channel: 'x',
      category: 'paper',
      cursor: { at: 1783972914431, id: 'cursor-id' },
    })

    const requestUrl = new URL(fetchMock.mock.calls[0][0], 'https://example.test')
    expect(requestUrl.searchParams.get('cursorAt')).toBe('1783972914431')
    expect(requestUrl.searchParams.get('cursorId')).toBe('cursor-id')
    expect(requestUrl.searchParams.has('cursor')).toBe(false)
  })

  it('adds the API host only for relative native URLs', () => {
    expect(resolveApiUrl('/api/img-proxy?u=test')).toBe('/api/img-proxy?u=test')

    vi.stubGlobal('window', {
      Capacitor: { isNativePlatform: () => true },
    })

    expect(resolveApiUrl('/api/img-proxy?u=test')).toBe(
      'https://aihot.virxact.com/api/img-proxy?u=test'
    )
    expect(resolveApiUrl('https://cdn.example.test/image.png')).toBe(
      'https://cdn.example.test/image.png'
    )
  })
})
