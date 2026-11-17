import { Children, isValidElement } from 'react'

import { PAGE_SIZES } from '../contract/pagination'
import type { TableCellProps, TableHeadProps, TableProps, TableRowProps, TableSkeletonProps } from '../contract/table'
import { ScrollArea } from './scroll-area'
import { useSteadyHeight } from './steady-height'

// A table of rows read across several columns, as Laper's data sheets are (the cast table a
// project's Characters page lists its people in, which its locations, props and scouting
// sheets share): set straight on the page's surface, no card round it. The column names stand
// in a row of their own, 32px tall, 13px medium grey; the rows are 64px tall in 13px type, a
// line at half the border's strength under each but the last, and a row lights in the tray's
// grey at half under the pointer. Every cell is 12px in on either side and stands on its row's
// middle. The column naming each row (the first) is set in medium ink, as the cast table sets
// a person's name; the other columns in grey, as it sets what it says of them. A column of
// figures (`numeric`) aligns right, any other left. Where the frame is narrower than the
// table, it scrolls sideways inside it.
//
// Widths: the table lays itself out from content, so a column's set width (`className`) is a
// floor that longer content widens, until the frame is too narrow for them all: then they give
// way to their content, and a table whose columns must all stay gives itself a least width
// (`className`) and scrolls.
//
// Pages: it shows every row it is given, over the `foot` it is given, which for a long list is
// the Pagination its owner pages it by (usePagedRows), or a list's PaginationLinks, under a
// line (D55). Rows of another page, shorter than the one before it, leave the table as tall as
// it was (useSteadyHeight), so paging at the foot of a page does not pull the page up under
// the viewer.

/** A row's line: the border at half, as Laper's sheets rule theirs; none under the last. */
const ROW_LINE = 'border-b border-line/50 last:border-b-0'

/** The contract's Table, showing every row it is given. With no rows it says `empty` in their place, its column names gone with them. */
export function Table(props: TableProps) {
  const { head, empty, foot, className = '', children, ...name } = props
  const rows = Children.toArray(children)
  // The rows of another page lead with another row.
  const first = rows[0]
  const steady = useSteadyHeight<HTMLDivElement>(isValidElement(first) ? first.key : null)
  if (rows.length === 0) {
    // Words are said as Laper's sheets say they hold nothing: one grey line in the middle of
    // where the rows would be. Anything more (an Empty) is laid out by itself.
    return typeof empty === 'string' ? (
      <p className="flex items-center justify-center px-3 py-16 text-body text-ink-2">{empty}</p>
    ) : (
      <div>{empty}</div>
    )
  }
  return (
    <div ref={steady}>
      <ScrollArea axis="x">
        <table {...name} className={`w-full text-body whitespace-nowrap ${className}`}>
          <thead>
            <tr className="border-b border-line/50">{head}</tr>
          </thead>
          <tbody>{rows}</tbody>
        </table>
      </ScrollArea>
      {foot}
    </div>
  )
}

/**
 * The contract's TableSkeleton: its column names in place over `rows` rows, at most a screen's
 * worth (a page of the smallest size, 10): all that is seen at first of a longer page. Its rows
 * are ruled as the table's and do not light under the pointer, as Laper's loading sheet's do
 * not. `empty` is Laper's own: where `rows` is how many are known to come and may be none, it
 * is then what the table says with none.
 */
export function TableSkeleton(props: TableSkeletonProps & { empty?: React.ReactNode }) {
  const { head, rows, empty, className, children } = props
  return (
    <div aria-hidden="true">
      <Table head={head} empty={empty} className={className}>
        {Array.from({ length: Math.min(rows, PAGE_SIZES[0]) }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
          <tr key={index} className={ROW_LINE}>
            {children}
          </tr>
        ))}
      </Table>
    </div>
  )
}

/** A row, lit under the pointer or while a control in it has the keyboard. A control may stretch its hit area over the whole row. */
export function TableRow({ children }: TableRowProps) {
  return (
    <tr
      className={`${ROW_LINE} relative transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft has-focus-visible:bg-hover-soft`}
    >
      {children}
    </tr>
  )
}

/** A column's name, in the table's first row: Laper's 13px medium grey, 32px tall. */
export function TableHead({ numeric = false, className = '', children }: TableHeadProps) {
  return (
    <th
      scope="col"
      className={`h-8 px-3 align-middle font-medium text-ink-2 ${numeric ? 'text-right' : 'text-left'} ${className}`}
    >
      {children}
    </th>
  )
}

/** A cell of a row, 64px tall, its digits in columns: the first in medium ink, the rest in grey. */
export function TableCell({ numeric = false, className = '', colSpan, children }: TableCellProps) {
  return (
    <td
      colSpan={colSpan}
      className={`h-16 px-3 align-middle text-ink-2 tabular-nums first:font-medium first:text-ink ${numeric ? 'text-right' : 'text-left'} ${className}`}
    >
      {children}
    </td>
  )
}
