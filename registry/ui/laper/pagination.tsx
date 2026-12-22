import { Button } from '@base-ui/react/button'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PaginationComponent, PaginationProps } from '../contract/pagination'
import { pageSizeChoice, pagesOf, rowsInView } from '../contract/pagination'
import { composing, useCommittedText } from '../contract/typing'
import { ChevronLeftIcon, ChevronRightIcon, DoubleChevronLeftIcon, DoubleChevronRightIcon } from './icons'
import { Select } from './select'

// The pages of a list, as Laper's Pagination: which rows are shown out of how many, then,
// where the reader picks it, how many a page holds, set off from the count by a short rule,
// and at the row's far end the way to another page (first, previous, a page's number typed in,
// next, last), in one row at the foot of the list, under a line and as far in as the cells
// (list-foot). Laper's row does not wrap; where the list is narrower than the row, ours puts
// the controls under the count (D28).
//
// A list that is all here pages in place (Pagination, the contract's), and offers the choice of
// how many rows a page holds where the app takes it. A list of one page shows the count alone.
// A list read a page at a time, its page in its address, steps by links (PaginationLinks, in
// pagination-links.tsx), drawn by the same steps.

/**
 * One of the controls joined in a row: Laper's, 32px tall on the page's surface, a hairline
 * ring and its shadow-xs, each overlapping the last by its edge, the row's ends rounded. The
 * one the keyboard is on trades its hairline for the focus ring, 2px of the brand at 40%, and
 * is raised over its neighbours, so the ring shows whole.
 */
const JOINED =
  'relative -ml-px h-8 bg-page text-ink shadow-xs ring ring-line first:ml-0 first:rounded-l-lg last:rounded-r-lg focus-visible:z-(--layer-raised) focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none'

/**
 * What a step to another page is given: its name, the page it goes to, whether there is none
 * that way, and what it shows.
 */
export interface StepProps {
  label: string
  page: number
  disabled: boolean
  children: React.ReactNode
}

/**
 * How a step looks, a button's or a link's: one of the joined controls, its glyph centred,
 * lit under the pointer, and faded under the not-allowed cursor where there is no page that
 * way, as both a button and a link say (`aria-disabled`).
 */
export const STEP = `${JOINED} inline-flex min-w-8 cursor-pointer items-center justify-center px-2 transition-colors duration-(--duration-fast) ease-standard not-aria-disabled:hover:bg-hover aria-disabled:cursor-not-allowed aria-disabled:opacity-50`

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
      className={STEP}
    >
      {children}
    </Button>
  )
}

/**
 * The page's number, to be typed over, as Laper's is: digits only, taken on Enter or on
 * leaving, a number past the last page brought back to it, and nothing or 0 put back as it was.
 * What an input method composes is left as it shows until it is committed, and then read as
 * digits, a full-width one (３) as the digit it is. It shows the ring while it has the focus,
 * however it came by it, as a field does. A number longer than the box is cut short with an
 * ellipsis while it is left, and scrolls under the caret while it has the focus.
 */
function PageNumber({ page, last, onPage }: { page: number; last: number; onPage: (page: number) => void }) {
  const labels = useLabels()
  // What is being typed, until it is taken; null while the box shows the page.
  const [typed, setTyped] = useState<string | null>(null)
  const text = useCommittedText(typed ?? String(page), (next) => setTyped(next.normalize('NFKC').replace(/\D/g, '')))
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
      {...text}
      onBlur={take}
      onKeyDown={(event) => {
        if (event.key === 'Enter' && !composing(event)) take()
      }}
      className={`${JOINED} w-12 px-1 text-center text-ellipsis text-caption tabular-nums focus:z-(--layer-raised) focus:ring-2 focus:ring-ring focus:outline-none`}
    />
  )
}

/**
 * The joined steps, named `label`: first, previous, the page's number, next, last, at the row's
 * end, on a line of their own too. Each step is drawn by `step`, a button's or a link's; the
 * typed number is taken by `onPage`.
 */
