import { useEffect, useRef, useState } from 'react'

import { pagesOf } from '../contract/pagination'
import type { PaginationLinksProps } from '../contract/pagination-links'
import { StepLink } from '../contract/pagination-links'
import { PaginationFoot, PaginationSteps } from './pagination'

// The contract's PaginationLinks, as Laper's Pagination with its steps as links (pagination.tsx
// draws both, styles/laper2/components/pagination.css): which rows are shown out of how many,
// then first, previous, the page's number typed in, next and last. The page typed is followed
// by its link, as a step's press follows its own, so a router's link opens it as the router
// would.

export function PaginationLinks(props: PaginationLinksProps) {
  const { pageSize, total, className } = props
  const { page, last } = pagesOf(props)
  // The page typed in, until its link has been followed.
  const [asked, setAsked] = useState<number | null>(null)
  const follow = useRef<HTMLAnchorElement>(null)
  useEffect(() => {
    if (asked === null) return
    follow.current?.click()
    setAsked(null)
  }, [asked])
  return (
    <PaginationFoot page={page} pageSize={pageSize} total={total} className={className}>
      {last > 1 && (
        <PaginationSteps
          label={props['aria-label']}
          page={page}
          last={last}
          onPage={setAsked}
          step={(given) => (
            <StepLink
              links={props}
              page={given.page}
              disabled={given.disabled}
              aria-label={given.label}
              title={given.label}
              className={given.className}
            >
              {given.children}
            </StepLink>
          )}
        />
      )}
      {asked !== null && <StepLink links={props} page={asked} ref={follow} hidden tabIndex={-1} aria-hidden="true" />}
    </PaginationFoot>
  )
}
