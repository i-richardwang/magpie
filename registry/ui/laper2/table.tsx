import { Button as BaseButton } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ArrowDown } from 'lucide-react'

import { ARRIVES } from '../contract/arrival'
import { hasContent, hasNoChildren } from '../contract/content'
import { frame } from '../contract/frame'
import type {
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSkeletonProps,
  TableSort,
} from '../contract/table'
import { columnRoomProps, isSortable, isWords, OUT_OF_REACH, SKELETON_ROWS, useColumnRoom } from '../contract/table'
import { ScrollArea } from './scroll-area'
import { Truncate, TruncateTrigger } from './truncate'

// The contract's table, drawn by styles/laper2/components/table.css as Laper's RecordsTable is
// (the sheet its casting, characters, props and locations are listed in): set straight on what
// holds it, the column names in a 32px row, the rows 48px tall, each parted from the next by an
// etched line with a line of light under it, a row washed under the pointer, and a column's
// arrow in the brand while the rows are sorted by it. Wider than what holds it, it scrolls
// sideways in laper2's ScrollArea, which the keyboard reaches while it does, shaded from a side
// with more past it, its columns' words falling where they may; the foot stands under the rows,
// over a seam. Its rows are a frame of rows (docs/contract.md, Frames), so what a cell holds
// draws no frame of its own. Its columns are laid out from what they hold until one is given its
// width (a TableHead's `width`), and then by the widths given, as Laper's sheets are by their
// columns'; a `secondary` one is left out where the table has no room for them all
// (useColumnRoom). A cell's words longer than
// their column are cut, and shown whole on demand (Truncate).

/**
 * The contract's Table. With no rows it says `empty` under the column names, centred as Laper's
 * sheet says it holds nothing; the names are drawn only, there being nothing under them to read
 * or sort. Where the frame is narrower than the names, they scroll sideways under a finger or a
 * wheel, but are no stop for the keyboard, holding nothing to read.
 */
export function Table(props: TableProps) {
  return <Drawn {...props} />
}

/** The table, on a root given `root` besides. */
function Drawn(props: TableProps & { root?: typeof OUT_OF_REACH }) {
  const { root, head, empty, foot, children, ...name } = props
  const columns = useColumnRoom()
  if (hasNoChildren(children)) {
    return (
      <div {...root} className="laper2-table">
        <div className="laper2-table-names">
          <div tabIndex={-1} className="laper2-table-names-row">
            <table ref={columns} aria-hidden="true" inert className="laper2-table-grid">
              <thead>
                <tr>{head}</tr>
              </thead>
            </table>
          </div>
        </div>
        <div className="laper2-table-empty">{empty}</div>
      </div>
    )
  }
  return (
    <div {...root} className="laper2-table">
      <ScrollArea orientation="horizontal" className="laper2-table-scroll">
        <table ref={columns} {...name} {...frame('rows')} className="laper2-table-grid">
          <thead>
            <tr>{head}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </ScrollArea>
      {hasContent(foot) && <div className="laper2-table-foot">{foot}</div>}
    </div>
  )
}

/**
 * The contract's TableSkeleton: the table's column names over `rows` rows of `children`, at most
 * `SKELETON_ROWS`, out of reach (`OUT_OF_REACH`).
 */
export function TableSkeleton({ head, rows, children }: TableSkeletonProps) {
  return (
    <Drawn root={OUT_OF_REACH} head={head} empty={null}>
      {Array.from({ length: Math.min(rows, SKELETON_ROWS) }, (_, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's rows are places, not items; they never move
        <TableRow key={index}>{children}</TableRow>
      ))}
    </Drawn>
  )
}

/**
 * The contract's TableRow, rising into place as Laper's rows do as they arrive, once (ARRIVES),
 * and showing its cells' cut words whole, as a link may stretch its hit area over it
 * (TruncateTrigger).
 */
export function TableRow({ children }: TableRowProps) {
  return (
    <TruncateTrigger wraps>
      <tr {...ARRIVES} className="laper2-table-row">
        {children}
      </tr>
    </TruncateTrigger>
  )
}

/**
 * The contract's TableHead: Laper's column name, 12px medium grey. A column sorted by, or to sort
 * by, says so (`aria-sort`), and its name is a button across the whole head that asks for the
 * next order, lighter until the pointer is on it, with Laper's arrow after the name, or before it
 * over figures, which the name ends in line with: unseen until the pointer is on the head, and in
 * the brand while the rows are sorted by the column, pointing down while they rise and up while
 * they fall, as Laper's sheets point it.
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
  const order = sort ?? 'none'
  const name = (
    <>
      <Truncate>{children}</Truncate>
      {sortable && <SortArrow sort={order} />}
    </>
  )
  return (
    <th
      scope="col"
      aria-sort={sortable ? order : undefined}
      data-secondary={secondary || undefined}
      {...columnRoomProps({ width, least }, '--laper2-table-column-least')}
      className={clsx('laper2-table-cell', numeric && 'laper2-table-cell-numeric')}
    >
      {onSort ? (
        <TruncateTrigger wraps>
          <BaseButton onClick={onSort} className="laper2-table-head laper2-table-sort">
            {name}
          </BaseButton>
        </TruncateTrigger>
      ) : (
        <span className="laper2-table-head">{name}</span>
      )}
    </th>
  )
}

/** Laper's sort mark: a 12px arrow, turned while the rows fall. */
function SortArrow({ sort }: { sort: TableSort }) {
  return (
    <span aria-hidden="true" className="laper2-table-arrow" data-sort={sort}>
      <ArrowDown strokeWidth={2} />
    </span>
  )
}

/** The contract's TableCell: what it holds, a line of text, centred on its row; words alone are a Truncate's. */
export function TableCell({ numeric = false, secondary = false, colSpan, children }: TableCellProps) {
  return (
    <td
      colSpan={colSpan}
      data-secondary={secondary || undefined}
      className={clsx('laper2-table-cell', numeric && 'laper2-table-cell-numeric')}
    >
      <div>{isWords(children) ? <Truncate>{children}</Truncate> : children}</div>
    </td>
  )
}