export function PaginationSteps(props: {
  page: number
  last: number
  onPage: (page: number) => void
  label?: string | undefined
  step: (step: StepProps) => React.ReactNode
}) {
  const labels = useLabels()
  const { page, last, onPage, label, step } = props
  return (
    <nav aria-label={label ?? labels.pagination} className="ml-auto inline-flex items-center">
      {step({ label: labels.firstPage, page: 1, disabled: page <= 1, children: <DoubleChevronLeftIcon /> })}
      {step({ label: labels.previousPage, page: page - 1, disabled: page <= 1, children: <ChevronLeftIcon /> })}
      <PageNumber page={page} last={last} onPage={onPage} />
      {step({ label: labels.nextPage, page: page + 1, disabled: page >= last, children: <ChevronRightIcon /> })}
      {step({ label: labels.lastPage, page: last, disabled: page >= last, children: <DoubleChevronRightIcon /> })}
    </nav>
  )
}

/**
 * The short rule between the count and the choice of how many rows a page holds, in the middle
 * of the gap between them, 16px either side of it: 16px out from the choice, so past the foot's
 * 12px inset. Where the choice starts a line, the rule falls outside the foot, which is clipped
 * 3px out, past the rings of what it holds, so it is drawn only while the two share a line.
 */
const PAGINATION_RULE = <span aria-hidden="true" className="absolute right-full mr-4 h-6 border-l border-line" />

/**
 * The row at the list's foot: which rows are shown out of how many, said politely as the page
 * changes (led by Labels.showing where the language has the word), then, where it is given,
 * `sizeChoice`, set off from the count by a short rule, and `children`, the way to the others.
 * It is one line wherever all of it fits; where it does not, the count has a line of its own
 * and the rest goes under it (D28, D103). What it holds is as wide on every page, so it breaks
 * into lines alike from page to page.
 */
export function PaginationFoot(props: {
  page: number
  pageSize: number
  total: number
  sizeChoice?: React.ReactNode | undefined
  className?: string | undefined
  children?: React.ReactNode | undefined
}) {
  const labels = useLabels()
  const { page, pageSize, total, sizeChoice, className = '' } = props
  const { from, to } = rowsInView(page, pageSize, total)
  const showing = labels.showing && `${labels.showing} `
  return (
    <div
      className={`list-foot flex flex-wrap items-center justify-between gap-y-3 [clip-path:inset(--spacing(-2)_-3px)] ${sizeChoice ? 'gap-x-[calc(--spacing(8)+1px)]' : 'gap-x-2'} ${className}`}
    >
      {/* As wide as the count is at its longest (its figures all one width), so what follows it does not move from page to page. */}
      <p
        aria-live="polite"
        aria-atomic="true"
        data-widest={`${showing}${labels.rowsShown(total, total, total)}`}
        className="held-width-normal text-caption text-ink-2 tabular-nums"
      >
        {showing}
        <span>{labels.rowsShown(from, to, total)}</span>
      </p>
      {sizeChoice ? (
        // The choice and the way to the others, kept together: beside the count where both fit, under it where not; the choice at the start, the steps at the end.
        <div className="flex grow flex-wrap items-center justify-between gap-x-2 gap-y-3">
          <div className="relative flex items-center gap-2">
            {PAGINATION_RULE}
            {sizeChoice}
          </div>
          {props.children}
        </div>
      ) : (
        props.children
      )}
    </div>
  )
}

/**
 * The contract's Pagination: the foot of a list shown a page at a time, which pages in place.
 * Where it is given `onPageSizeChange`, the reader chooses how many rows a page holds.
 */
export const Pagination: PaginationComponent = <Size extends number>(props: PaginationProps<Size>) => {
  const labels = useLabels()
  const { pageSize, total, onPageChange, className } = props
  const sizeChoice = pageSizeChoice(props, String)
  const { page, last } = pagesOf(props)
  const steps = last > 1 && (
    <PaginationSteps
      label={props['aria-label']}
      page={page}
      last={last}
      onPage={onPageChange}
      step={(given) => <ButtonStep {...given} onPage={onPageChange} />}
    />
  )
  return (
    <PaginationFoot
      page={page}
      pageSize={pageSize}
      total={total}
      className={className}
      sizeChoice={
        sizeChoice && (
          <>
            <span className="text-caption text-ink-2">{labels.perPage}</span>
            <Select aria-label={labels.pageSize} variant="compact" {...sizeChoice} />
          </>
        )
      }
    >
      {steps}
    </PaginationFoot>
  )
}
