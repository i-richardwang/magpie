import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a PaneList drawn by %s', (_, { PaneList, PaneItem, PaneLink, ButtonLink }) => {
  test('is a list of its entries, each headed by its title, with its line and what it holds', () => {
    render(
      <PaneList aria-label="Accounts">
        <PaneItem title="North office" description="Team plan">
          62 of 100 seats
        </PaneItem>
        <PaneItem title="South office" />
      </PaneList>,
    )
    const entries = within(screen.getByRole('list', { name: 'Accounts' })).getAllByRole('listitem')
    expect(entries).toHaveLength(2)
    const north = within(entries[0] as HTMLElement)
    expect(north.getByRole('heading', { level: 3, name: 'North office' })).toBeTruthy()
    expect(north.getByText('Team plan')).toBeTruthy()
    expect(north.getByText('62 of 100 seats')).toBeTruthy()
  })

  test('draws what stands for an entry before its title, hidden from assistive technology', () => {
    render(
      <PaneList aria-label="Readers">
        <PaneItem avatar={<svg data-testid="mark" />} title="Ada Lin" description="Editor" />
      </PaneList>,
    )
    const entry = screen.getByRole('listitem')
    const mark = screen.getByTestId('mark')
    expect(mark.closest('[aria-hidden="true"]')).not.toBeNull()
    const title = within(entry).getByRole('heading', { level: 3, name: 'Ada Lin' })
    expect(mark.compareDocumentPosition(title) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(within(entry).getByRole('heading').textContent).toBe('Ada Lin')
  })

  test('says why it cannot show what it holds, in its place, with the way to put it right', () => {
    render(
      <PaneList>
        <PaneItem
          title="East office"
          unavailable={{ reason: 'Not read for 3 days', action: <ButtonLink href="#/devices">Check</ButtonLink> }}
        >
          62 of 100 seats
        </PaneItem>
      </PaneList>,
    )
    expect(screen.queryByText('62 of 100 seats')).toBeNull()
    expect(screen.getByText('Not read for 3 days')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Check' }).getAttribute('href')).toBe('#/devices')
  })

  test('opens what it stands for by the link that is its title, the one open marked as such', () => {
    render(
      <PaneList>
        <PaneItem title={<PaneLink href="#/terms/design">Design</PaneLink>} />
        <PaneItem
          title={
            <PaneLink href="#/terms/research" current>
              Research
            </PaneLink>
          }
        />
      </PaneList>,
    )
    const design = within(screen.getByRole('heading', { level: 3, name: 'Design' })).getByRole('link')
    expect(design.getAttribute('href')).toBe('#/terms/design')
    expect(design.hasAttribute('aria-current')).toBe(false)
    expect(screen.getByRole('link', { name: 'Research' }).getAttribute('aria-current')).toBe('page')
  })

  test('keeps what the router’s link says of itself', () => {
    render(
      <PaneList>
        <PaneItem title={<PaneLink render={<a href="#/terms/design" aria-current="page" />}>Design</PaneLink>} />
      </PaneList>,
    )
    expect(screen.getByRole('link', { name: 'Design' }).getAttribute('aria-current')).toBe('page')
  })
})
