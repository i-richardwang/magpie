import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { beforeEach, describe, expect, test, vi } from 'vitest'

import { layOut, watchSizes } from '../../../testing/page'
import { nextFrame } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'
import { usePagedRows } from './pagination'
import { SKELETON_ROWS } from './table'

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

    test('has no foot where there is nothing to show in one', () => {
      const parts = (foot?: React.ReactNode) => renderTable(PLANTS, foot).container.firstElementChild!.childElementCount
      expect(parts('2 plants in all')).toBe(parts() + 1)
      expect(parts(false)).toBe(parts())
    })

    test('shows every row it is given, with nothing to page through', () => {
      const many = Array.from({ length: 30 }, (_, index) => ({ name: `Plant ${index + 1}`, count: index }))
      renderTable(many)
      const [, ...rows] = within(screen.getByRole('table', { name: 'Plants' })).getAllByRole('row')
      expect(rows).toHaveLength(30)
      expect(screen.queryByRole('navigation')).toBeNull()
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

    test('while its rows load, stands in its frame as it will once they are there', () => {
      const cells = (
        <>
          <TableCell>Fern</TableCell>
          <TableCell numeric>12</TableCell>
        </>
      )
      const { container, rerender } = render(
        <TableSkeleton head={head} rows={1}>
          {cells}
        </TableSkeleton>,
      )
      const skeleton = container.firstElementChild
      expect(skeleton?.matches('[aria-hidden="true"][inert]')).toBe(true)
      rerender(
        <Table aria-label="Plants" head={head} empty="No plants yet">
          <TableRow>{cells}</TableRow>
        </Table>,
      )
      expect(container.firstElementChild?.className).toBe(skeleton?.className)
      expect(skeleton?.className).not.toBe('')
    })

    test('while its rows load, holds no more of them than SKELETON_ROWS', () => {
      const { container } = render(
        <TableSkeleton head={head} rows={500}>
          <TableCell>…</TableCell>
          <TableCell numeric>…</TableCell>
        </TableSkeleton>,
      )
      expect(container.querySelectorAll('tbody tr')).toHaveLength(SKELETON_ROWS)
    })

    test('is reached with the keyboard while it is wider than its frame', async () => {
      layOut({ wide: 600 })
      const user = userEvent.setup()
      renderTable(PLANTS)
      await user.tab()
      expect(document.activeElement?.contains(screen.getByRole('table', { name: 'Plants' }))).toBe(true)
    })

    test('says how a column sorts its rows, and asks for another order by a press on its name', async () => {
      const user = userEvent.setup()
      const onSort = vi.fn()
      render(
        <Table
          aria-label="Plants"
          head={
            <>
              <TableHead sort="ascending" onSort={onSort}>
                Plant
              </TableHead>
              <TableHead numeric sort="none" onSort={() => {}}>
                Count
              </TableHead>
              <TableHead>Note</TableHead>
            </>
          }
          empty="No plants yet"
        >
          <TableRow>
            <TableCell>Fern</TableCell>
            <TableCell numeric>12</TableCell>
            <TableCell>Shade</TableCell>
          </TableRow>
        </Table>,
      )
      const [plant, count, note] = screen.getAllByRole('columnheader')
      expect(plant?.getAttribute('aria-sort')).toBe('ascending')
      expect(count?.getAttribute('aria-sort')).toBe('none')
      expect(note?.hasAttribute('aria-sort')).toBe(false)
      expect(within(note!).queryByRole('button')).toBeNull()
      await user.click(within(plant!).getByRole('button', { name: 'Plant' }))
      expect(onSort).toHaveBeenCalledOnce()
      within(plant!).getByRole('button', { name: 'Plant' }).focus()
      await user.keyboard('{Enter}')
      expect(onSort).toHaveBeenCalledTimes(2)
    })

    test('gives a column the width it is given, the same over its rows while they load', () => {
      const sized = (
        <>
          <TableHead>Plant</TableHead>
          <TableHead numeric width="120px">
            Count
          </TableHead>
          <TableHead width="22%">Note</TableHead>
        </>
      )
      const { container } = render(
        <>
          <Table aria-label="Plants" head={sized} empty="No plants yet">
            <TableRow>
              <TableCell>Fern</TableCell>
              <TableCell numeric>12</TableCell>
              <TableCell>Shade</TableCell>
            </TableRow>
          </Table>
          <TableSkeleton head={sized} rows={2}>
            <TableCell>…</TableCell>
            <TableCell numeric>…</TableCell>
            <TableCell>…</TableCell>
          </TableSkeleton>
        </>,
      )
      const widths = [...container.querySelectorAll('table')].map((table) =>
        [...table.querySelectorAll('th')].map((header) => header.style.width),
      )
      expect(widths).toEqual([
        ['', '120px', '22%'],
        ['', '120px', '22%'],
      ])
    })

    test('gives a column the least it is given, where it is given no width', () => {
      const { container } = render(
        <Table
          aria-label="Plants"
          empty="No plants yet"
          head={
            <>
              <TableHead least="13rem">Plant</TableHead>
              <TableHead width="120px" least="13rem">
                Count
              </TableHead>
              <TableHead>Note</TableHead>
            </>
          }
        >
          <TableRow>
            <TableCell>Fern</TableCell>
            <TableCell>12</TableCell>
            <TableCell>Shade</TableCell>
          </TableRow>
        </Table>,
      )
      const asked = [...container.querySelectorAll('th')].map((header) => ({
        // The one custom property on the header is the style's own for a column's least width.
        least: [...header.style]
          .filter((name) => name.startsWith('--'))
          .map((name) => header.style.getPropertyValue(name)),
        marked: header.hasAttribute('data-least'),
        width: header.style.width,
      }))
      expect(asked).toEqual([
        { least: ['13rem'], marked: true, width: '' },
        { least: [], marked: false, width: '120px' },
        { least: [], marked: false, width: '' },
      ])
    })

    test('marks the cells of a secondary column, and its head, for its style to leave out', () => {
      const pared = (
        <>
          <TableHead>Plant</TableHead>
          <TableHead secondary>Note</TableHead>
        </>
      )
      const { container } = render(
        <Table aria-label="Plants" head={pared} empty="No plants yet">
          <TableRow>
            <TableCell>Fern</TableCell>
            <TableCell secondary>Shade</TableCell>
          </TableRow>
        </Table>,
      )
      const marked = [...container.querySelectorAll('th, td')].map((cell) => cell.hasAttribute('data-secondary'))
      expect(marked).toEqual([false, true, false, true])
    })

    describe('marked while it has no room for all its columns', () => {
      /** How far the table runs in what scrolls it, 200 wide, laid out with every column and with the mark. */
      let runs = { whole: 200, marked: 200 }

      /** What scrolls the table changes size, as the window narrows or widens, and is laid out again. */
      let resize: () => void

      beforeEach(() => {
        ;({ resized: resize } = watchSizes())
        vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
        vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockImplementation(function (this: HTMLElement) {
          return this.querySelector('table')?.hasAttribute('data-narrow') ? runs.marked : runs.whole
        })
      })

      /** A table whose rows can be read without their note; given `share`, the note's column is that much of the table. */
      const renderPared = (share?: `${number}%`) =>
        render(
          <Table
            aria-label="Plants"
            head={
              <>
                <TableHead>Plant</TableHead>
                <TableHead secondary={share === undefined} width={share}>
                  Note
                </TableHead>
                {share && <TableHead secondary>Light</TableHead>}
              </>
            }
            empty="No plants yet"
          >
            <TableRow>
              <TableCell>Fern</TableCell>
              <TableCell secondary={share === undefined}>Shade</TableCell>
              {share && <TableCell secondary>Low</TableCell>}
            </TableRow>
          </Table>,
        )

      const marked = () => screen.getByRole('table', { name: 'Plants' }).hasAttribute('data-narrow')

      test('is not marked where its columns fit', () => {
        runs = { whole: 200, marked: 200 }
        renderPared()
        expect(marked()).toBe(false)
      })

      test('is not marked for a pixel of rounding', () => {
        runs = { whole: 201, marked: 201 }
        renderPared()
        expect(marked()).toBe(false)
      })

      test('stays marked where the mark makes its columns fit, however often it is asked', async () => {
        // Laid out with every column, the table runs past what scrolls it; marked, the style leaves one out and it fits.
        runs = { whole: 320, marked: 200 }
        renderPared()
        expect(marked()).toBe(true)
        for (const _ of [1, 2]) {
          resize()
          await nextFrame()
          expect(marked()).toBe(true)
        }
      })

      test('is not marked while it has no column to leave out, though it runs past what scrolls it', () => {
        runs = { whole: 320, marked: 320 }
        renderTable(PLANTS)
        expect(marked()).toBe(false)
      })

      test('is asked again a frame after it changes size', async () => {
        runs = { whole: 200, marked: 200 }
        renderPared()
        runs = { whole: 320, marked: 200 }
        resize()
        expect(marked()).toBe(false)
        await nextFrame()
        expect(marked()).toBe(true)
        runs = { whole: 200, marked: 200 }
        resize()
        await nextFrame()
        expect(marked()).toBe(false)
      })

      test('is asked again as it is drawn with other rows', () => {
        runs = { whole: 200, marked: 200 }
        const { rerender } = renderPared()
        runs = { whole: 320, marked: 200 }
        rerender(
          <Table aria-label="Plants" head={<TableHead secondary>Note</TableHead>} empty="No plants yet">
            <TableRow>
              <TableCell secondary>A longer note</TableCell>
            </TableRow>
          </Table>,
        )
        expect(marked()).toBe(true)
      })

      test('is marked where a column given a share of the table is left less than it', () => {
        runs = { whole: 200, marked: 200 }
        // With every column, the browser leaves the column given half of the table's 200 only 60 of it.
        vi.spyOn(Element.prototype, 'getBoundingClientRect').mockImplementation(function (this: Element) {
          return new DOMRect(0, 0, this instanceof HTMLTableElement ? 200 : 60, 0)
        })
        renderPared('50%')
        expect(marked()).toBe(true)
      })
    })

    test('is passed over by the keyboard while it fits its frame', async () => {
      layOut()
      const user = userEvent.setup()
      render(
        <>
          <Table aria-label="Plants" head={head} empty="No plants yet">
            <TableRow>
              <TableCell>Fern</TableCell>
              <TableCell numeric>12</TableCell>
            </TableRow>
          </Table>
          <button type="button">After</button>
        </>,
      )
      await user.tab()
      expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
    })
  },
)

