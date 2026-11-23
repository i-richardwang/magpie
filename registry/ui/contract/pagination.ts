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
export type PaginationProps<Size extends number = PageSize> = PageSizeOptions<Size> & PageProps<Size>

interface PageProps<Size extends number> {
  /** The page in view, counted from 1. */
  page: number
  /** Another page was asked for, by a step or a page's number: that page, counted from 1. */
  onPageChange: (page: number) => void
  /** How many rows the list holds in all. */
  total: number
  /** How many rows a page shows. */
  pageSize: Size
  /** The landmark's name, where a screen shows more than one; `Labels.pagination` unless given. */
  'aria-label'?: string | undefined
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

/** With a custom list, the callback receives one of its sizes. Otherwise it receives a default size. */
interface CustomSizes<Size extends number> {
  pageSizes: readonly Size[]
  onPageSizeChange?: ((size: Size) => void) | undefined
}
type PageSizeOptions<Size extends number> =
  | CustomSizes<Size>
  | { pageSizes?: undefined; onPageSizeChange?: undefined }
  | {
      pageSizes?: undefined
      pageSize: [PageSize] extends [Size] ? Size : PageSize
      onPageSizeChange?: ((size: PageSize) => void) | undefined
    }

/** The custom-list signature infers the callback value from the options supplied in JSX. */
export interface PaginationComponent {
  <Size extends number>(props: PageProps<Size> & CustomSizes<Size>): React.ReactElement
  <Size extends number = PageSize>(props: PaginationProps<Size>): React.ReactElement
}

/** The size selector a style draws when the owner offers a choice. */
export function pageSizeChoice<Size extends number>(props: PaginationProps<Size>, label: (size: number) => string) {
  if (!props.onPageSizeChange) return
  function choice<Offered extends number>(sizes: readonly Offered[], choose: (size: Offered) => void) {
    return {
      value: props.pageSize,
      options: sizes.map((size) => ({ value: size, label: label(size) })),
      onValueChange: (chosen: number) => {
        const size = sizes.find((offered) => offered === chosen)
        if (size !== undefined) choose(size)
      },
    }
  }
  return props.pageSizes ? choice(props.pageSizes, props.onPageSizeChange) : choice(PAGE_SIZES, props.onPageSizeChange)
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
  if (held.of !== rows.length) setHeld({ lead: 0, of: rows.length })
  const page = Math.min(Math.floor(held.lead / pageSize) + 1, pageCount(rows.length, pageSize))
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

declare module './components' {
  interface Contract {
    Pagination: PaginationProps
  }
  interface GenericComponents {
    Pagination: PaginationComponent
  }
}
