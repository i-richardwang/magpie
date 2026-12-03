import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { RouterLink } from '../../../testing/router'
import { EACH_STYLE } from '../../../testing/styles'

const href = (page: number) => `/birds?q=egret&page=${page}`
const steps = () => within(screen.getByRole('navigation', { name: 'Pagination' }))

describe.each(EACH_STYLE)('a PaginationLinks drawn by %s', (_, { PaginationLinks }) => {
  test('says which rows are shown, and links to the pages either side by their addresses', () => {
    render(<PaginationLinks page={3} pageSize={10} total={95} href={href} />)
    expect(screen.getByText('21-30 of 95')).toBeTruthy()
    const previous = steps().getByRole('link', { name: 'Previous page' })
    expect(previous.tagName).toBe('A')
    expect(previous.getAttribute('href')).toBe('/birds?q=egret&page=2')
    expect(steps().getByRole('link', { name: 'Next page' }).getAttribute('href')).toBe('/birds?q=egret&page=4')
  })

  test('leads nowhere past its ends, and says so', () => {
    render(<PaginationLinks page={1} pageSize={10} total={95} href={href} />)
    const previous = steps().getByRole('link', { name: 'Previous page' })
    expect(previous.getAttribute('aria-disabled')).toBe('true')
    expect(previous.hasAttribute('href')).toBe(false)
    expect(steps().getByRole('link', { name: 'Next page' }).getAttribute('aria-disabled')).toBeNull()
    cleanup()

    render(<PaginationLinks page={10} pageSize={10} total={95} href={href} />)
    expect(screen.getByText('91-95 of 95')).toBeTruthy()
    expect(steps().getByRole('link', { name: 'Next page' }).getAttribute('aria-disabled')).toBe('true')
  })

  test('shows a page asked for past the last as the last, leading back from it', () => {
    render(<PaginationLinks page={12} pageSize={10} total={95} href={href} />)
    expect(screen.getByText('91-95 of 95')).toBeTruthy()
    expect(steps().getByRole('link', { name: 'Previous page' }).getAttribute('href')).toBe('/birds?q=egret&page=9')
    expect(steps().getByRole('link', { name: 'Next page' }).getAttribute('aria-disabled')).toBe('true')
  })

  test("is the router's link where one is given, each with its page", async () => {
    const user = userEvent.setup()
    const followed = vi.fn()
    render(
      <PaginationLinks
        page={3}
        pageSize={10}
        total={95}
        render={(page) => <RouterLink href={href(page)} onFollow={() => followed(page)} />}
      />,
    )
    const next = steps().getByRole('link', { name: 'Next page' })
    expect(next.hasAttribute('data-router')).toBe(true)
    expect(next.getAttribute('href')).toBe('/birds?q=egret&page=4')
    await user.click(next)
    expect(followed).toHaveBeenCalledWith(4)
  })

  test('names its landmark as it is told, where a screen has more than one', () => {
    render(<PaginationLinks aria-label="Sightings pages" page={2} pageSize={10} total={95} href={href} />)
    expect(screen.getByRole('navigation', { name: 'Sightings pages' })).toBeTruthy()
  })

  test('shows only the count on a single page', () => {
    render(<PaginationLinks page={1} pageSize={10} total={7} href={href} />)
    expect(screen.getByText('1-7 of 7')).toBeTruthy()
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})
