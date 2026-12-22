import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'

import { useLabels } from '../contract/labels'
import type { PaginationComponent, PaginationProps } from '../contract/pagination'
import { pageSizeChoice, pagesOf, rowsInView } from '../contract/pagination'
import { ChevronLeftGlyph, ChevronRightGlyph } from './glyphs'
import { Select } from './select'
import { Tooltip } from './tooltip'

// The pages of a list, drawn by styles/cromma/components/pagination.css as CrommaCode's usage page
// steps through its days: which rows are shown out of how many, then, where the reader picks it,
// how many a page holds, and at the row's end the page in view out of how many there are, and a
// bare chevron to either side of it, named in a tooltip.
//
// A list that is all here pages in place (Pagination). A list read a page at a time, its page in
// its address, steps by links (PaginationLinks, in pagination-links.tsx), drawn by the same row.

/**
 * The row at the list's foot. The count is said politely as the page changes. `step` draws the way
 * to `page`, a button's or a link's, as an element that takes a tooltip's props; on a single page
 * there is none.
 */
export function PaginationRow(props: {
  page: number
  pageSize: number
  total: number
  label: string | undefined
  className: string | undefined
  sizeChoice?: React.ReactNode | undefined
  step: (step: { page: number; disabled: boolean; look: StepLook }) => React.ReactElement<Record<string, unknown>>
}) {
  const labels = useLabels()
  const { pageSize, total, label, className, sizeChoice, step } = props
  const { page, last } = pagesOf(props)
  const { from, to } = rowsInView(page, pageSize, total)
  const way = (to: number, name: string, glyph: React.ReactNode) => (
    <Tooltip content={name}>
      {step({
        page: to,
        disabled: to < 1 || to > last,
        look: { 'aria-label': name, className: 'cromma-pagination-step', children: glyph },
      })}
    </Tooltip>
  )
  return (
    <div className={clsx('cromma-pagination', className)}>
      <span
        aria-live="polite"
        aria-atomic="true"
        data-widest={labels.rowsShown(total, total, total)}
        className="cromma-pagination-figures"
      >
        <span>{labels.rowsShown(from, to, total)}</span>
      </span>
      {sizeChoice}
      {last > 1 && (
        <nav aria-label={label ?? labels.pagination} className="cromma-pagination-steps">
          <span data-widest={`${last} / ${last}`} className="cromma-pagination-figures">
            <span aria-current="page" className="cromma-pagination-page">
              {page}
            </span>
            {` / ${last}`}
          </span>
          {way(page - 1, labels.previousPage, <ChevronLeftGlyph />)}
          {way(page + 1, labels.nextPage, <ChevronRightGlyph />)}
        </nav>
      )}
    </div>
  )
}

/** What every step is drawn with, a button or a link: its name, its class and its chevron. */
export interface StepLook {
  'aria-label': string
  className: string
  children: React.ReactNode
}

/**
 * The contract's Pagination: the foot of a list shown a page at a time, which pages in place. A
 * step with nowhere to go keeps the focus it has, so the keys that paged to an end can page back
 * from it. Where it is given `onPageSizeChange`, the reader chooses how many rows a page holds.
 */
export const Pagination: PaginationComponent = <Size extends number>(props: PaginationProps<Size>) => {
  const labels = useLabels()
  const { page, pageSize, total, onPageChange, className } = props
  const sizeChoice = pageSizeChoice(props, labels.pageSizeOption)
  return (
    <PaginationRow
      page={page}
      pageSize={pageSize}
      total={total}
      label={props['aria-label']}
      className={className}
      sizeChoice={sizeChoice && <Select aria-label={labels.pageSize} variant="quiet" {...sizeChoice} />}
      step={({ page: to, disabled, look }) => (
        <Button {...look} disabled={disabled} focusableWhenDisabled onClick={() => onPageChange(to)} />
      )}
    />
  )
}
