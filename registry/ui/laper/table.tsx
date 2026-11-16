import { Children, createContext, isValidElement, use, useState } from 'react'

import { staggered } from './motion'
import type { PageSize } from './pagination'
import { PAGE_SIZES, Pagination } from './pagination'
import { DATA_ROW } from './row-list'
import { ScrollArea } from './scroll-area'
import { CARD, SectionEmpty } from './section'
import { useSteadyHeight } from './steady-height'

// A table in a tray (a Section marked `table`), for rows read across several figures. It is
// Laper's invoice table (Billing, D19): the column names inside the card, in a row of their own
// (py-3, 10px medium grey) over a line; the rows 12px and as tall as a RowList's (py-4), a line
// between each two; and where the tray is narrower than the table, it scrolls sideways inside
// the card, so the card and the tray keep their round corners at every width. A row is read
// across its first line, so every cell sits at the top. Figures align right; a column of
// names says text-left. Each column sets its own inset, as which columns show changes with the
// width: the first starts and the last shown ends as far in as the section's header (6), and
// the others keep Laper's gap of 4 from the one before; a rank column, a narrow figure read
// with the name after it, keeps 3 on its own right instead.
//
// Widths: the column naming each row sets none and takes what the others leave, and every
// other column sets one a step wider than what it holds, so the figures stand apart instead
// of pressed together at the far side. The table lays itself out from content, so a set width
// is a floor that longer content widens, until the card is too narrow for them all: then they
// give way to their content, and a table whose columns must all stay gives itself a least
// width (`className`), as Laper's invoices do (min-w-[620px]), and scrolls.
//
// Pages: as Laper's invoices, a table of more rows than its smallest page holds (10) shows a
// page of them over a Pagination row at the card's foot, under a line. The rows are all here
// already, so a page is a part of them shown; a table whose rows change in number opens on its
// first page again, as Laper's does. A page shorter than the one before it, the last or one of
// fewer rows, leaves the table as tall as it was (useSteadyHeight), so paging at the foot of a
// page does not pull the page up under the viewer. A table given the one page a list read a
// page at a time has here shows every row it is given, over the `foot` it is given: the
// list's PaginationLinks.

/** Where a row sits among the ones shown, from 0: the beat it rises on. */
const RowPlace = createContext(0)

/**
 * The table in its card; `head` is its TableHead cells and its children its TableRows, each
 * with a key. With no rows it is a card saying `empty`, without the column names, as there is
 * nothing under them.
 */
export function Table(props: {
  head: React.ReactNode
  empty: React.ReactNode
  /** What stands under the rows of a list read a page at a time, in place of the table's own paging. */
  foot?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const { head, empty, foot, className = '', children } = props
  const rows = Children.toArray(children)
  const [pageSize, setPageSize] = useState<PageSize>(PAGE_SIZES[0])
  const [paged, setPaged] = useState({ page: 1, of: rows.length })
  // Another number of rows is another list: it opens on its first page.
  const page = paged.of === rows.length ? paged.page : 1
  const steady = useSteadyHeight<HTMLDivElement>(`${page} ${pageSize}`)
  const pages = foot === undefined && rows.length > PAGE_SIZES[0]
  const shown = pages ? rows.slice((page - 1) * pageSize, page * pageSize) : rows
  return (
    <div ref={steady}>
      {rows.length === 0 ? (
        <div className={CARD}>
          <SectionEmpty>{empty}</SectionEmpty>
        </div>
      ) : (
        // The card clips what scrolls in it to its own corners.
        <div className={`${CARD} overflow-hidden`}>
          <ScrollArea axis="x">
            <table className={`w-full whitespace-nowrap ${className}`}>
              <thead>
                <tr className="border-b border-line text-right">{head}</tr>
              </thead>
              <tbody className="divide-y divide-line">
                {shown.map((row, place) => (
                  <RowPlace key={isValidElement(row) ? row.key : place} value={place}>
                    {row}
                  </RowPlace>
                ))}
              </tbody>
            </table>
          </ScrollArea>
          {foot}
          {pages && (
            <Pagination
              page={page}
              pageSize={pageSize}
              total={rows.length}
              onPageChange={(next) => setPaged({ page: next, of: rows.length })}
              onPageSizeChange={(size) => {
                // The row that led the page stays in view.
                setPaged({ page: Math.floor(((page - 1) * pageSize) / size) + 1, of: rows.length })
                setPageSize(size)
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}

/**
 * A table while its rows load: its column names in place over `rows` rows, at most a screen's
 * worth (a page of the smallest size, 10): all a Table that pages itself shows, and all that is
 * seen of a longer page a list read a page at a time brings. Each holds the cells in `children`
 * (TableCells of Skeletons), the whole hidden from assistive technology. Where `rows` is how many
 * are known to come and may be none, it is then the card saying `empty`, as a Table with none is.
 */
export function TableSkeleton(props: {
  head: React.ReactNode
  rows: number
  empty?: React.ReactNode
  className?: string
  children: React.ReactNode
}) {
  const { head, rows, empty, className, children } = props
  return (
    <div aria-hidden="true">
      <Table head={head} empty={empty} className={className}>
        {Array.from({ length: Math.min(rows, PAGE_SIZES[0]) }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
          <TableRow key={index}>{children}</TableRow>
        ))}
      </Table>
    </div>
  )
}

/** A row, as a Row is, rising a beat after the one shown before it. A control may stretch its hit area over the whole row. */
export function TableRow({ children }: { children: React.ReactNode }) {
  return (
    <tr style={staggered(use(RowPlace))} className={`${DATA_ROW} relative text-right`}>
      {children}
    </tr>
  )
}

/** A column's name, in the card's first row: Laper's 10px medium grey, py-3. */
export function TableHead({ className = '', children }: { className?: string; children?: React.ReactNode }) {
  return <th className={`py-3 align-middle text-micro font-medium text-ink-2 ${className}`}>{children}</th>
}

/** A cell of a row, its digits in columns. */
export function TableCell({
  className = '',
  colSpan,
  children,
}: {
  className?: string
  colSpan?: number
  children?: React.ReactNode
}) {
  return (
    <td colSpan={colSpan} className={`py-4 align-top text-caption tabular-nums ${className}`}>
      {children}
    </td>
  )
}
