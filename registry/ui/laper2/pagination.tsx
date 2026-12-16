import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PaginationComponent, PaginationProps } from '../contract/pagination'
import { pageSizeChoice, pagesOf, rowsInView } from '../contract/pagination'
import { composing, useCommittedText } from '../contract/typing'
import { ChevronLeftGlyph, ChevronRightGlyph, DoubleChevronLeftGlyph, DoubleChevronRightGlyph } from './glyphs'
import { Select } from './select'

// The pages of a list, as Laper's Pagination, drawn by styles/laper2/components/pagination.css:
// which rows are shown out of how many, then, where the reader picks it, how many a page holds,
// set off from the count by a short rule, and at the row's far end the way to another page
// (first, previous, a page's number typed in, next, last), joined in one row. Where the row has
// no room for all of it, the way to another page goes under the count.
//
// A list that is all here pages in place (Pagination, the contract's), and offers the choice of
// how many rows a page holds where the app takes it. A list of one page shows the count alone.
// A list read a page at a time, its page in its address, steps by links (PaginationLinks, in
// pagination-links.tsx), drawn by the same steps.

/**
 * What a step to another page is given: its name, the page it goes to, whether there is none
 * that way, its class, one of the joined controls, and what it shows.
 */
export interface StepProps {
  label: string
  page: number
  disabled: boolean
  className: string
  children: React.ReactNode
}

const STEP = 'laper2-pagination-joined laper2-pagination-step'

/**
 * A step that pages in place; faded and still where there is none that way, and still in
 * focus there, so the keys that paged to an end can page back from it.
 */
function ButtonStep({
  label,
  page,
  disabled,
  className,
  children,
  onPage,
}: StepProps & { onPage: (page: number) => void }) {
  return (
    <Button
      aria-label={label}
      title={label}
      disabled={disabled}
      focusableWhenDisabled
      onClick={() => onPage(page)}
      className={className}
    >
      {children}
    </Button>
  )
}

/**
 * The page's number, to be typed over, as Laper's is: digits only, taken on Enter or on
 * leaving, a number past the last page brought back to it, and nothing or 0 put back as it was.
 * What an input method composes is left as it shows until it is committed, and then read as
 * digits, a full-width one (３) as the digit it is. A number longer than the box is cut short
 * with an ellipsis while it is left, and scrolls under the caret while it has the focus.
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
      className="laper2-pagination-joined laper2-pagination-number"
    />
  )
}

/**
 * The joined steps, named `label`: first, previous, the page's number, next, last. Each step is
 * drawn by `step`, a button's or a link's; the typed number is taken by `onPage`.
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
    <nav aria-label={label ?? labels.pagination} className="laper2-pagination-controls">
      {step({
        label: labels.firstPage,
        page: 1,
        disabled: page <= 1,
        className: STEP,
        children: <DoubleChevronLeftGlyph />,
      })}
      {step({
        label: labels.previousPage,
        page: page - 1,
        disabled: page <= 1,
        className: STEP,
        children: <ChevronLeftGlyph />,
      })}
      <PageNumber page={page} last={last} onPage={onPage} />
      {step({
        label: labels.nextPage,
        page: page + 1,
        disabled: page >= last,
        className: STEP,
        children: <ChevronRightGlyph />,
      })}
      {step({
        label: labels.lastPage,
        page: last,
        disabled: page >= last,
        className: STEP,
        children: <DoubleChevronRightGlyph />,
      })}
    </nav>
  )
}

/**
 * The row at the list's foot: which rows are shown out of how many (nothing of a list with no
 * rows, as Laper's says nothing), said politely as the page changes (led by Labels.showing
 * where the language has the word), then, where it is given, `sizeChoice`, set off from the
 * count by a short rule, and `children`, the way to the others, at the row's end. The count is
 * as wide on every page, so the row breaks into lines alike from page to page.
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
  const { page, pageSize, total, sizeChoice, className } = props
  const { from, to } = rowsInView(page, pageSize, total)
  const showing = labels.showing && `${labels.showing} `
  return (
    <div className={clsx('laper2-pagination', className)}>
      {total > 0 && (
        <p
          aria-live="polite"
          aria-atomic="true"
          data-widest={`${showing}${labels.rowsShown(total, total, total)}`}
          className="laper2-pagination-info"
        >
          {showing}
          <span>{labels.rowsShown(from, to, total)}</span>
        </p>
      )}
      {sizeChoice && <div className="laper2-pagination-size">{sizeChoice}</div>}
      {props.children}
    </div>
  )
}

/**
 * The contract's Pagination: the foot of a list shown a page at a time, which pages in place.
 * Where it is given `onPageSizeChange`, the reader chooses how many rows a page holds, in
 * Laper's dropdown select.
 */
export const Pagination: PaginationComponent = <Size extends number>(props: PaginationProps<Size>) => {
  const labels = useLabels()
  const { pageSize, total, onPageChange, className } = props
  const sizeChoice = pageSizeChoice(props, String)
  const { page, last } = pagesOf(props)
  return (
    <PaginationFoot
      page={page}
      pageSize={pageSize}
      total={total}
      className={className}
      sizeChoice={
        sizeChoice && (
          <>
            <span className="laper2-pagination-size-label">{labels.perPage}</span>
            <Select aria-label={labels.pageSize} variant="compact" {...sizeChoice} />
          </>
        )
      }
    >
      {last > 1 && (
        <PaginationSteps
          label={props['aria-label']}
          page={page}
          last={last}
          onPage={onPageChange}
          step={(given) => <ButtonStep {...given} onPage={onPageChange} />}
        />
      )}
    </PaginationFoot>
  )
}
