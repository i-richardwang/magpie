import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Fragment } from 'react'

import { useLabels } from '../contract/labels'
import type { PageSize, PaginationProps } from '../contract/pagination'
import { pageCount, pageSizeChoice, rowsInView } from '../contract/pagination'
import { Select } from './select'

// The way between a list's pages, drawn by styles/wren/components/pagination.css: at the list's
// foot, which rows are in view out of how many, then the page buttons, the step back, the
// first and last pages, the pages around the one in view with a jump of five pages where pages
// are left out, and the step forward. The page in view is filled. Given `onPageSizeChange`, a
// choice of how many rows a page holds follows the buttons. A list of one page shows no
// buttons, only the count, and that choice. PaginationLinks (pagination-links.tsx) draws the
// same foot and steps, each step a link.

/** How many pages a jump over a run left out skips. */
const JUMP = 5

/**
 * The pages to show: the ends, and two on each side of `page`. A run left out is `back` before
 * the page in view and `on` after it, for the jump drawn in its place.
 */
function shownPages(page: number, last: number): (number | 'back' | 'on')[] {
  const shown = new Set([1, last])
  for (let near = page - 2; near <= page + 2; near += 1) {
    if (near > 1 && near < last) shown.add(near)
  }
  const sorted = [...shown].sort((a, b) => a - b)
  return sorted.flatMap((at, index) => {
    const before = sorted[index - 1]
    if (before === undefined || at - before === 1) return [at]
    return [at <= page ? 'back' : 'on', at]
  })
}

/**
 * What a step to another page is given: its name, the page it goes to, whether there is none
 * that way (a step back or forward at an end), whether it is the page in view, its class, and
 * what it shows.
 */
export interface StepProps {
  label: string
  page: number
  disabled: boolean
  current: boolean
  className: string
  children: React.ReactNode
}

/**
 * The steps, named `label`: back, the pages shown with a jump where a run is left out, and
 * forward, each drawn by `step`, a button's or a link's.
 */
export function PaginationSteps(props: {
  page: number
  last: number
  label?: string | undefined
  step: (step: StepProps) => React.ReactNode
}) {
  const labels = useLabels()
  const { page, last, label, step } = props
  return (
    <nav aria-label={label ?? labels.pagination} className="wren-pagination-steps">
      {step({
        label: labels.previousPage,
        page: page - 1,
        disabled: page <= 1,
        current: false,
        className: 'wren-pagination-item',
        children: <ChevronLeft aria-hidden="true" size={16} />,
      })}
      {shownPages(page, last).map((at) => {
        if (at === 'back' || at === 'on') {
          const Chevrons = at === 'back' ? ChevronsLeft : ChevronsRight
          return (
            <Fragment key={at}>
              {step({
                label: at === 'back' ? labels.previousPages(JUMP) : labels.nextPages(JUMP),
                page: at === 'back' ? Math.max(1, page - JUMP) : Math.min(last, page + JUMP),
                disabled: false,
                current: false,
                className: 'wren-pagination-item wren-pagination-jump',
                children: (
                  <>
                    <span aria-hidden="true" className="wren-pagination-dots">
                      •••
                    </span>
                    <Chevrons aria-hidden="true" size={14} />
                  </>
                ),
              })}
            </Fragment>
          )
        }
        return (
          <Fragment key={at}>
            {step({
              label: labels.page(at),
              page: at,
              disabled: false,
              current: at === page,
              className: 'wren-pagination-item',
              children: at,
            })}
          </Fragment>
        )
      })}
      {step({
        label: labels.nextPage,
        page: page + 1,
        disabled: page >= last,
        current: false,
        className: 'wren-pagination-item',
        children: <ChevronRight aria-hidden="true" size={16} />,
      })}
    </nav>
  )
}

/**
 * The foot of the list: which rows are in view out of how many, said politely as the page
 * changes, then `children`, the way to the others.
 */
export function PaginationFoot(props: {
  page: number
  pageSize: number
  total: number
  className?: string | undefined
  children?: React.ReactNode | undefined
}) {
  const labels = useLabels()
  const { page, pageSize, total, className } = props
  const { from, to } = rowsInView(page, pageSize, total)
  return (
    <div className={clsx('wren-pagination', className)}>
      <span aria-live="polite" aria-atomic="true" className="wren-pagination-total">
        {labels.rowsShown(from, to, total)}
      </span>
      {props.children}
    </div>
  )
}

/**
 * A step that pages in place. Where there is none that way it keeps the focus it has, so the
 * keys that paged to an end can page back; the page in view goes nowhere.
 */
function ButtonStep(props: StepProps & { onPage: (page: number) => void }) {
  const { label, page, disabled, current, className, children, onPage } = props
  return (
    <Button
      aria-label={label}
      aria-current={current ? 'page' : undefined}
      disabled={disabled}
      focusableWhenDisabled
      onClick={() => {
        if (!current) onPage(page)
      }}
      className={className}
    >
      {children}
    </Button>
  )
}

export function Pagination<Size extends number = PageSize>(props: PaginationProps<Size>) {
  const { page, onPageChange, total, pageSize, onPageSizeChange, pageSizes, className } = props
  const labels = useLabels()
  const last = pageCount(total, pageSize)

  return (
    <PaginationFoot page={page} pageSize={pageSize} total={total} className={className}>
      {last > 1 && (
        <PaginationSteps
          label={props['aria-label']}
          page={page}
          last={last}
          step={(given) => <ButtonStep {...given} onPage={onPageChange} />}
        />
      )}
      {onPageSizeChange && (
        <Select
          aria-label={labels.pageSize}
          {...pageSizeChoice({ pageSize, pageSizes, onPageSizeChange }, labels.pageSizeOption)}
          className="wren-pagination-size"
        />
      )}
    </PaginationFoot>
  )
}
