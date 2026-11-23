import { cleanup, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { scrollNameOf } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a Page drawn by %s', (_, { Page, PageLink, Section, Tag, Button }) => {
  /** A page of runs, paused, with its refresh, its two sub-pages and what the one in view holds. */
  const runs = (
    <Page
      title="Runs"
      status={<Tag tone="warning">Paused</Tag>}
      actions={<Button size="sm">Refresh</Button>}
      subpages={
        <>
          <PageLink href="#/runs" current>
            Schedule
          </PageLink>
          <PageLink href="#/runs/history">History</PageLink>
        </>
      }
    >
      <Section title="Next runs">Every run to come</Section>
    </Page>
  )

  test('is headed by its title, the one first-level heading', () => {
    render(runs)
    expect(screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent)).toEqual(['Runs'])
  })

  test('shows the state it is in and the controls acting on it, and what it holds', () => {
    render(runs)
    expect(screen.getByText('Paused')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Refresh' })).toBeTruthy()
    expect(screen.getByText('Every run to come')).toBeTruthy()
  })

  test('lists its sub-pages as a navigation landmark named by its title, the one in view saying so', () => {
    render(runs)
    const subpages = within(screen.getByRole('navigation', { name: 'Runs' }))
    expect(subpages.getByRole('link', { name: 'Schedule' }).getAttribute('aria-current')).toBe('page')
    expect(subpages.getByRole('link', { name: 'History' }).hasAttribute('aria-current')).toBe(false)
  })

  test('keeps what a router’s link given as `render` says of the sub-page in view', () => {
    render(
      <Page
        title="Runs"
        subpages={<PageLink render={<a href="#/runs/history" aria-current="page" />}>History</PageLink>}
      >
        Every run so far
      </Page>,
    )
    expect(screen.getByRole('link', { name: 'History' }).getAttribute('aria-current')).toBe('page')
  })

  test('scrolls what it holds under a name of its own for the router, which the next page does not share', () => {
    render(<Page title="Runs">Every run so far</Page>)
    const runs = scrollNameOf(screen.getByText('Every run so far'))
    cleanup()
    render(<Page title="Runs">Every run so far</Page>)
    expect(runs).toBeTruthy()
    expect(scrollNameOf(screen.getByText('Every run so far'))).not.toBe(runs)
  })

  test('has no navigation landmark where it has no sub-pages', () => {
    render(<Page title="Settings">What can be set</Page>)
    expect(screen.queryByRole('navigation')).toBeNull()
  })
})
