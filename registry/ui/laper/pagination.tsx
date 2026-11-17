import { Button } from '@base-ui/react/button'
import type { LinkProps } from '@tanstack/react-router'
import { Link, useNavigate } from '@tanstack/react-router'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PageSize, PaginationProps } from '../contract/pagination'
import { PAGE_SIZES } from '../contract/pagination'
import { ChevronLeftIcon, ChevronRightIcon, DoubleChevronLeftIcon, DoubleChevronRightIcon } from './icons'
import { Select } from './select'

// The pages of a list, as Laper's Pagination: which rows are shown out of how many, and the way
// to another page (first, previous, a page's number typed in, next, last), in one row at the
// foot of the card (px-6 py-3), under a line. Laper's row does not wrap; where the card is
// narrower than the row, ours puts the controls under the count (D28).
//
// A list that is all here pages in place (Pagination, the contract's), and offers the choice of
// how many rows a page holds where the app takes it. A list read a page at a time keeps its
// page in the URL's `page`, the first left out (PaginationLinks), so a step is a link: it opens
// its page at the top, as any link opens a page, and in a new tab when asked to.

/** How many rows a page may hold: Laper's sizes, which are the contract's, the first the one a list opens on. */
export { PAGE_SIZES, type PageSize }

/**
 * One of the controls joined in a row: Laper's, 32px tall on the page's surface, a hairline
 * ring and its shadow-xs, each overlapping the last by its edge, the row's ends rounded. The
 * one in focus is raised over its neighbours, so its ring shows whole.
 */
const JOINED =
  'relative -ml-px h-8 bg-page text-ink shadow-xs ring ring-line first:ml-0 first:rounded-l-lg last:rounded-r-lg focus-visible:z-10'

/** How a list takes a step: in place, or, `linked`, by opening the page's address. */
interface Paging {
  onPage: (page: number) => void
  linked?: boolean
}

/**
 * The list's address at `page`: what the address holds, with the page, the first left out. It
 * is cast to the router's own type, which only an app's routes can spell out.
 */
const at = (page: number) =>
  ((held: Record<string, unknown>) => ({ ...held, page: page === 1 ? undefined : page })) as LinkProps['search']

const STEP = `${JOINED} inline-flex min-w-8 cursor-pointer items-center justify-center px-2 transition-colors duration-(--duration-fast) ease-standard`

/**
 * A step to another page; faded and still where there is none that way, and still in focus
 * there, so the keys that paged to an end can page back from it.
 */
function Step(props: Paging & { label: string; page: number; disabled: boolean; children: React.ReactNode }) {
  const { label, page, disabled, children } = props
  if (props.linked) {
    return (
      <Link
        to="."
        search={at(page)}
        disabled={disabled}
        aria-label={label}
        title={label}
        className={`${STEP} not-aria-disabled:hover:bg-hover aria-disabled:cursor-not-allowed aria-disabled:opacity-50`}
      >
        {children}
      </Link>
    )
  }
  return (
    <Button
      aria-label={label}
      title={label}
      disabled={disabled}
      focusableWhenDisabled
      onClick={() => props.onPage(page)}
      className={`${STEP} not-data-disabled:hover:bg-hover data-disabled:cursor-not-allowed data-disabled:opacity-50`}
    >
      {children}
    </Button>
  )
}

/**
 * The page's number, to be typed over, as Laper's is: digits only, taken on Enter or on
 * leaving, a number past the last page brought back to it, and nothing or 0 put back as it was.
 */
function PageNumber({ page, last, onPage }: { page: number; last: number; onPage: (page: number) => void }) {
  const labels = useLabels()
  // What is being typed, until it is taken; null while the box shows the page.
  const [typed, setTyped] = useState<string | null>(null)
  const take = () => {
    if (typed === null) return
    const asked = Math.min(Number(typed) || page, last)
    if (asked !== page) onPage(asked)
    setTyped(null)
  }
  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label={labels.pageNumber}
      aria-current="page"
      value={typed ?? page}
      onChange={(event) => setTyped(event.target.value.replace(/\D/g, ''))}
      onBlur={take}
      onKeyDown={(event) => {
        if (event.key === 'Enter') take()
      }}
      className={`${JOINED} w-12 px-1 text-center text-caption tabular-nums`}
    />
  )
}

/** The joined steps, named `label`: first, previous, the page's number, next, last. */
function Steps({ page, last, label, ...paging }: Paging & { page: number; last: number; label?: string }) {
  const labels = useLabels()
  return (
    <nav aria-label={label ?? labels.pagination} className="inline-flex items-center">
      <Step {...paging} label={labels.firstPage} page={1} disabled={page <= 1}>
        <DoubleChevronLeftIcon />
      </Step>
      <Step {...paging} label={labels.previousPage} page={page - 1} disabled={page <= 1}>
        <ChevronLeftIcon />
      </Step>
      <PageNumber page={page} last={last} onPage={paging.onPage} />
      <Step {...paging} label={labels.nextPage} page={page + 1} disabled={page >= last}>
        <ChevronRightIcon />
      </Step>
      <Step {...paging} label={labels.lastPage} page={last} disabled={page >= last}>
        <DoubleChevronRightIcon />
      </Step>
    </nav>
  )
}

/** The row at the card's foot: which rows are shown out of how many, then `children`, the way to the others. */
function Foot(props: { page: number; pageSize: number; total: number; className?: string; children: React.ReactNode }) {
  const labels = useLabels()
  const { page, pageSize, total, className = '' } = props
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-line px-6 py-3 ${className}`}
    >
      <p aria-live="polite" aria-atomic="true" className="text-caption text-ink-2 tabular-nums">
        {labels.rowsShown((page - 1) * pageSize + 1, Math.min(page * pageSize, total), total)}
      </p>
      {props.children}
    </div>
  )
}

/**
 * The contract's Pagination: the foot of a list shown a page at a time, which pages in place.
 * Where it is given `onPageSizeChange`, the reader chooses how many rows a page holds.
 */
export function Pagination<Size extends number = PageSize>(props: PaginationProps<Size>) {
  const labels = useLabels()
  const { page, pageSize, total, onPageChange, onPageSizeChange, pageSizes, className } = props
  // The app's sizes, or the default ones, which a list that gives none holds as its `Size`.
  const sizes = (pageSizes ?? PAGE_SIZES) as readonly Size[]
  const steps = (
    <Steps
      label={props['aria-label']}
      page={page}
      last={Math.max(1, Math.ceil(total / pageSize))}
      onPage={onPageChange}
    />
  )
  return (
    <Foot page={page} pageSize={pageSize} total={total} className={className}>
      {onPageSizeChange ? (
        <div className="flex items-center gap-2">
          <span className="text-caption text-ink-2">{labels.perPage}</span>
          <Select
            aria-label={labels.pageSize}
            variant="compact"
            value={String(pageSize)}
            options={sizes.map((size) => ({ value: String(size), label: String(size) }))}
            onValueChange={(chosen) => {
              const size = sizes.find((offered) => String(offered) === chosen)
              if (size !== undefined) onPageSizeChange(size)
            }}
          />
          <span aria-hidden="true" className="mx-2 h-6 border-l border-line" />
          {steps}
        </div>
      ) : (
        steps
      )}
    </Foot>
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
    <Foot page={page} pageSize={pageSize} total={total}>
      <Steps
        linked
        page={page}
        last={Math.ceil(total / pageSize)}
        onPage={(asked) => void navigate({ to: '.', search: at(asked) })}
      />
    </Foot>
  )
}
