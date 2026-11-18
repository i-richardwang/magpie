import type { LinkProps } from '@tanstack/react-router'
import { Link, useNavigate } from '@tanstack/react-router'

import { pageCount } from '../contract/pagination'
import type { StepProps } from './pagination'
import { PaginationFoot, PaginationSteps, STEP } from './pagination'

// The pages of a list read a page at a time, its page kept in the URL's `page`, the first left
// out: Laper's Pagination as its links. Each step is a link, so it opens its page at the top,
// as any link opens a page, and in a new tab when asked to. It needs the app's router, so it
// is a file of its own, and the contract's Pagination beside it needs none.

/** What a link's address holds, as the app's router types it. */
type Search = NonNullable<LinkProps['search']>

/**
 * The list's address at `page`: what the address holds, with the page, the first left out. It
 * is cast to the router's own type, which only an app's routes can spell out.
 */
const at = (page: number) =>
  ((held: Record<string, unknown>) => ({ ...held, page: page === 1 ? undefined : page })) as Search

/** A step that is a link to its page; faded and still where there is none that way. */
function LinkStep({ label, page, disabled, children }: StepProps) {
  return (
    <Link to="." search={at(page)} disabled={disabled} aria-label={label} title={label} className={STEP}>
      {children}
    </Link>
  )
}

/**
 * The foot of a list read a page at a time, its page in the URL: `total` rows, `pageSize` to a
 * page, `page` from 1. Each step is a link to the list's address at that page, keeping what
 * else the address holds. A list of one page has no foot.
 */
export function PaginationLinks({ page, pageSize, total }: { page: number; pageSize: number; total: number }) {
  const navigate = useNavigate()
  if (total <= pageSize) return null
  return (
    <PaginationFoot page={page} pageSize={pageSize} total={total}>
      <PaginationSteps
        page={page}
        last={pageCount(total, pageSize)}
        onPage={(asked) => void navigate({ to: '.', search: at(asked) })}
        step={(given) => <LinkStep {...given} />}
      />
    </PaginationFoot>
  )
}
