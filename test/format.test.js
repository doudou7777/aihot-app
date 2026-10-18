import { describe, expect, it } from 'vitest'
import {
  categoryLabel,
  formatCount,
  formatWeekLabel,
  groupByDay,
  relativeTime,
  scoreTone,
  shanghaiDayKey,
} from '../src/lib/format'

describe('上海时区日期', () => {
  it('按 Asia/Shanghai 归入日历日', () => {
    expect(shanghaiDayKey('2026-10-18T02:04:38.000Z')).toBe('2026-10-18')
    // 17:30 UTC = 次日 01:30（上海）
    expect(shanghaiDayKey('2026-10-18T17:30:00.000Z')).toBe('2026-10-19')
  })
})

describe('groupByDay', () => {
  it('按日分组并保持原有顺序', () => {
    const groups = groupByDay([
      { id: 'a', publishedAt: '2026-10-18T02:00:00.000Z' },
      { id: 'b', publishedAt: '2026-10-18T03:00:00.000Z' },
      { id: 'c', publishedAt: '2026-10-17T02:00:00.000Z' },
    ])

    expect(groups.map((group) => group.key)).toEqual(['2026-10-18', '2026-10-17'])
    expect(groups[0].items.map((item) => item.id)).toEqual(['a', 'b'])
    expect(groups[0].monthDay).toBe('10月18日')
  })

  it('缺少时间时归到未知日期', () => {
    const [group] = groupByDay([{ id: 'x' }])
    expect(group.key).toBe('unknown')
    expect(group.label).toBe('未知日期')
  })
})

describe('展示格式', () => {
  it('分类、评分与计数', () => {
    expect(categoryLabel('ai-models')).toBe('模型')
    expect(categoryLabel(null)).toBe('动态')
    expect(scoreTone(80)).toBe('high')
    expect(scoreTone(64)).toBe('mid')
    expect(scoreTone(40)).toBe('low')
    expect(formatCount(12345)).toBe('1.2 万')
    expect(formatCount(320)).toBe('320')
  })

  it('周标签', () => {
    expect(formatWeekLabel('2026-W39')).toBe('2026 第 39 周')
  })

  it('相对时间', () => {
    expect(relativeTime(new Date().toISOString())).toBe('刚刚')
  })
})
