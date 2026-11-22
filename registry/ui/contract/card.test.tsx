import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { RouterLink } from '../../../testing/router'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a CardGrid drawn by %s', (_, { CardGrid, Card, CardLink, CardSkeleton, ButtonLink }) => {
  test('is a list of its cards, each headed by its title, with its line over what it holds', () => {
    render(
      <CardGrid aria-label="Subscriptions">
        <Card title="North office" description="Team plan">
          Seats
        </Card>
        <Card title="South office">Storage</Card>
      </CardGrid>,
    )
    const grid = screen.getByRole('list', { name: 'Subscriptions' })
    const cards = within(grid).getAllByRole('listitem')
    expect(cards).toHaveLength(2)
    const north = within(cards[0] as HTMLElement)
    expect(north.getByRole('heading', { level: 3, name: 'North office' })).toBeTruthy()
    expect(north.getByText('Team plan')).toBeTruthy()
    expect(north.getByText('Seats')).toBeTruthy()
    expect(within(cards[1] as HTMLElement).getByRole('heading', { level: 3, name: 'South office' })).toBeTruthy()
  })

  test('says why it cannot show what it holds, in its place, with the way to put it right', () => {
    render(
      <CardGrid>
        <Card
          title="East office"
          unavailable={{ reason: 'Not read for 3 days', action: <ButtonLink href="#/sources">Check</ButtonLink> }}
        >
          Seats
        </Card>
      </CardGrid>,
    )
    expect(screen.queryByText('Seats')).toBeNull()
    expect(screen.getByText('Not read for 3 days')).toBeTruthy()
    expect(screen.getByRole('link', { name: 'Check' }).getAttribute('href')).toBe('#/sources')
  })

  test('opens the page it stands for by the link that is its title', () => {
    render(
      <CardGrid>
        <Card title={<CardLink href="#/models/counter">Counter</CardLink>}>3 versions</Card>
      </CardGrid>,
    )
    const heading = screen.getByRole('heading', { level: 3, name: 'Counter' })
    const link = within(heading).getByRole('link', { name: 'Counter' })
    expect(link.getAttribute('href')).toBe('#/models/counter')
    expect(screen.getAllByRole('link')).toHaveLength(1)
  })

  test('takes the router’s link in place of an <a>', () => {
    render(
      <CardGrid>
        <Card title={<CardLink render={<RouterLink href="#/models/counter" />}>Counter</CardLink>} />
      </CardGrid>,
    )
    const link = screen.getByRole('link', { name: 'Counter' })
    expect(link.getAttribute('href')).toBe('#/models/counter')
    expect(link.hasAttribute('data-router')).toBe(true)
  })

  test('holds the places of cards still read, hidden from assistive technology', () => {
    render(
      <CardGrid aria-label="Subscriptions">
        <Card title="North office" />
        <CardSkeleton>
          <span>Seats held</span>
        </CardSkeleton>
      </CardGrid>,
    )
    expect(within(screen.getByRole('list', { name: 'Subscriptions' })).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(1)
    expect(screen.getByText('Seats held').closest('[aria-hidden="true"]')).toBeTruthy()
  })
})
