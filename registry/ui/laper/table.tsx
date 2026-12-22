import { Button as BaseButton } from '@base-ui/react/button'
import { Children, isValidElement } from 'react'

import { hasContent } from '../contract/content'
import { frame } from '../contract/frame'
import { useSteadyHeight } from '../contract/steady-height'
import type {
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSkeletonProps,
  TableSort,
} from '../contract/table'
import { columnRoomProps, isSortable, isWords, OUT_OF_REACH, SKELETON_ROWS, useColumnRoom } from '../contract/table'
import { ChevronBigDownIcon, ChevronBigUpIcon } from './icons'
import { ScrollArea } from './scroll-area'
import { Truncate, TruncateTrigger } from './truncate'

// A table of rows read across several columns, as Laper's data sheets are (the cast table a
// project's Characters page lists its people in, which its locations, props and scouting
// sheets share): set straight on the page's surface, no card round it. The column names stand
// in a row of their own, 32px tall, 13px medium grey; the rows are 64px tall in 13px type, a
// line at half the border's strength under each but the last, and a row lights in the tray's
// grey at half under the pointer. Every cell is 12px in on either side and stands on its row's
// middle. The column naming each row (the first) is set in medium ink, as the cast table sets
// a person's name; the other columns in grey, as it sets what it says of them. A column of
// figures (`numeric`) aligns right, any other left. Where the frame is narrower than the
// table, it scrolls sideways inside it, shaded from a side with more past it, its columns' words
// falling where they may. Its rows are a frame of rows (docs/contract.md, Frames), so what a
// cell holds draws no frame of its own. While a row's way in has the keyboard, the ScrollArea
// rings the row as far as it shows it, over its shade (ring-row-in-view). Where the table stands
// flush at the foot of a frame of rows (a Section's card), its last row takes the frame's bottom
// corners, each element between passing them on where it is the last of what holds it, so the
// row's light and ring keep inside the card's corners; over a foot, and where a frame pads the
// table or none holds it, or where it keeps room under a shorter page (`data-room`), they are
// square. At the frame's head, what scrolls it takes the top ones the same way, for the ring it
// draws round itself.
//
// Columns (table-columns): the table lays itself out from what its cells hold, until a column is
// given its width (a TableHead's `width`): then the columns keep the widths given, as Laper's
// sheets lay out by the widths their columns name, and those given none share the rest. A
// `secondary` one is left out where the table has no room for them all (useColumnRoom). In a
// frame of rows the outer ones stand as far in as a card's rows and header do (`--table-edge`).
// A cell's words longer than its column are cut, and shown whole on demand (Truncate).
//
// Pages: it shows every row it is given, over the `foot` it is given, under a line and as far in
// as the outer columns (list-foot), which for a long list is the Pagination its owner pages it by
// (usePagedRows), or a list's PaginationLinks (D55). Rows of another page, shorter than the one
// before it, or none, leave their place as tall as it was (useSteadyHeight), the foot where it
// was under it, so paging at the foot of a page neither pulls the page up under the viewer nor
// moves the way to the next page.

/** A row's line: the border at half, as Laper's sheets rule theirs; none under the last. */
const ROW_LINE = 'border-b border-line-faint last:border-b-0'

/** The contract's Table, showing every row it is given. With no rows it says `empty` in their place, its column names and its foot gone with them. */
export function Table(props: TableProps) {
  return <Drawn {...props} />
}

/** The table, on a root given `root` besides. */
function Drawn(props: TableProps & { root?: typeof OUT_OF_REACH }) {
  const { root, head, empty, foot, children, ...name } = props
  const rows = Children.toArray(children)
  // The rows of another page lead with another row.
  const first = rows[0]
  const steady = useSteadyHeight<HTMLDivElement>(isValidElement(first) ? first.key : null)
  const columns = useColumnRoom()
  return (
    <div
      {...root}
      className="[--table-edge:--spacing(3)] on-rows:[--table-edge:--spacing(6)] on-rows:first:rounded-t-[inherit] on-rows:last:rounded-b-[inherit]"
    >
      <div ref={steady} className="rounded-t-[inherit] last:rounded-b-[inherit] data-room:rounded-b-none">
        {rows.length > 0 ? (
          <ScrollArea orientation="horizontal" className="ring-row-in-view rounded-[inherit]">
            <table
              ref={columns}
              {...name}
              {...frame('rows')}
              className="table-columns w-full rounded-b-[inherit] text-body whitespace-nowrap"
            >
              <thead>
                <tr className="border-b border-line-faint">{head}</tr>
              </thead>
              <tbody className="rounded-b-[inherit]">{rows}</tbody>
            </table>
          </ScrollArea>
        ) : typeof empty === 'string' ? (
          // Words are said as Laper's sheets say they hold nothing: one grey line in the middle
          // of where the rows would be. Anything more (an Empty) is laid out by itself.
          <p className="flex items-center justify-center px-3 py-16 text-body text-ink-2">{empty}</p>
        ) : (
          empty
        )}
      </div>
      {rows.length > 0 && hasContent(foot) && <div className="list-foot text-caption text-ink-2">{foot}</div>}
    </div>
  )
}

