import { Button as BaseButton } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ArrowDownFromLine, ArrowUpDown, ArrowUpToLine } from 'lucide-react'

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

// The contract's table, drawn by styles/wren/components/table.css: laid straight on what holds
// it, with no frame, the column names on a faint band over a rule, a rule under every row,
// roomy cells, and the row under the pointer lit. Wider than what holds it, it scrolls
// sideways in wren's ScrollArea, which the keyboard reaches while it does, shaded from a side
// with more past it, its columns' words falling where they may; the foot stands under the
// rows, at the end. Its rows are a frame of rows (docs/contract.md, Frames), so what a cell
// holds draws no frame of its own. Its columns are laid out from what they hold until one is
// given its width (a TableHead's `width`), and then by the widths given; a `secondary` one is
// left out where the table has no room for them all (useColumnRoom). A cell's words longer than
// their column are cut, and shown whole on demand (Truncate).

/**
 * The contract's Table. With no rows it is `empty`, centred under the column names, which are
 * drawn only: with nothing under them there is no table to read, and nothing to sort. Where the
 * frame is narrower than the names, they scroll sideways under a finger or a wheel, but are no
 * stop for the keyboard, holding nothing to read; what is said in the rows' stead stays in the
 * frame.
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
      <div {...root} className="wren-table">
        <div className="wren-table-names">
          <div tabIndex={-1} className="wren-table-names-row">
            <table ref={columns} aria-hidden="true" inert className="wren-table-grid">
              <thead>
                <tr>{head}</tr>
              </thead>
            </table>
          </div>
        </div>
        <div className="wren-table-empty">{empty}</div>
      </div>
    )
  }
  return (
    <div {...root} className="wren-table">
      <ScrollArea orientation="horizontal" className="wren-table-scroll">
        <table ref={columns} {...name} {...frame('rows')} className="wren-table-grid">
          <thead>
            <tr>{head}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </ScrollArea>
      {hasContent(foot) && <div className="wren-table-foot">{foot}</div>}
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

/** The contract's TableRow, which shows its cells' cut words whole, as a link may stretch its hit area over it (TruncateTrigger). */
export function TableRow({ children }: TableRowProps) {
  return (
    <TruncateTrigger wraps>
      <tr className="wren-table-row">{children}</tr>
    </TruncateTrigger>
  )
}

/**
 * The contract's TableHead: the header's secondary ink, medium weight, on one line. A column
 * sorted by, or to sort by, says so (`aria-sort`) and has its name followed by the sorter, a
 * small square round an icon of the order: both ways while unsorted, an arrow to a line once
 * sorted. The square is filled while the rows are sorted by the column and under the pointer,
 * and the whole name is the button that asks for the next order.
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
      <Sorter sort={order} />
    </>
  )
  return (
    <th
      scope="col"
      aria-sort={sortable ? order : undefined}
      data-secondary={secondary || undefined}
      {...columnRoomProps({ width, least }, '--wren-table-column-least')}
      className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric')}
    >
      {!sortable ? (
        <Truncate>{children}</Truncate>
      ) : onSort ? (
        <TruncateTrigger wraps>
          <BaseButton onClick={onSort} className="wren-table-sort">
            {name}
          </BaseButton>
        </TruncateTrigger>
      ) : (
        <span className="wren-table-sort">{name}</span>
      )}
    </th>
  )
}

const SORT_ICON = { none: ArrowUpDown, ascending: ArrowUpToLine, descending: ArrowDownFromLine }

/** The sorter: a 24px square round a 14px icon of the order in force. */
function Sorter({ sort }: { sort: TableSort }) {
  const Icon = SORT_ICON[sort]
  return (
    <span aria-hidden="true" className="wren-table-sorter" data-sorted={sort !== 'none' || undefined}>
      <Icon />
    </span>
  )
}

/** The contract's TableCell: what it holds, a line of text, centred on its row; words alone are a Truncate's. */
export function TableCell({ numeric = false, secondary = false, colSpan, children }: TableCellProps) {
  return (
    <td
      colSpan={colSpan}
      data-secondary={secondary || undefined}
      className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric')}
    >
      <div>{isWords(children) ? <Truncate>{children}</Truncate> : children}</div>
    </td>
  )
}
