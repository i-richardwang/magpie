import { cleanup, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const PLANTS = [
  { name: 'Fern', count: 12 },
  { name: 'Ivy', count: 7 },
]

describe.each(EACH_STYLE)(
  'a Table drawn by %s',
  (_, { Table, TableHead, TableRow, TableCell, TableSkeleton, Skeleton }) => {
    const head = (
      <>
        <TableHead>Plant</TableHead>
        <TableHead numeric>Count</TableHead>
      </>
    )

    /** A table of the plants given, under a name of its own. */
    const renderTable = (plants: typeof PLANTS, foot?: React.ReactNode) =>
      render(
        <Table aria-label="Plants" head={head} empty="No plants yet" foot={foot}>
          {plants.map((plant) => (
            <TableRow key={plant.name}>
              <TableCell>{plant.name}</TableCell>
              <TableCell numeric>{plant.count}</TableCell>
            </TableRow>
          ))}
        </Table>,
      )

    test('is a table to a screen reader, with its name, its column headers and a row for each', () => {
      renderTable(PLANTS)
      const table = screen.getByRole('table', { name: 'Plants' })
      expect(
        within(table)
          .getAllByRole('columnheader')
          .map((header) => header.textContent),
      ).toEqual(['Plant', 'Count'])
      const [names, ...rows] = within(table).getAllByRole('row')
      expect(within(names!).getAllByRole('columnheader')).toHaveLength(2)
      expect(
        rows.map((row) =>
          within(row)
            .getAllByRole('cell')
            .map((cell) => cell.textContent),
        ),
      ).toEqual([
        ['Fern', '12'],
        ['Ivy', '7'],
      ])
    })

    test('can be named by the heading over it', () => {
      render(
        <section>
          <h2 id="plants-heading">Plants on hand</h2>
          <Table aria-labelledby="plants-heading" head={head} empty="No plants yet">
            <TableRow>
              <TableCell>Fern</TableCell>
              <TableCell numeric>12</TableCell>
            </TableRow>
          </Table>
        </section>,
      )
      expect(screen.getByRole('table', { name: 'Plants on hand' })).toBeTruthy()
    })

    test('says what it would hold while it has no rows, and shows no table and no foot', () => {
      renderTable([], <span>2 plants in all</span>)
      expect(screen.getByText('No plants yet')).toBeTruthy()
      expect(screen.queryByRole('table')).toBeNull()
      expect(screen.queryByText('2 plants in all')).toBeNull()
    })

    test('shows what stands under its rows', () => {
      renderTable(PLANTS, <span>2 plants in all</span>)
      expect(screen.getByText('2 plants in all')).toBeTruthy()
    })

    test('lets a cell span the columns of its row', () => {
      render(
        <Table aria-label="Plants" head={head} empty="No plants yet">
          <TableRow>
            <TableCell colSpan={2}>None in stock</TableCell>
          </TableRow>
        </Table>,
      )
      expect(screen.getByRole('cell', { name: 'None in stock' }).getAttribute('colspan')).toBe('2')
    })

    test('while its rows load, holds the rows that are coming, hidden from assistive technology', () => {
      const { container } = render(
        <section aria-label="Plants" aria-busy="true">
          <TableSkeleton head={head} rows={3}>
            <TableCell>
              <Skeleton className="h-4 w-24" />
            </TableCell>
            <TableCell numeric>
              <Skeleton className="h-4 w-8" />
            </TableCell>
          </TableSkeleton>
        </section>,
      )
      const region = screen.getByRole('region', { name: 'Plants' })
      expect(within(region).queryByRole('table')).toBeNull()
      expect(within(region).queryAllByRole('columnheader')).toHaveLength(0)
      expect(container.querySelectorAll('tbody tr')).toHaveLength(3)
      expect(container.querySelector('table')?.closest('[aria-hidden="true"]')).toBeTruthy()
    })

    test('while its rows load, holds no more of them than fill a screen', () => {
      const { container } = render(
        <TableSkeleton head={head} rows={500}>
          <TableCell>…</TableCell>
          <TableCell numeric>…</TableCell>
        </TableSkeleton>,
      )
      const held = container.querySelectorAll('tbody tr').length
      expect(held).toBeGreaterThan(0)
      expect(held).toBeLessThan(500)
    })
  },
)
