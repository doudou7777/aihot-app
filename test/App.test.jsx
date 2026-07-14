/** @vitest-environment jsdom */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'

const mocks = vi.hoisted(() => ({
  feedRefresh: vi.fn(),
  dailyRefresh: vi.fn(),
}))

vi.mock('../src/hooks/useFeed', () => ({
  useFeed: () => ({
    items: [],
    loading: false,
    refreshing: false,
    hasNext: false,
    error: null,
    loadMore: vi.fn(),
    refresh: mocks.feedRefresh,
    retry: vi.fn(),
  }),
}))

vi.mock('../src/hooks/useDaily', () => ({
  useDaily: () => ({
    date: null,
    sections: [],
    flashes: [],
    loading: false,
    error: null,
    refresh: mocks.dailyRefresh,
  }),
}))

vi.mock('../src/components/FeedList', () => ({ default: () => <div>动态列表</div> }))
vi.mock('../src/components/DailyView', () => ({ default: () => <div>日报内容</div> }))
vi.mock('../src/components/InstallPrompt', () => ({ default: () => null }))
vi.mock('../src/components/BackToTop', () => ({ default: () => null }))

beforeEach(() => {
  mocks.feedRefresh.mockReset()
  mocks.dailyRefresh.mockReset()
  mocks.feedRefresh.mockResolvedValue(undefined)
  mocks.dailyRefresh.mockResolvedValue(undefined)
})

describe('App pull to refresh', () => {
  it('refreshes the daily endpoint while the daily tab is active', async () => {
    const { container } = render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'AI日报' }))

    const app = container.firstElementChild
    fireEvent.touchStart(app, { touches: [{ clientY: 0 }] })
    fireEvent.touchMove(app, { touches: [{ clientY: 60 }] })
    fireEvent.touchEnd(app)

    await waitFor(() => expect(mocks.dailyRefresh).toHaveBeenCalledTimes(1))
    expect(mocks.feedRefresh).not.toHaveBeenCalled()
  })
})
