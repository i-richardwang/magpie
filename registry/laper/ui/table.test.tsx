import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, test } from 'vitest'

import { Table, TableCell, TableHead, TableRow } from './table'

afterEach(cleanup)

/** A table of `count` rows, named 行 1 onwards. */
function Rows({ count }: { count: number }) {
  return (
    <Table head={<TableHead>名称</TableHead>} empty="没有行">
      {Array.from({ length: count }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: the rows are made up, and never move
        <TableRow key={i}>
          <TableCell>行 {i + 1}</TableCell>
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
  expect(screen.queryByRole('navigation', { name: '分页' })).toBeNull()

  rerender(<Rows count={0} />)
  expect(screen.getByText('没有行')).toBeTruthy()
  expect(screen.queryByRole('table')).toBeNull()
})

test('a longer table shows a page at a time, each row rising from the first beat', async () => {
  const user = userEvent.setup()
  render(<Rows count={23} />)
  expect(shown()).toEqual(Array.from({ length: 10 }, (_, i) => `行 ${i + 1}`))
  expect(screen.getByText('第 1-10 条，共 23 条')).toBeTruthy()
  expect(screen.getByRole('button', { name: '上一页' }).getAttribute('aria-disabled')).toBe('true')

  await user.click(screen.getByRole('button', { name: '下一页' }))
  expect(shown()[0]).toBe('行 11')
  expect(screen.getAllByRole('row')[1]!.style.getPropertyValue('--stagger-i')).toBe('0')

  await user.click(screen.getByRole('button', { name: '最后一页' }))
  expect(shown()).toEqual(['行 21', '行 22', '行 23'])
  expect(screen.getByText('第 21-23 条，共 23 条')).toBeTruthy()
  expect(screen.getByRole('button', { name: '下一页' }).getAttribute('aria-disabled')).toBe('true')
  expect(document.activeElement).toBe(screen.getByRole('button', { name: '最后一页' }))

  await user.click(screen.getByRole('button', { name: '第一页' }))
  expect(shown()[0]).toBe('行 1')
})

test('a page’s number can be typed: digits only, kept within the pages', async () => {
  const user = userEvent.setup()
  render(<Rows count={23} />)
  const box = screen.getByRole<HTMLInputElement>('textbox', { name: '页码' })

  await user.clear(box)
  await user.type(box, '2x{Enter}')
  expect(box.value).toBe('2')
  expect(shown()[0]).toBe('行 11')

  await user.clear(box)
  await user.type(box, '99')
  await user.tab()
  expect(box.value).toBe('3')
  expect(shown()[0]).toBe('行 21')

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
  await user.click(screen.getByRole('button', { name: '下一页' }))
  await user.click(screen.getByRole('button', { name: '下一页' }))
  expect(shown()[0]).toBe('行 21')

  await user.click(screen.getByRole('combobox', { name: '每页条数' }))
  await user.click(await screen.findByRole('option', { name: '25' }))
  expect(shown()).toHaveLength(25)
  expect(shown()).toContain('行 21')
  expect(screen.getByText('第 1-25 条，共 60 条')).toBeTruthy()
})

test('a table whose rows change in number opens on its first page again', async () => {
  const user = userEvent.setup()
  const { rerender } = render(<Rows count={23} />)
  await user.click(screen.getByRole('button', { name: '最后一页' }))
  rerender(<Rows count={31} />)
  expect(shown()[0]).toBe('行 1')
  expect(screen.getByRole<HTMLInputElement>('textbox', { name: '页码' }).value).toBe('1')
})
