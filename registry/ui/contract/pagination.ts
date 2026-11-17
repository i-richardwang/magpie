// The way between the pages of a list, in every style. Base UI has no part for it, so a style
// builds it of Base UI's Button and the elements it is made of. To a keyboard and a screen
// reader it is a `navigation` landmark named for what it is (`Labels.pagination`); in it are a
// step to the previous page and one to the next, each a button named by `Labels`, and the page
// in view, marked `aria-current="page"`. A step with nowhere to go, at either end, says it is
// unavailable, takes no press, and keeps the focus it has, so the keys that paged to an end can
// page back from it. What else a style shows (the pages around this one, a step to the first
// and the last, the rows shown out of how many) is its own. A list of one page may show no
// steps at all.
//
// How many pages there are is worked out from `total` and `pageSize`, not given as a count:
// the rows a list holds and how many a page shows are what an app has in hand, and a style
// that says which rows are in view needs both.

/** The sizes a page is offered in, where the app gives none: the first the one a list opens on. */
export const PAGE_SIZES = [10, 25, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

/**
 * `Size` is the sizes the app offers a page in, so what a choice reports is one of them; a
 * list that offers the default ones holds a `PageSize`.
 */
export interface PaginationProps<Size extends number = number> {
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
  onPageSizeChange?: (pageSize: Size) => void
  /** The sizes offered while `onPageSizeChange` is given, smallest first; `PAGE_SIZES` unless given. */
  pageSizes?: readonly Size[]
  /** The landmark's name, where a screen shows more than one; `Labels.pagination` unless given. */
  'aria-label'?: string
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string
}
