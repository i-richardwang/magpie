import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { Table, TableCell, TableHead, TableRow, TableSkeleton } from './table'

afterEach(cleanup)

/** A table of `count` rows, named Row 1 onwards. */
function Rows({ count }: { count: number }) {
  return (
    <Table head={<TableHead>Name</TableHead>} empty="No rows">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the rows are made up, and never move
        <TableRow key={i}>
          <TableCell>Row {i + 1}</TableCell>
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

test('a table of ten rows or fewer shows them all, with nothing to page through', () => {
  const { rerender } = render(<Rows count={10} />)
  expect(shown()).toHaveLength(10)
  expect(screen.queryByRole('navigation', { name: 'Pagination' })).toBeNull()

  rerender(<Rows count={0} />)
  expect(screen.getByText('No rows')).toBeTruthy()
  expect(screen.queryByRole('table')).toBeNull()
})

test('a longer table shows a page at a time, each row rising from the first beat', async () => {
  const user = userEvent.setup()
  render(<Rows count={23} />)
  expect(shown()).toEqual(Array.from({ length: 10 }, (_, i) => `Row ${i + 1}`))
  expect(screen.getByText('1-10 of 23')).toBeTruthy()
  expect(screen.getByRole('button', { name: 'Previous page' }).getAttribute('aria-disabled')).toBe('true')

  await user.click(screen.getByRole('button', { name: 'Next page' }))
  expect(shown()[0]).toBe('Row 11')
  expect(screen.getAllByRole('row')[1]!.style.getPropertyValue('--stagger-i')).toBe('0')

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

test('a page can hold more rows, and the row that led the page stays in view', async () => {
  const user = userEvent.setup()
  render(<Rows count={60} />)
  await user.click(screen.getByRole('button', { name: 'Next page' }))
  await user.click(screen.getByRole('button', { name: 'Next page' }))
  expect(shown()[0]).toBe('Row 21')

  await user.click(screen.getByRole('combobox', { name: 'Rows per page' }))
  await user.click(await screen.findByRole('option', { name: '25' }))
  expect(shown()).toHaveLength(25)
  expect(shown()).toContain('Row 21')
  expect(screen.getByText('1-25 of 60')).toBeTruthy()
})

test('a table whose rows change in number opens on its first page again', async () => {
  const user = userEvent.setup()
  const { rerender } = render(<Rows count={23} />)
  await user.click(screen.getByRole('button', { name: 'Last page' }))
  rerender(<Rows count={31} />)
  expect(shown()[0]).toBe('Row 1')
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: 'Page' }).value).toBe('1')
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
