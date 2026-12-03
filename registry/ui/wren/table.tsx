import { Button as BaseButton } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ArrowDownFromLine, ArrowUpDown, ArrowUpToLine } from 'lucide-react'

import { hasNoChildren } from '../contract/content'
import { frame } from '../contract/frame'
import type {
  TableCellProps,
  TableHeadProps,
  TableProps,
  TableRowProps,
  TableSkeletonProps,
  TableSort,
} from '../contract/table'
import { isSortable, SKELETON_ROWS } from '../contract/table'
import { ScrollArea } from './scroll-area'

// The contract's table, drawn by styles/wren/components/table.css: laid straight on what holds
// it, with no frame, the column names on a faint band over a rule, a rule under every row,
// roomy cells, and the row under the pointer lit. Wider than what holds it, it scrolls
// sideways in wren's ScrollArea, which the keyboard reaches while it does; the foot stands
// under the rows, at the end. Its rows are a frame of rows (docs/contract.md, Frames), so what
// a cell holds draws no frame of its own.

/**
 * The contract's Table. With no rows it is `empty`, centred under the column names, which are
 * drawn only: with nothing under them there is no table to read, and nothing to sort.
 */
export function Table(props: TableProps) {
  const { head, empty, foot, className, children, ...name } = props
  if (hasNoChildren(children)) {
    return (
      <div className="wren-table">
        <div aria-hidden="true" inert className="wren-table-names">
          <table className={clsx('wren-table-grid', className)}>
            <thead>
              <tr>{head}</tr>
            </thead>
          </table>
        </div>
        <div className="wren-table-empty">{empty}</div>
      </div>
    )
  }
  return (
    <div className="wren-table">
      <ScrollArea orientation="horizontal">
        <table {...name} {...frame('rows')} className={clsx('wren-table-grid', className)}>
          <thead>
            <tr>{head}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </ScrollArea>
      {foot != null && <div className="wren-table-foot">{foot}</div>}
    </div>
  )
}

/** The contract's TableSkeleton: the table's column names over `rows` rows of `children`, at most `SKELETON_ROWS`. */
export function TableSkeleton({ head, rows, className, children }: TableSkeletonProps) {
  return (
    <div aria-hidden="true">
      <Table head={head} empty={null} className={className}>
        {Array.from({ length: Math.min(rows, SKELETON_ROWS) }, (_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a skeleton's rows are places, not items; they never move
          <TableRow key={index}>{children}</TableRow>
        ))}
      </Table>
    </div>
  )
}

/** The contract's TableRow. */
export function TableRow({ children }: TableRowProps) {
  return <tr className="wren-table-row">{children}</tr>
}

/**
 * The contract's TableHead: the header's secondary ink, medium weight, on one line. A column
 * sorted by, or to sort by, says so (`aria-sort`) and has its name followed by the sorter, a
 * small square round an icon of the order: both ways while unsorted, an arrow to a line once
 * sorted. The square is filled while the rows are sorted by the column and under the pointer,
 * and the whole name is the button that asks for the next order.
 */
export function TableHead({ numeric = false, className, children, sort, onSort }: TableHeadProps) {
  const sortable = isSortable({ sort, onSort })
  const order = sort ?? 'none'
  const name = (
    <>
      <span className="wren-table-sort-title">{children}</span>
      <Sorter sort={order} />
    </>
  )
  return (
    <th
      scope="col"
      aria-sort={sortable ? order : undefined}
      className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric', className)}
    >
      {!sortable ? (
        children
      ) : onSort ? (
        <BaseButton onClick={onSort} className="wren-table-sort">
          {name}
        </BaseButton>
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

/** The contract's TableCell: what it holds, a line of text, centred on its row. */
export function TableCell({ numeric = false, className, colSpan, children }: TableCellProps) {
  return (
    <td colSpan={colSpan} className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric', className)}>
      {children}
    </td>
  )
}
