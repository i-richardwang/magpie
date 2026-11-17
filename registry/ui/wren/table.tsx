import { clsx } from 'clsx'
import { Children } from 'react'

import type { TableCellProps, TableHeadProps, TableProps, TableRowProps, TableSkeletonProps } from '../contract/table'

// The contract's table, drawn by styles/wren/components/table.css: an outlined card holding the
// table, the column names on a faint band that runs to the card's edges, a hairline between
// two rows, the first and last columns inset 16px, and the row under the pointer lit. Wider
// than its card, it scrolls sideways inside it, so the card keeps its corners.

/** How many placeholder rows fill a screen: a skeleton holds no more, however many are coming. */
const SCREEN_OF_ROWS = 10

/** The contract's Table. With no rows it is a dashed place saying `empty`, in the card's stead. */
export function Table(props: TableProps) {
  const { head, empty, foot, className, children, ...name } = props
  if (Children.toArray(children).length === 0) {
    return <div className="wren-table-empty">{empty}</div>
  }
  return (
    <div className="wren-table">
      <div className="wren-table-scroll">
        <table {...name} className={clsx('wren-table-grid', className)}>
          <thead>
            <tr>{head}</tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
      {foot != null && <div className="wren-table-foot">{foot}</div>}
    </div>
  )
}

/** The contract's TableSkeleton: the table's card and column names over `rows` rows of `children`, at most a screen's worth. */
export function TableSkeleton({ head, rows, className, children }: TableSkeletonProps) {
  return (
    <div aria-hidden="true">
      <Table head={head} empty={null} className={className}>
        {Array.from({ length: Math.min(rows, SCREEN_OF_ROWS) }, (_, index) => (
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

/** The contract's TableHead: the header's secondary ink, medium weight, on one line. */
export function TableHead({ numeric = false, className, children }: TableHeadProps) {
  return (
    <th scope="col" className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric', className)}>
      {children}
    </th>
  )
}

/** The contract's TableCell. */
export function TableCell({ numeric = false, className, colSpan, children }: TableCellProps) {
  return (
    <td colSpan={colSpan} className={clsx('wren-table-cell', numeric && 'wren-table-cell-numeric', className)}>
      {children}
    </td>
  )
}
