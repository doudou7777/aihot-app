import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { API_ORIGIN, API_ROOT, buildUrl, fetchItems, resolveApiUrl, toSiteUrl } from '../src/api'

function jsonResponse(payload, { status = 200 } = {}) {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: async () => payload,
  }
}

describe('buildUrl', () => {
  it('拼到 API 根路径并跳过空参数', () => {
    const url = buildUrl('/items', {
      mode: 'selected',
      category: '',
      cursor: undefined,
      limit: 20,
    })
    expect(url).toBe(`${API_ROOT}/items?mode=selected&limit=20`)
  })

  it('保留传入的绝对地址', () => {
    expect(buildUrl(`${API_ORIGIN}/api/v1/hot-topics`, {})).toBe(`${API_ORIGIN}/api/v1/hot-topics`)
  })
})

describe('fetchItems', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn(async () => jsonResponse({ items: [], page: { hasMore: false, nextCursor: null } })))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('把游标与筛选条件作为查询参数发出', async () => {
    await fetchItems({ mode: 'all', category: 'ai-models', window: '24h', q: '模型', cursor: 'tl2.abc' })

    const [url] = fetch.mock.calls[0]
    expect(url).toBe(
      `${API_ROOT}/items?mode=all&category=ai-models&window=24h&q=%E6%A8%A1%E5%9E%8B&cursor=tl2.abc`,
    )
  })

  it('把 problem+json 转成带 code 的 ApiError', async () => {
    fetch.mockResolvedValueOnce(
      jsonResponse(
        { type: 'about:blank', title: 'Bad Request', status: 400, detail: 'invalid cursor', code: 'invalid_cursor', requestId: 'req-1' },
        { status: 400 },
      ),
    )

    await expect(fetchItems({ cursor: 'stale' })).rejects.toMatchObject({
      name: 'ApiError',
      status: 400,
      code: 'invalid_cursor',
      message: 'invalid cursor',
      requestId: 'req-1',
    })
  })
})

describe('链接处理', () => {
  it('相对路径补全为站点绝对地址', () => {
    expect(resolveApiUrl('/feed.xml')).toBe(`${API_ORIGIN}/feed.xml`)
    expect(resolveApiUrl('https://aihot.news/all')).toBe('https://aihot.news/all')
  })

  it('把旧域迁移到 aihot.news', () => {
    expect(toSiteUrl('https://aihot.virxact.com/story/f8045374')).toBe(`${API_ORIGIN}/story/f8045374`)
  })
})
