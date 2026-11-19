import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'

import { useLabels } from '../contract/labels'
import { pageCount, rowsInView } from '../contract/pagination'
import type { PaginationLinksProps } from '../contract/pagination-links'
import { StepLink } from '../contract/pagination-links'
import { JUMP, shownPages } from './pagination'

// The contract's PaginationLinks: wren's Pagination (pagination.tsx, styles/wren/components/
// pagination.css) with each of its steps a link to its page, the page in view filled.

export function PaginationLinks(props: PaginationLinksProps) {
  const { page, total, pageSize, className } = props
  const labels = useLabels()
  const last = pageCount(total, pageSize)
  const { from, to } = rowsInView(page, pageSize, total)

  return (
    <div className={clsx('wren-pagination', className)}>
      <span aria-live="polite" aria-atomic="true" className="wren-pagination-total">
        {labels.rowsShown(from, to, total)}
      </span>
      {last > 1 && (
        <nav aria-label={props['aria-label'] ?? labels.pagination} className="wren-pagination-steps">
          <StepLink
            links={props}
            page={page - 1}
            disabled={page <= 1}
            aria-label={labels.previousPage}
            className="wren-pagination-item"
          >
            <ChevronLeft aria-hidden="true" size={16} />
          </StepLink>
          {shownPages(page, last).map((at) => {
            if (at === 'back' || at === 'on') {
              const Chevrons = at === 'back' ? ChevronsLeft : ChevronsRight
              return (
                <StepLink
                  key={at}
                  links={props}
                  page={at === 'back' ? Math.max(1, page - JUMP) : Math.min(last, page + JUMP)}
                  aria-label={at === 'back' ? labels.previousPages(JUMP) : labels.nextPages(JUMP)}
                  className="wren-pagination-item wren-pagination-jump"
                >
                  <span aria-hidden="true" className="wren-pagination-dots">
                    •••
                  </span>
                  <Chevrons aria-hidden="true" size={14} />
                </StepLink>
              )
            }
            return (
              <StepLink
                key={at}
                links={props}
                page={at}
                current={at === page}
                aria-label={labels.page(at)}
                className={clsx('wren-pagination-item', at === page && 'wren-pagination-current')}
              >
                {at}
              </StepLink>
            )
          })}
          <StepLink
            links={props}
            page={page + 1}
            disabled={page >= last}
            aria-label={labels.nextPage}
            className="wren-pagination-item"
          >
            <ChevronRight aria-hidden="true" size={16} />
          </StepLink>
        </nav>
      )}
    </div>
  )
}