/**
 * The contract's TableSkeleton: its column names in place over `rows` rows, at most
 * `SKELETON_ROWS`, out of reach (`OUT_OF_REACH`). Its rows are ruled as the table's are, none
 * under the last (D135), and do not light under the pointer, as Laper's loading sheet's do not.
 */
export function TableSkeleton({ head, rows, children }: TableSkeletonProps) {
  return (
    <Drawn root={OUT_OF_REACH} head={head} empty={null}>
      {Array.from({ length: Math.min(rows, SKELETON_ROWS) }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's entries are places, not items; they never move
        <tr key={index} className={ROW_LINE}>
          {children}
        </tr>
      ))}
    </Drawn>
  )
}

/**
 * A row, lit under the pointer or while a control in it has the keyboard (row-light), and ringed
 * while its way in has it by the ScrollArea it scrolls across in, as far as the area shows it,
 * the last at the table's bottom corners (row-in-view). A way in stretches its hit area over the
 * whole row, so the row shows its cells' cut words whole (TruncateTrigger).
 */
export function TableRow({ children }: TableRowProps) {
  return (
    <TruncateTrigger wraps>
      <tr className={`${ROW_LINE} row-light row-in-view relative last:rounded-b-[inherit]`}>{children}</tr>
    </TruncateTrigger>
  )
}

/**
 * A column's name, in the table's first row: Laper's 13px medium grey, 32px tall. A column
 * sorted by, or to sort by, says so (`aria-sort`), its name a button inking under the pointer
 * with Laper's two chevrons 2px after it, stacked, 10px: the one of the order in force in the
 * brand, the other in the grey at half. The button is as wide as the column's words may be, with
 * no edge of its own, so its ring stands 3px clear of them, inside the head.
 */
export function TableHead({
  numeric = false,
  secondary = false,
  width,
  least,
  children,
  sort,
  onSort,
}: TableHeadProps) {
  const sortable = isSortable({ sort, onSort })
  return (
    <th
      scope="col"
      aria-sort={sortable ? (sort ?? 'none') : undefined}
      data-secondary={secondary || undefined}
      {...columnRoomProps({ width, least }, '--column-least')}
      className={`h-8 px-3 align-middle font-medium text-ink-2 ${numeric ? 'text-right' : 'text-left'}`}
    >
      {sortable && onSort ? (
        <TruncateTrigger wraps>
          <BaseButton
            onClick={onSort}
            className={`flex w-full min-w-0 cursor-pointer items-center gap-0.5 rounded-sm font-medium [--ring-offset:3px] transition-colors duration-(--duration-fast) ease-standard select-none hover:text-ink ${numeric ? 'justify-end' : ''}`}
          >
            <Truncate>{children}</Truncate>
            <SortMarks sort={sort ?? 'none'} />
          </BaseButton>
        </TruncateTrigger>
      ) : (
        <span className={`flex min-w-0 items-center gap-0.5 ${numeric ? 'justify-end' : ''}`}>
          <Truncate>{children}</Truncate>
          {sortable && <SortMarks sort={sort ?? 'none'} />}
        </span>
      )}
    </th>
  )
}

/** Laper's sort marks: chevron-big-up over chevron-big-down, 10px, the one in force in the brand. */
function SortMarks({ sort }: { sort: TableSort }) {
  return (
    <span aria-hidden="true" className="-my-1 inline-flex shrink-0 flex-col">
      <ChevronBigUpIcon className={`size-2.5 ${sort === 'ascending' ? 'text-brand' : 'text-ink-2/50'}`} />
      <ChevronBigDownIcon className={`-mt-1 size-2.5 ${sort === 'descending' ? 'text-brand' : 'text-ink-2/50'}`} />
    </span>
  )
}

/**
 * A cell of a row, 64px tall, its digits in columns: the first in medium ink, the rest in grey.
 * What it holds stays in its column: words alone are a Truncate's, and anything else longer than
 * the column is cut at its edge. Words that wrap whole where nothing can hover keep 12px from the
 * rules over and under them, so a row holds two lines in its 64px and grows past it by its lines.
 */
export function TableCell({ numeric = false, secondary = false, colSpan, children }: TableCellProps) {
  return (
    <td
      colSpan={colSpan}
      data-secondary={secondary || undefined}
      className={`h-16 overflow-hidden px-3 py-3 align-middle text-ink-2 tabular-nums first:font-medium first:text-ink ${numeric ? 'text-right' : 'text-left'}`}
    >
      <div>{isWords(children) ? <Truncate>{children}</Truncate> : children}</div>
    </td>
  )
}
