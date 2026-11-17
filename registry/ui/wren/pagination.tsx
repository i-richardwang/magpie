import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { PageSize, PaginationProps } from '../contract/pagination'
import { PAGE_SIZES } from '../contract/pagination'
import { Select } from './select'

// The way between a list's pages, drawn by styles/wren/components/pagination.css: small page
// buttons at the list's foot, the step back, the first and last pages, the pages around the
// one in view with a gap where pages are left out, and the step forward. The page in view is
// outlined in the brand's colour. Given `onPageSizeChange`, a choice of how many rows a page
// holds follows the buttons. A list of one page shows no buttons, only that choice.

/**
 * The pages to show: the ends, and two on each side of `page`. A run left out is a string
 * naming the page it follows, which keys the gap drawn in its place.
 */
function shownPages(page: number, last: number): (number | string)[] {
  const shown = new Set([1, last])
  for (let near = page - 2; near <= page + 2; near += 1) {
    if (near > 1 && near < last) shown.add(near)
  }
  const sorted = [...shown].sort((a, b) => a - b)
  return sorted.flatMap((at, index) => {
    const before = sorted[index - 1]
    return before !== undefined && at - before > 1 ? [`after-${before}`, at] : [at]
  })
}

export function Pagination<Size extends number = PageSize>(props: PaginationProps<Size>) {
  const { page, onPageChange, total, pageSize, onPageSizeChange, pageSizes, className } = props
  const labels = useLabels()
  const last = Math.max(1, Math.ceil(total / pageSize))
  // The app's sizes, or the default ones, which a list that gives none holds as its `Size`.
  const sizes = (pageSizes ?? PAGE_SIZES) as readonly Size[]

  return (
    <nav aria-label={props['aria-label'] ?? labels.pagination} className={clsx('wren-pagination', className)}>
      {last > 1 && (
        <>
          {/* A step with nowhere to go keeps the focus it has, so the keys that paged to an end can page back. */}
          <Button
            aria-label={labels.previousPage}
            disabled={page <= 1}
            focusableWhenDisabled
            onClick={() => onPageChange(page - 1)}
            className="wren-pagination-item"
          >
            <ChevronLeft aria-hidden="true" size={14} />
          </Button>
          {shownPages(page, last).map((at) =>
            typeof at === 'string' ? (
              <span key={at} aria-hidden="true" className="wren-pagination-gap">
                …
              </span>
            ) : (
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
            ),
          )}
          <Button
            aria-label={labels.nextPage}
            disabled={page >= last}
            focusableWhenDisabled
            onClick={() => onPageChange(page + 1)}
            className="wren-pagination-item"
          >
            <ChevronRight aria-hidden="true" size={14} />
          </Button>
        </>
      )}
      {onPageSizeChange && (
        <Select
          aria-label={labels.pageSize}
          size="sm"
          value={String(pageSize)}
          options={sizes.map((size) => ({ value: String(size), label: labels.pageSizeOption(size) }))}
          onValueChange={(chosen) => {
            const size = sizes.find((offered) => String(offered) === chosen)
            if (size !== undefined) onPageSizeChange(size)
          }}
          className="wren-pagination-size"
        />
      )}
    </nav>
  )
}
