import { Button } from '@base-ui/react/button'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PageSize, PaginationProps } from '../contract/pagination'
import { PAGE_SIZES, pageCount, rowsInView } from '../contract/pagination'
import { ChevronLeftIcon, ChevronRightIcon, DoubleChevronLeftIcon, DoubleChevronRightIcon } from './icons'
import { Select } from './select'

// The pages of a list, as Laper's Pagination: which rows are shown out of how many, then,
// where the reader picks it, how many a page holds, set off from the count by a short rule,
// and at the row's far end the way to another page (first, previous, a page's number typed in,
// next, last), in one row at the foot of the list (px-3 py-3, the cells' own inset), under a
// line. Laper's row does not wrap; where the list is narrower than the row, ours puts the
// controls under the count (D28).
//
// A list that is all here pages in place (Pagination, the contract's), and offers the choice of
// how many rows a page holds where the app takes it. A list of one page shows the count alone.
// A list read a page at a time, its page in the URL, steps by links (PaginationLinks, in
// pagination-links.tsx, which needs the app's router; this file needs none).

/** How many rows a page may hold: Laper's sizes, which are the contract's, the first the one a list opens on. */
export { PAGE_SIZES, type PageSize }

/**
 * One of the controls joined in a row: Laper's, 32px tall on the page's surface, a hairline
 * ring and its shadow-xs, each overlapping the last by its edge, the row's ends rounded. The
 * one the keyboard is on trades its hairline for the focus ring, 2px of the brand at 40%, and
 * is raised over its neighbours, so the ring shows whole.
 */
const JOINED =
  'relative -ml-px h-8 bg-page text-ink shadow-xs ring ring-line first:ml-0 first:rounded-l-lg last:rounded-r-lg focus-visible:z-10 focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:outline-none'

/** What a step to another page is given: its name, the page it goes to, and whether there is none that way. */
export interface StepProps {
  label: string
  page: number
  disabled: boolean
  children: React.ReactNode
}

/** How a step looks, a button's or a link's: one of the joined controls, its glyph centred. */
export const STEP = `${JOINED} inline-flex min-w-8 cursor-pointer items-center justify-center px-2 transition-colors duration-(--duration-fast) ease-standard`

/**
 * A step that pages in place; faded and still where there is none that way, and still in
 * focus there, so the keys that paged to an end can page back from it.
 */
function ButtonStep({ label, page, disabled, children, onPage }: StepProps & { onPage: (page: number) => void }) {
  return (
    <Button
      aria-label={label}
      title={label}
      disabled={disabled}
      focusableWhenDisabled
      onClick={() => onPage(page)}
      className={`${STEP} not-data-disabled:hover:bg-hover data-disabled:cursor-not-allowed data-disabled:opacity-50`}
    >
      {children}
    </Button>
  )
}

/**
 * The page's number, to be typed over, as Laper's is: digits only, taken on Enter or on
 * leaving, a number past the last page brought back to it, and nothing or 0 put back as it was.
 * It shows the ring while it has the focus, however it came by it, as a field does.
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
      className={`${JOINED} w-12 px-1 text-center text-caption tabular-nums focus:z-10 focus:ring-2 focus:ring-brand/40 focus:outline-none`}
    />
  )
}

/**
 * The joined steps, named `label`: first, previous, the page's number, next, last. Each step is
 * drawn by `step`, a button that pages in place unless given another; the typed number is
 * taken by `onPage`.
 */
export function PaginationSteps(props: {
  page: number
  last: number
  onPage: (page: number) => void
  label?: string
  step?: (step: StepProps) => React.ReactNode
}) {
  const labels = useLabels()
  const { page, last, onPage, label } = props
  const step = props.step ?? ((given: StepProps) => <ButtonStep {...given} onPage={onPage} />)
  return (
    <nav aria-label={label ?? labels.pagination} className="inline-flex items-center">
      {step({ label: labels.firstPage, page: 1, disabled: page <= 1, children: <DoubleChevronLeftIcon /> })}
      {step({ label: labels.previousPage, page: page - 1, disabled: page <= 1, children: <ChevronLeftIcon /> })}
      <PageNumber page={page} last={last} onPage={onPage} />
      {step({ label: labels.nextPage, page: page + 1, disabled: page >= last, children: <ChevronRightIcon /> })}
      {step({ label: labels.lastPage, page: last, disabled: page >= last, children: <DoubleChevronRightIcon /> })}
    </nav>
  )
}

/** The short rule between the count and the choice of how many rows a page holds. */
const PAGINATION_RULE = <span aria-hidden="true" className="mx-2 h-6 border-l border-line" />

/**
 * The row at the list's foot: which rows are shown out of how many, said politely as the page
 * changes (led by Labels.showing where the language has the word), then `children`, the way
 * to the others.
 */
export function PaginationFoot(props: {
  page: number
  pageSize: number
  total: number
  className?: string
  children?: React.ReactNode
}) {
  const labels = useLabels()
  const { page, pageSize, total, className = '' } = props
  const { from, to } = rowsInView(page, pageSize, total)
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-line px-3 py-3 ${className}`}
    >
      <p aria-live="polite" aria-atomic="true" className="text-caption text-ink-2 tabular-nums">
        {labels.showing && `${labels.showing} `}
        <span>{labels.rowsShown(from, to, total)}</span>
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
  const last = pageCount(total, pageSize)
  const steps = last > 1 && (
    <PaginationSteps label={props['aria-label']} page={page} last={last} onPage={onPageChange} />
  )
  if (!onPageSizeChange) {
    return (
      <PaginationFoot page={page} pageSize={pageSize} total={total} className={className}>
        {steps}
      </PaginationFoot>
    )
  }
  return (
    <PaginationFoot page={page} pageSize={pageSize} total={total} className={className}>
      <div className="mr-auto flex items-center gap-2">
        {PAGINATION_RULE}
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
      </div>
      {steps}
    </PaginationFoot>
  )
}
