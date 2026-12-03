import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { frame } from './frame'

/** The frame `element` stands in, by how what it holds stands in it, or null on open ground. */
const frameOf = (element: Element) => element.closest('[data-frame]')?.getAttribute('data-frame') ?? null

describe.each(EACH_STYLE)('frames drawn by %s', (_, ui) => {
  const { Section, CardGrid, Card, Table, TableHead, TableRow, TableCell, Popover, Dialog, DialogBody } = ui

  test('a Section frames what its card holds, and its title stands outside the frame', () => {
    render(
      <>
        <Section title="Members">Every member</Section>
        <Section title="Usage" content="figure">
          A chart
        </Section>
        <Section title="Invoices" content="table">
          A table
        </Section>
      </>,
    )
    expect(frameOf(screen.getByText('Every member'))).toBe('rows')
    expect(frameOf(screen.getByText('A chart'))).toBe('inset')
    expect(frameOf(screen.getByText('A table'))).toBe('rows')
    expect(frameOf(screen.getByRole('heading', { name: 'Members' }))).toBeNull()
  })

  test('a Section in a Section stands in the outer one’s frame, and frames what it holds itself', () => {
    render(
      <Section title="Account" content="figure">
        <Section title="Sessions">Every session</Section>
      </Section>,
    )
    expect(frameOf(screen.getByRole('region', { name: 'Sessions' }))).toBe('inset')
    expect(frameOf(screen.getByText('Every session'))).toBe('rows')
  })

  test('a Card frames what it holds at its foot', () => {
    render(
      <CardGrid>
        <Card title="North office">Seats</Card>
      </CardGrid>,
    )
    expect(frameOf(screen.getByText('Seats'))).toBe('inset')
    expect(frameOf(screen.getByRole('heading', { name: 'North office' }))).toBeNull()
  })

  test('a Table’s rows frame what its cells hold', () => {
    render(
      <Table aria-label="Plants" head={<TableHead>Plant</TableHead>} empty="No plants yet">
        <TableRow>
          <TableCell>Fern</TableCell>
        </TableRow>
      </Table>,
    )
    expect(frameOf(screen.getByText('Fern'))).toBe('rows')
  })

  test('a popup opened from inside a frame stands on ground of its own', async () => {
    const user = userEvent.setup()
    render(
      <Section title="Reports">
        <Popover aria-label="Span of days" trigger={<button type="button">Days</button>}>
          Last 30 days
        </Popover>
      </Section>,
    )
    await user.click(screen.getByRole('button', { name: 'Days' }))
    expect(frameOf(screen.getByRole('dialog', { name: 'Span of days' }))).toBeNull()
  })

  test('a dialog’s body is open ground, whatever opened it', () => {
    render(
      <Section title="Members">
        <Dialog open onOpenChange={() => {}} title="Rename project">
          <DialogBody>The name</DialogBody>
        </Dialog>
      </Section>,
    )
    expect(frameOf(screen.getByText('The name'))).toBeNull()
  })

  test('an app’s own surface frames what it holds by the same mark', () => {
    render(
      <div {...frame('inset')}>
        <Section title="Sessions">Every session</Section>
      </div>,
    )
    expect(frameOf(screen.getByRole('region', { name: 'Sessions' }))).toBe('inset')
  })
})
