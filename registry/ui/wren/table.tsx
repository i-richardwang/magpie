import { clsx } from 'clsx'
import { Children } from 'react'

import type { TableCellProps, TableHeadProps, TableProps, TableRowProps, TableSkeletonProps } from '../contract/table'
import { SKELETON_ROWS } from '../contract/table'
import { ScrollArea } from './scroll-area'

// The contract's table, drawn by styles/wren/components/table.css: laid straight on what holds
// it, with no frame, the column names on a faint band over a rule, a rule under every row,
// roomy cells, and the row under the pointer lit. Wider than what holds it, it scrolls
// sideways in wren's ScrollArea, which the keyboard reaches while it does; the foot stands
// under the rows, at the end.

/** The contract's Table. With no rows it is `empty`, centred in the table's stead. */
export function Table(props: TableProps) {
  const { head, empty, foot, className, children, ...name } = props
  if (Children.toArray(children).length === 0) {
    return <div className="wren-table-empty">{empty}</div>
  }
  return (
    <div className="wren-table">
      <ScrollArea axis="x">
        <table {...name} className={clsx('wren-table-grid', className)}>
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