/** The rows in view, by the name in each. */
const shownNames = () =>
  within(screen.getByRole('table'))
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent)

/**
 * A long list paged by its owner, as an app pages one: the page's rows, and the Pagination as
 * the foot. `list` names what was asked for, as an app's search or filter would.
 */
function Paged(props: { ui: Style; count: number; list?: string; sized?: boolean }) {
  const { ui, count, list, sized = false } = props
  const [pageSize, setPageSize] = useState(10)
  const plants = Array.from({ length: count }, (_, index) => `Plant ${index + 1}`)
  const paged = usePagedRows(plants, pageSize, { key: list })
  return (
    <ui.Table
      aria-label="Plants"
      head={<ui.TableHead>Plant</ui.TableHead>}
      empty="No plants yet"
      foot={<ui.Pagination {...paged.pagination} onPageSizeChange={sized ? setPageSize : undefined} />}
    >
      {paged.rows.map((plant) => (
        <ui.TableRow key={plant}>
          <ui.TableCell>{plant}</ui.TableCell>
        </ui.TableRow>
      ))}
    </ui.Table>
  )
}

describe.each(EACH_STYLE)('a long list paged by its owner, drawn by %s', (_, ui) => {
  test('shows the rows of the page in view, and steps through the pages from its foot', async () => {
    const user = userEvent.setup()
    render(<Paged ui={ui} count={23} />)
    expect(shownNames()).toEqual(Array.from({ length: 10 }, (_, index) => `Plant ${index + 1}`))
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shownNames()[0]).toBe('Plant 11')
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shownNames()).toEqual(['Plant 21', 'Plant 22', 'Plant 23'])
  })

  test('keeps the row that led the page in view when a page holds more', async () => {
    const user = userEvent.setup()
    render(<Paged ui={ui} count={60} sized />)
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shownNames()[0]).toBe('Plant 21')
    await user.click(screen.getByRole('combobox', { name: 'Rows per page' }))
    const options = within(await screen.findByRole('listbox')).getAllByRole('option')
    await user.click(options.find((option) => option.textContent?.match(/\d+/)?.[0] === '25') as HTMLElement)
    expect(shownNames()).toHaveLength(25)
    expect(shownNames()).toContain('Plant 21')
  })

  test('opens on the first page of another list, however many rows it holds', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Paged ui={ui} count={23} list="all" />)
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    expect(shownNames()[0]).toBe('Plant 11')
    rerender(<Paged ui={ui} count={23} list="flowering" />)
    expect(shownNames()[0]).toBe('Plant 1')
  })

  test('keeps its page as rows come and go, the last there is once too few are left for it', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Paged ui={ui} count={23} />)
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    await user.click(screen.getByRole('button', { name: 'Next page' }))
    rerender(<Paged ui={ui} count={22} />)
    expect(shownNames()).toEqual(['Plant 21', 'Plant 22'])
    rerender(<Paged ui={ui} count={20} />)
    expect(shownNames()[0]).toBe('Plant 11')
    rerender(<Paged ui={ui} count={31} />)
    expect(shownNames()[0]).toBe('Plant 11')
  })
})
