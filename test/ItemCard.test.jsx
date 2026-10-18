import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import ItemCard from '../src/components/ItemCard'

const item = {
  id: 'i8vi0763u7lz34lkoagoh0agt',
  title: '卡兹克实测华硕 ProArt 创16 RTX Spark 电脑',
  originalTitle: null,
  summary: '作者分享深度使用一周后的体验，128G 版本几分钟内被抢空。',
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
  reason: '作者亲测本地模型部署路径，读者可以照着复现。',
}

describe('ItemCard', () => {
  it('展示标题、来源、分类与评分', () => {
    render(<ItemCard item={item} unread />)

    expect(screen.getByText(item.title)).toBeTruthy()
    expect(screen.getByText('X：卡兹克 (@Khazix0918)')).toBeTruthy()
    expect(screen.getByText('教程')).toBeTruthy()
    expect(screen.getByText('68')).toBeTruthy()
    expect(screen.getByText('精选')).toBeTruthy()
    expect(screen.getByLabelText('未读')).toBeTruthy()
  })

  it('点开后才展示推荐理由，并回传已读', () => {
    const onRead = vi.fn()
    render(<ItemCard item={item} onRead={onRead} />)

    expect(screen.queryByText(/推荐理由/)).toBeNull()

    fireEvent.click(screen.getByText(item.title))

    expect(screen.getByText(/推荐理由/)).toBeTruthy()
    expect(screen.getByText(item.reason)).toBeTruthy()
    expect(onRead).toHaveBeenCalledWith(item.id)
  })

  it('原文链接指向原始出处', () => {
    render(<ItemCard item={item} />)

    const original = screen.getByText('原文 ↗').closest('a')
    expect(original.getAttribute('href')).toBe(item.links.original)
    expect(original.getAttribute('target')).toBe('_blank')
  })

  it('旧域链接会被改写为 aihot.news', () => {
    render(<ItemCard item={{ ...item, links: { ...item.links, aihot: 'https://aihot.virxact.com/items/i1' } }} />)

    const detail = screen.getByText('详情').closest('a')
    expect(detail.getAttribute('href')).toBe('https://aihot.news/items/i1')
  })
})
