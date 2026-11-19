import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a RowList drawn by %s', (_, style) => {
  const { RowList, Row, RowButton, RowLink, RowListSkeleton, Select, Button, Table, TableRow, TableCell, TableHead } =
    style

  test('is a list of its rows, in order where the order means something', () => {
    const { rerender } = render(
      <RowList>
        <Row>Weekly numbers</Row>
        <Row>Monthly review</Row>
      </RowList>,
    )
    const list = screen.getByRole('list')
    expect(list.tagName).toBe('UL')
    expect(
      within(list)
        .getAllByRole('listitem')
        .map((row) => row.textContent),
    ).toEqual(['Weekly numbers', 'Monthly review'])
    rerender(
      <RowList ordered>
        <Row>Weekly numbers</Row>
      </RowList>,
    )
    expect(screen.getByRole('list').tagName).toBe('OL')
  })

  test('says what it does not have where the rows would start, and draws nothing with nothing to say', () => {
    const { container, rerender } = render(<RowList empty="Nothing has changed yet">{[]}</RowList>)
    expect(screen.queryByRole('list')).toBeNull()
    expect(screen.getByText('Nothing has changed yet')).toBeTruthy()
    rerender(<RowList>{[]}</RowList>)
    expect(container.textContent).toBe('')
  })

  test('sets a fact’s name and what it is in one row', () => {
    render(
      <RowList>
        <Row label="Observer">Lin</Row>
      </RowList>,
    )
    const row = screen.getByRole('listitem')
    expect(within(row).getByText('Observer')).toBeTruthy()
    expect(within(row).getByText('Lin')).toBeTruthy()
  })

  test('holds a control beside what it acts on', () => {
    render(
      <RowList>
        <Row
          width="select"
          control={
            <Select
              aria-label="Weekly numbers cadence"
              value="weekly"
              onValueChange={() => {}}
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
              ]}
            />
          }
        >
          Weekly numbers
        </Row>
      </RowList>,
    )
    const row = screen.getByRole('listitem')
    expect(within(row).getByText('Weekly numbers')).toBeTruthy()
    expect(within(row).getByRole('combobox', { name: 'Weekly numbers cadence' })).toBeTruthy()
  })

  test('holds a small control at its own size after what it acts on', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <RowList>
        <Row
          inline
          control={
            <Button size="sm" variant="danger" onClick={onClick}>
              Delete
            </Button>
          }
        >
          Delete the project
        </Row>
      </RowList>,
    )
    const row = screen.getByRole('listitem')
    const button = within(row).getByRole('button', { name: 'Delete' })
    expect(row.textContent).toBe('Delete the project' + 'Delete')
    await user.click(button)
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('opens what a row stands for from the button over it, named by what the row says', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <RowList>
        <Row>
          <RowButton onClick={onClick}>Weekly numbers</RowButton>
        </Row>
      </RowList>,
    )
    await user.click(screen.getByRole('button', { name: 'Weekly numbers' }))
    expect(onClick).toHaveBeenCalledOnce()
  })

  test('takes the viewer to the page a row stands for by a link, in a list or a table', () => {
    render(
      <>
        <RowList>
          <Row>
            <RowLink href="/reports/weekly">Weekly numbers</RowLink>
          </Row>
        </RowList>
        <Table aria-label="Reports" head={<TableHead>Report</TableHead>} empty="No reports">
          <TableRow>
            <TableCell>
              <RowLink href="/reports/monthly">Monthly review</RowLink>
            </TableCell>
          </TableRow>
        </Table>
      </>,
    )
    expect(screen.getByRole('link', { name: 'Weekly numbers' }).getAttribute('href')).toBe('/reports/weekly')
    expect(screen.getByRole('link', { name: 'Monthly review' }).getAttribute('href')).toBe('/reports/monthly')
  })

  test('is the router’s link where given one, keeping what it says of itself', () => {
    render(
      <RowList>
        <Row>
          <RowLink render={<a href="/reports/weekly" aria-current="page" />}>Weekly numbers</RowLink>
        </Row>
      </RowList>,
    )
    const link = screen.getByRole('link', { name: 'Weekly numbers' })
    expect(link.getAttribute('href')).toBe('/reports/weekly')
    expect(link.getAttribute('aria-current')).toBe('page')
  })

  test('holds the place of rows to come, hidden from assistive technology', () => {
    const { container } = render(
      <RowListSkeleton rows={3} label="Observer">
        <span>held</span>
      </RowListSkeleton>,
    )
    expect(screen.queryByRole('list')).toBeNull()
    expect(container.querySelectorAll('li')).toHaveLength(3)
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
  })
})
