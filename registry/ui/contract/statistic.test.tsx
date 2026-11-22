import { render } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { heard } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a Statistic drawn by %s', (_, { Statistic }) => {
  test('says its figure as written, once, with what it counts and its name', () => {
    const { container } = render(<Statistic label="Total tokens" value="1,284,390" unit="tokens" />)
    const said = heard(container)
    expect(said.filter((each) => each === '1,284,390')).toHaveLength(1)
    expect(said).toContain('tokens')
    expect(said).toContain('Total tokens')
  })

  test('says how far it moved and the word on it', () => {
    const { container } = render(
      <Statistic label="Requests" value="18.4k" change="+12%" changeTone="success" hint="vs last week" size="lg" />,
    )
    const said = heard(container)
    expect(said).toContain('+12%')
    expect(said).toContain('vs last week')
  })

  test('while its figure is read, holds its place unread and keeps its name', () => {
    const { container } = render(<Statistic label="Credits used" value={null} unit="$" change="+3%" />)
    expect(heard(container)).toEqual(['Credits used'])
    expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy()
  })

  test('says the new figure at once as it changes', () => {
    const { container, rerender } = render(<Statistic label="Queue" value="64" />)
    rerender(<Statistic label="Queue" value="1,085" />)
    const said = heard(container)
    expect(said).toContain('1,085')
    expect(said).not.toContain('64')
  })
})
