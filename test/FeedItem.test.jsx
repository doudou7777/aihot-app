/** @vitest-environment jsdom */

import { cleanup, fireEvent, render } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import FeedItem from '../src/components/FeedItem'

afterEach(cleanup)

describe('FeedItem', () => {
  it('renders the public API avatar and media fields without proxying twice', () => {
    const item = {
      id: 'item-1',
      titleZh: '测试条目',
      source: { name: '测试源' },
      rawJson: null,
      xAvatarProxied: '/api/img-proxy?u=avatar',
      xMediaProxied: [
        { type: 'photo', src: '/api/img-proxy?u=media' },
      ],
    }
    const { container, rerender } = render(
      <FeedItem
        item={item}
      />
    )

    const imageSources = [...container.querySelectorAll('img')].map(image =>
      image.getAttribute('src')
    )
    expect(imageSources).toEqual([
      '/api/img-proxy?u=avatar',
      '/api/img-proxy?u=media',
    ])

    fireEvent.error(container.querySelectorAll('img')[1])
    expect(container.querySelectorAll('img')).toHaveLength(1)

    fireEvent.error(container.querySelector('img'))
    expect(container.querySelectorAll('img')).toHaveLength(0)

    rerender(
      <FeedItem
        item={{ ...item, xAvatarProxied: '/api/img-proxy?u=updated-avatar' }}
      />
    )
    expect(container.querySelector('img').getAttribute('src')).toBe(
      '/api/img-proxy?u=updated-avatar'
    )
  })
})
