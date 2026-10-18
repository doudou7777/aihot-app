import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const ITEM = {
  id: 'i8vi0763u7lz34lkoagoh0agt',
  title: '卡兹克实测华硕 ProArt 创16 RTX Spark 电脑',
  originalTitle: '这台卖37999的RTX Spark电脑，让我实现了Token自由。',
  summary: '作者分享深度使用一周后的体验。',
  source: { name: 'X：卡兹克 (@Khazix0918)' },
  links: {
    aihot: 'https://aihot.news/items/i8vi0763u7lz34lkoagoh0agt',
    original: 'https://x.com/Khazix0918/status/2111639562720329976',
  },
  publishedAt: '2026-10-18T02:04:38.000Z',
  discoveredAt: '2026-10-18T02:11:19.522Z',
  category: 'tip',
  score: 68,
  selected: true,
  reason: '作者亲测本地模型部署路径。',
}

const HOT_TOPIC = {
  rank: 1,
  id: 'w34qm27sedtziwxig5ub9wwhr',
  title: 'DeepSeek 发布 V4.1-Flash-1017 并开放搜索 API',
  source: { name: 'DeepSeek：API 更新日志' },
  links: {
    aihot: 'https://aihot.news/items/w34qm27sedtziwxig5ub9wwhr',
    original: 'https://api-docs.deepseek.com/news',
    story: 'https://aihot.virxact.com/story/f8045374-7106-49b1-8fd8-ce824a952e45',
  },
  sourceCount: 15,
  signalCount: 36,
  participantCount: 51,
  sourceNames: ['DeepSeek：API 更新日志', '量子位'],
  latestAt: '2026-10-18T02:53:41.000Z',
}

function respond(payload, status = 200) {
  return { ok: status < 400, status, json: async () => payload }
}

function stubFetch() {
  const fetchMock = vi.fn(async (input) => {
    const url = String(input)
    if (url.includes('/api/v1/items')) {
      return respond({
        schemaVersion: 1,
        query: { mode: 'selected', window: '7d', ordering: 'timelineDesc' },
        items: [ITEM],
        page: { count: 1, hasMore: false, nextCursor: null },
      })
    }
    if (url.includes('/api/v1/hot-topics')) {
      return respond({ schemaVersion: 1, count: 1, items: [HOT_TOPIC] })
    }
    if (url.includes('/api/v1/dailies/latest')) {
      return respond({
        schemaVersion: 1,
        report: {
          date: '2026-10-18',
          lead: { title: '今日头条', leadParagraph: '头条概要。' },
          sections: [],
          flashes: [],
        },
      })
    }
    if (url.includes('/api/v1/dailies')) {
      return respond({ schemaVersion: 1, count: 0, items: [] })
    }
    return respond({ schemaVersion: 1, count: 0, items: [] })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

function goTo(hash) {
  act(() => {
    window.location.hash = hash
    window.dispatchEvent(new HashChangeEvent('hashchange'))
  })
}

beforeEach(() => {
  localStorage.clear()
  window.history.replaceState(null, '', '/')
  window.scrollTo = vi.fn()
  stubFetch()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('App', () => {
  it('首页加载精选列表', async () => {
    render(<App />)

    expect(await screen.findByText(ITEM.title)).toBeTruthy()
    expect(screen.getAllByText('精选').length).toBeGreaterThan(0)
    expect(screen.getByRole('navigation', { name: '底部导航' })).toBeTruthy()
  })

  it('切到热点页展示榜单与来源数', async () => {
    render(<App />)
    await screen.findByText(ITEM.title)

    goTo('#/hot')

    expect(await screen.findByText('过去 48 小时 AI 圈讨论最多的 10 件事')).toBeTruthy()
    expect(screen.getByText(HOT_TOPIC.title)).toBeTruthy()
    expect(screen.getByText(/15 个来源/)).toBeTruthy()

    const link = screen.getByText(HOT_TOPIC.title).closest('a')
    expect(link.getAttribute('href')).toBe('#/story/f8045374-7106-49b1-8fd8-ce824a952e45')
  })

  it('我的页可以切换外观', async () => {
    render(<App />)
    await screen.findByText(ITEM.title)

    goTo('#/me')

    expect(await screen.findByText('跟随系统')).toBeTruthy()

    fireEvent.click(screen.getByText('深色'))

    await waitFor(() => expect(document.documentElement.dataset.theme).toBe('dark'))
    expect(JSON.parse(localStorage.getItem('aihot:theme'))).toBe('dark')
  })
})
