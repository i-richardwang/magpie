import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { PageSize, PaginationProps } from '../contract/pagination'
import { PAGE_SIZES, pageCount, rowsInView } from '../contract/pagination'
import { Select } from './select'

// The way between a list's pages, drawn by styles/wren/components/pagination.css: at the list's
// foot, which rows are in view out of how many, then the page buttons, the step back, the
// first and last pages, the pages around the one in view with a jump of five pages where pages
// are left out, and the step forward. The page in view is filled. Given `onPageSizeChange`, a
// choice of how many rows a page holds follows the buttons. A list of one page shows no
// buttons, only the count, and that choice.

/** How many pages a jump over a run left out skips. */
const JUMP = 5

/**
 * The pages to show: the ends, and two on each side of `page`. A run left out is `back` before
 * the page in view and `on` after it, for the jump drawn in its place.
 */
function shownPages(page: number, last: number): (number | 'back' | 'on')[] {
  const shown = new Set([1, last])
  for (let near = page - 2; near <= page + 2; near += 1) {
    if (near > 1 && near < last) shown.add(near)
  }
  const sorted = [...shown].sort((a, b) => a - b)
  return sorted.flatMap((at, index) => {
    const before = sorted[index - 1]
    if (before === undefined || at - before === 1) return [at]
    return [at <= page ? 'back' : 'on', at]
  })
}

export function Pagination<Size extends number = PageSize>(props: PaginationProps<Size>) {
  const { page, onPageChange, total, pageSize, onPageSizeChange, pageSizes, className } = props
  const labels = useLabels()
  const last = pageCount(total, pageSize)
  const { from, to } = rowsInView(page, pageSize, total)
  // The app's sizes, or the default ones, which a list that gives none holds as its `Size`.
  const sizes = (pageSizes ?? PAGE_SIZES) as readonly Size[]

  return (
    <div className={clsx('wren-pagination', className)}>
      <span aria-live="polite" aria-atomic="true" className="wren-pagination-total">
        {labels.rowsShown(from, to, total)}
      </span>
      {last > 1 && (
        <nav aria-label={props['aria-label'] ?? labels.pagination} className="wren-pagination-steps">
          {/* A step with nowhere to go keeps the focus it has, so the keys that paged to an end can page back. */}
          <Button
            aria-label={labels.previousPage}
            disabled={page <= 1}
            focusableWhenDisabled
            onClick={() => onPageChange(page - 1)}
            className="wren-pagination-item"
          >
            <ChevronLeft aria-hidden="true" size={16} />
          </Button>
          {shownPages(page, last).map((at) => {
            if (at === 'back' || at === 'on') {
              const to = at === 'back' ? Math.max(1, page - JUMP) : Math.min(last, page + JUMP)
              const Chevrons = at === 'back' ? ChevronsLeft : ChevronsRight
              return (
                <Button
                  key={at}
                  aria-label={at === 'back' ? labels.previousPages(JUMP) : labels.nextPages(JUMP)}
                  onClick={() => onPageChange(to)}
                  className="wren-pagination-item wren-pagination-jump"
                >
                  <span aria-hidden="true" className="wren-pagination-dots">
                    •••
                  </span>
                  <Chevrons aria-hidden="true" size={14} />
                </Button>
              )
            }
            return (
              <Button
                key={at}
                aria-label={labels.page(at)}
                aria-current={at === page ? 'page' : undefined}
                onClick={() => {
                  if (at !== page) onPageChange(at)
                }}
                className={clsx('wren-pagination-item', at === page && 'wren-pagination-current')}
              >
                {at}
              </Button>
            )
          })}
          <Button
            aria-label={labels.nextPage}
            disabled={page >= last}
            focusableWhenDisabled
            onClick={() => onPageChange(page + 1)}
            className="wren-pagination-item"
          >
            <ChevronRight aria-hidden="true" size={16} />
          </Button>
        </nav>
      )}
      {onPageSizeChange && (
        <Select
          aria-label={labels.pageSize}
          value={String(pageSize)}
          options={sizes.map((size) => ({ value: String(size), label: labels.pageSizeOption(size) }))}
          onValueChange={(chosen) => {
            const size = sizes.find((offered) => String(offered) === chosen)
            if (size !== undefined) onPageSizeChange(size)
          }}
          className="wren-pagination-size"
        />
      )}
    </div>
  )
}
