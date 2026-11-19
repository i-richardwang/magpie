import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a TextLink drawn by %s', (_, { TextLink }) => {
  test('is a link, its words its name', () => {
    render(
      <p>
        Read <TextLink href="/runs/12">run 12</TextLink> first.
      </p>,
    )
    const link = screen.getByRole('link', { name: 'run 12' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/runs/12')
  })

  test("is the router's link where one is given, in its place and with what it was given", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <TextLink render={<a href="/runs/12" data-router="" />} onClick={onClick} tabIndex={-1}>
        run 12
      </TextLink>,
    )
    const link = screen.getByRole('link', { name: 'run 12' })
    expect(link.getAttribute('href')).toBe('/runs/12')
    expect(link.hasAttribute('data-router')).toBe(true)
    expect(link.tabIndex).toBe(-1)
    await user.click(link)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
