import { useState } from 'react'

// The way between the pages of a list, in every style. Base UI has no part for it, so a style
// builds it of Base UI's Button and the elements it is made of. It shows which rows are in view
// out of how many (`Labels.rowsShown`), said politely as the page changes. The steps are a
// `navigation` landmark named for what it is (`Labels.pagination`): in it are a step to the
// previous page and one to the next, each a button named by `Labels`, and the page in view,
// marked `aria-current="page"`. A step with nowhere to go, at either end, says it is
// unavailable, takes no press, and keeps the focus it has, so the keys that paged to an end can
// page back from it. On a single page there is nothing to step: the steps are not shown, only
// the count. What else a style shows (the pages around this one, a step to the first and the
// last) is its own.
//
// How many pages there are is worked out from `total` and `pageSize`, not given as a count:
// the rows a list holds and how many a page shows are what an app has in hand, and saying
// which rows are in view needs both.

/** The sizes a page is offered in, where the app gives none: the first the one a list opens on. */
export const PAGE_SIZES = [10, 25, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

/**
 * `Size` is the sizes the app offers a page in, so what a choice reports is one of them; a
 * list that offers the default ones holds a `PageSize`.
 */
export interface PaginationProps<Size extends number = PageSize> {
  /** The page in view, counted from 1. */
  page: number
  /** Another page was asked for, by a step or a page's number: that page, counted from 1. */
  onPageChange: (page: number) => void
  /** How many rows the list holds in all. */
  total: number
  /** How many rows a page shows. */
  pageSize: Size
  /**
   * How many rows a page shows was chosen: the size. Given, the reader is offered the choice,
   * of `pageSizes`; without it, the size is the app's alone.
   */
  onPageSizeChange?: ((pageSize: Size) => void) | undefined
  /** The sizes offered while `onPageSizeChange` is given, smallest first; `PAGE_SIZES` unless given. */
  pageSizes?: readonly Size[] | undefined
  /** The landmark's name, where a screen shows more than one; `Labels.pagination` unless given. */
  'aria-label'?: string | undefined
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

/**
 * What a style's Select of how many rows a page shows takes, its values strings: the size in
 * view, each size offered (`pageSizes`, or `PAGE_SIZES`, which a list that offers none holds as
 * its `Size`) labelled by `label`, and the size a choice stands for, reported to
 * `onPageSizeChange`.
 */
export function pageSizeChoice<Size extends number>(
  props: { pageSize: Size; pageSizes?: readonly Size[] | undefined; onPageSizeChange: (pageSize: Size) => void },
  label: (size: Size) => string,
) {
  const sizes = (props.pageSizes ?? PAGE_SIZES) as readonly Size[]
  return {
    value: String(props.pageSize),
    options: sizes.map((size) => ({ value: String(size), label: label(size) })),
    onValueChange: (chosen: string) => {
      const size = sizes.find((offered) => String(offered) === chosen)
      if (size !== undefined) props.onPageSizeChange(size)
    },
  }
}

/** How many pages `total` rows fill at `pageSize` to a page: one, at least, for a list of none. */
export const pageCount = (total: number, pageSize: number) => Math.max(1, Math.ceil(total / pageSize))

/** The rows in view on `page`, counted from 1, as `Labels.rowsShown` says them: none of none. */
export function rowsInView(page: number, pageSize: number, total: number) {
  const to = Math.min(page * pageSize, total)
  return { from: Math.min((page - 1) * pageSize + 1, to), to }
}

/**
 * A list all in hand, shown a page at a time, as its owner holds it: a Table shows every row it
 * is given, so a long one is paged by its owner, with a Pagination as the Table's `foot`.
 * Given the rows and how many a page shows, it gives the rows of the page in view and what the
 * Pagination takes, spread into it. The page is held as the row that leads it, so a page
 * size the owner changes keeps that row in view; a list whose rows change in number is
 * another list, and opens on its first page.
 */
export function usePagedRows<Row, Size extends number = PageSize>(rows: readonly Row[], pageSize: Size) {
  const [held, setHeld] = useState({ lead: 0, of: rows.length })
  const lead = held.of === rows.length ? held.lead : 0
  const page = Math.min(Math.floor(lead / pageSize) + 1, pageCount(rows.length, pageSize))
  return {
    rows: rows.slice((page - 1) * pageSize, page * pageSize),
    pagination: {
      page,
      onPageChange: (next: number) => setHeld({ lead: (next - 1) * pageSize, of: rows.length }),
      total: rows.length,
      pageSize,
    },
  }
}
