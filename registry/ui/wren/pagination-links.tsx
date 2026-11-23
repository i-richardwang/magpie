import { pageCount } from '../contract/pagination'
import type { PaginationLinksProps } from '../contract/pagination-links'
import { StepLink } from '../contract/pagination-links'
import { PaginationFoot, PaginationSteps } from './pagination'

// The contract's PaginationLinks: wren's Pagination (pagination.tsx, styles/wren/components/
// pagination.css) with each of its steps a link to its page, the page in view filled.

export function PaginationLinks(props: PaginationLinksProps) {
  const { page, total, pageSize, className } = props
  const last = pageCount(total, pageSize)

  return (
    <PaginationFoot page={page} pageSize={pageSize} total={total} className={className}>
      {last > 1 && (
        <PaginationSteps
          label={props['aria-label']}
          page={page}
          last={last}
          step={(given) => (
            <StepLink
              links={props}
              page={given.page}
              disabled={given.disabled}
              current={given.current}
              aria-label={given.label}
              className={given.className}
            >
              {given.children}
            </StepLink>
          )}
        />
      )}
    </PaginationFoot>
  )
}
