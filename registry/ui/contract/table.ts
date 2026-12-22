import { Children } from 'react'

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
//
// Its columns are laid out from what they hold, until one of them is given its `width` (on its
// TableHead). Then every column keeps the width given it, so the columns stand still from page
// to page and order to order, whatever the rows hold; the columns given none share what is
// left, each at least eight characters wide (twelve where nothing can hover, and a name wraps
// whole), and the table scrolls sideways where its frame is narrower than all that, rather than
// squeeze them. A cell's words longer than their column are cut short and shown whole on
// demand, as a Truncate's are: a cell of words is drawn as one, and words among other things in
// a cell are given one by its caller. A table that is paged or sorted gives the other columns (a
// state, figures, dates, actions) their widths and leaves the one it is read by (a name, a
// description) to fill; a short table of a few rows, given none, is laid out as its words are.
// Its skeleton, given the same column names, keeps the same columns.
//
// A column its rows can be read without is `secondary`: it is left out where the table is
// narrower than 32rem, so the others keep their room there, and the last one still shown ends
// where the table's last column does. A width is the column's whole, its cells' padding and all,
// so widths that leave the name its room in 32rem never have a table that shows every column
// scroll. The table is as wide as what holds it and lends that no width of its own, so a box
// sized by what it holds (a popover) is given one.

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
}

/** A column's width, its cells' padding and all: a length (`120px`, `8rem`, `12ch`) or a share of the table's (`22%`). */
export type ColumnWidth = `${number}${'px' | 'rem' | 'em' | 'ch' | 'ic' | '%'}`

/**
 * How many placeholder rows a TableSkeleton holds at most: a screen's worth, which is also all
 * that is seen at first of a longer page.
 */
export const SKELETON_ROWS = 10

/**
 * What a TableSkeleton gives the root of the table it draws, out of reach of assistive
 * technology, the pointer and the keyboard, even where it scrolls. It draws no box round that,
 * so it stands in a frame (docs/contract.md, Frames) where the table to come does.
 */
export const OUT_OF_REACH = { 'aria-hidden': true, inert: true } as const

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
}

/** One row of the table, holding a TableCell for each column. */
export interface TableRowProps {
  children: React.ReactNode
}

/**
 * What a column is, said on its TableHead and on each of its cells: a column of figures
 * (`numeric`) stands at its far end, in digits of one width so they line up, any other at its
 * start; one its rows can be read without (`secondary`) gives its room to the others where the
 * table is narrow.
 */
interface TableColumn {
  /** The column holds figures. */
  numeric?: boolean | undefined
  /**
   * The rows can be read without the column, so it is left out where the table is narrower than
   * 32rem, to assistive technology too. Never the first, which names its row, nor one a cell
   * spans with others (`colSpan`).
   */
  secondary?: boolean | undefined
}

/** How the rows stand by a column: the values rising, falling, or in no order of its. */
export type TableSort = 'ascending' | 'descending' | 'none'

/** A column's name, in the table's first row: a column header to a screen reader. */
export interface TableHeadProps extends TableColumn {
  children?: React.ReactNode | undefined
  /**
   * The column's width, which it keeps whatever its rows hold: given on any column, the table is
   * laid out by the widths given, those given none sharing what is left.
   */
  width?: ColumnWidth | undefined
  /** How the rows are sorted by this column, said on its header; `none` where they are sorted by another. */
  sort?: TableSort | undefined
  /**
   * The rows are asked for in another order by this column: given, its name is a button that
   * asks. Which order comes next (rising, falling, back to none) is the owner's.
   */
  onSort?: (() => void) | undefined
}

/** What a TableHead given a `width` puts on its header: the width, and the mark a style lays the table out by. */
export const columnWidthProps = (width: ColumnWidth | undefined) =>
  width === undefined ? {} : { style: { width }, 'data-width': '' }

/** Whether what a cell holds is words alone (text, figures), which it draws as a Truncate's. */
export function isWords(children: React.ReactNode) {
  const parts = Children.toArray(children)
  return parts.length > 0 && parts.every((part) => typeof part === 'string' || typeof part === 'number')
}

/** Whether a column header says how it is sorted: where its owner sorts by it, or can. */
export const isSortable = ({ sort, onSort }: Pick<TableHeadProps, 'sort' | 'onSort'>) =>
  sort !== undefined || onSort !== undefined

/**
 * A cell of a row, read with its column's name. Words alone (text, a figure) are drawn as a
 * Truncate's: cut short and shown whole on demand, where their column is narrower than they are.
 */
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
