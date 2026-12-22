import type { PaginationLinksProps } from '../contract/pagination-links'
import { StepLink } from '../contract/pagination-links'
import { PaginationRow } from './pagination'

/** The contract's PaginationLinks: Pagination's row (pagination.tsx), its steps links. */
export function PaginationLinks(props: PaginationLinksProps) {
  const { page, pageSize, total, className } = props
  return (
    <PaginationRow
      page={page}
      pageSize={pageSize}
      total={total}
      label={props['aria-label']}
      className={className}
      step={({ page: to, disabled, look }) => <StepLink links={props} page={to} disabled={disabled} {...look} />}
    />
  )
}
