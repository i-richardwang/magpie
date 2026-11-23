// A table of rows read across several columns, in every style. Base UI has no table, so it is
// the page's own table elements, dressed: to a screen reader it is a table, its first row the
// column headers, and each row's cells are read with the header above them. It is composed,
// the caller writing its column names (TableHead) and its rows (TableRow of TableCells), so a
// cell holds anything: a figure, a link, a control. It shows every row it is given; a long list
// is paged by its owner, through `foot` (`usePagedRows` holds the page). A cell's text stays on
// one line, and a table wider than its frame scrolls sideways inside it, so its columns keep
// their shape at any width; as every scroll body is, it is reached by the keyboard while it
// does, so a reader with no pointer scrolls it with the arrow keys. A column its owner can
// sort by says how it is sorted on its header (`aria-sort`), and its name is a button that
// asks for another order; the owner sorts the rows. How it is framed, ruled and spaced, and
// how a sort is drawn, are the style's.

/** A name for the table, where it needs one of its own: what a screen reader calls it. */
interface TableName {
  /** Its name, said as the table is reached. */
  'aria-label'?: string | undefined
  /** The id of what names it on the page, such as the heading over it, in place of `aria-label`. */
  'aria-labelledby'?: string | undefined
}

export interface TableProps extends TableName {
  /** Its column names: a TableHead for each column, in the order of the cells under them. */
  head: React.ReactNode
  /** Its rows: a TableRow for each, with a key. Every one is shown. */
  children: React.ReactNode
  /** What is said in its place while it has no rows; the column names go with the table, as there is nothing under them. */
  empty: React.ReactNode
  /** What stands under the rows, inside the table's frame: a total, or the controls that page a long list. Not shown while it has no rows. */
  foot?: React.ReactNode | undefined
  /** A least width for the table, under which it scrolls sideways inside its frame rather than squeeze its columns. */
  className?: string | undefined
}

/**
 * How many placeholder rows a TableSkeleton holds at most: a screen's worth, which is also all
 * that is seen at first of a longer page.
 */
export const SKELETON_ROWS = 10

/**
 * A table while its rows load: the same frame and column names over placeholder rows, so
 * nothing moves when the rows arrive. As a Skeleton is, it is hidden from assistive technology;
 * that the rows are on their way is said by the region it fills (`aria-busy`).
 */
export interface TableSkeletonProps {
  /** The column names of the table it stands for. */
  head: React.ReactNode
  /** How many rows are coming; it holds that many, up to `SKELETON_ROWS`. */
  rows: number
  /** The cells of one row, each holding a Skeleton the size of what the column holds. */
  children: React.ReactNode
  /** The least width of the table it stands for. */
  className?: string | undefined
}

/** One row of the table, holding a TableCell for each column. */
export interface TableRowProps {
  children: React.ReactNode
}

/** How a column is set: a column of figures (`numeric`) at its far end, in digits of one width so they line up; any other at its start. */
interface TableColumn {
  /** The column holds figures; given on its TableHead and on each of its cells. */
  numeric?: boolean | undefined
  /** Its column's width, where it sets one. */
  className?: string | undefined
}

/** How the rows stand by a column: the values rising, falling, or in no order of its. */
export type TableSort = 'ascending' | 'descending' | 'none'

/** A column's name, in the table's first row: a column header to a screen reader. */
export interface TableHeadProps extends TableColumn {
  children?: React.ReactNode | undefined
  /** How the rows are sorted by this column, said on its header; `none` where they are sorted by another. */
  sort?: TableSort | undefined
  /**
   * The rows are asked for in another order by this column: given, its name is a button that
   * asks. Which order comes next (rising, falling, back to none) is the owner's.
   */
  onSort?: (() => void) | undefined
}

/** Whether a column header says how it is sorted: where its owner sorts by it, or can. */
export const isSortable = ({ sort, onSort }: Pick<TableHeadProps, 'sort' | 'onSort'>) =>
  sort !== undefined || onSort !== undefined

/** A cell of a row, read with its column's name. */
export interface TableCellProps extends TableColumn {
  children?: React.ReactNode | undefined
  /** How many columns it spans, as a cell standing for a whole row's worth does. */
  colSpan?: number | undefined
}

declare module './components' {
  interface Contract {
    Table: TableProps
    TableCell: TableCellProps
    TableHead: TableHeadProps
    TableRow: TableRowProps
    TableSkeleton: TableSkeletonProps
  }
}
