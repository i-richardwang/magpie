import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { usePagedRows } from '../contract/pagination'
import { Pagination } from './pagination'
import { Table, TableCell, TableHead, TableRow, TableSkeleton } from './table'

afterEach(cleanup)

/** A table of `count` rows, named Row 1 onwards, paged by its owner at its foot. */
function Rows({ count }: { count: number }) {
  const paged = usePagedRows(
    Array.from({ length: count }, (_, i) => `Row ${i + 1}`),
    10,
  )
  return (
    <Table head={<TableHead>Name</TableHead>} empty="No rows" foot={<Pagination {...paged.pagination} />}>
      {paged.rows.map((row) => (
        <TableRow key={row}>
          <TableCell>{row}</TableCell>
        </TableRow>
      ))}
    </Table>
  )
}

/** The rows in view, by what they say. */
const shown = () =>
  within(screen.getByRole('table'))
    .getAllByRole('cell')
    .map((cell) => cell.textContent)

test('the steps reach the first and last pages', async () => {
  const user = userEvent.setup()
  render(<Rows count={23} />)
  expect(screen.getByText('1-10 of 23')).toBeTruthy()

  await user.click(screen.getByRole('button', { name: 'Next page' }))
  expect(shown()[0]).toBe('Row 11')

  await user.click(screen.getByRole('button', { name: 'Last page' }))
  expect(shown()).toEqual(['Row 21', 'Row 22', 'Row 23'])
  expect(screen.getByText('21-23 of 23')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Next page' }).getAttribute('aria-disabled')).toBe('true')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Last page' }))

  await user.click(screen.getByRole('button', { name: 'First page' }))
  expect(shown()[0]).toBe('Row 1')
})

test('a page’s number can be typed: digits only, kept within the pages', async () => {
  const user = userEvent.setup()
  render(<Rows count={23} />)
  const box = screen.getByRole<HTMLInputElement>('textbox', { name: 'Page' })

  await user.clear(box)
  await user.type(box, '2x{Enter}')
  expect(box.value).toBe('2')
  expect(shown()[0]).toBe('Row 11')

  await user.clear(box)
  await user.type(box, '99')
  await user.tab()
  expect(box.value).toBe('3')
  expect(shown()[0]).toBe('Row 21')

  // Left empty or at 0, the page stays.
  await user.clear(box)
  await user.tab()
  expect(box.value).toBe('3')
  await user.clear(box)
  await user.type(box, '0{Enter}')
  expect(box.value).toBe('3')
})

test('a skeleton holds as many rows as the table it stands for shows at first', () => {
  const { container } = render(
    <TableSkeleton head={<TableHead>Name</TableHead>} rows={20}>
      <TableCell>…</TableCell>
    </TableSkeleton>,
  )
  const standIn = container.querySelectorAll('tbody tr').length
  cleanup()
  render(<Rows count={20} />)
  expect(shown()).toHaveLength(standIn)
})
