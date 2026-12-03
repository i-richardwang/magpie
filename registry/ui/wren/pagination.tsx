import { Button } from '@base-ui/react/button'
import { clsx } from 'clsx'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Fragment, useCallback, useState } from 'react'

import { useLabels } from '../contract/labels'
import type { PaginationComponent, PaginationProps } from '../contract/pagination'
import { pageSizeChoice, pagesOf, rowsInView } from '../contract/pagination'
import { Select } from './select'

// The way between a list's pages, drawn by styles/wren/components/pagination.css: at the list's
// foot, which rows are in view out of how many, then the page buttons, the step back, the
// first and last pages, the pages around the one in view with a jump of five pages where pages
// are left out, and the step forward. As many steps show whichever page is in view, each page's
// as wide as the last page's number, so none moves as the pages turn. Fewer show where the
// foot's line has no room for them beside the count; where even the ends do not fit there, the
// steps take a line of their own, as many as fit on it, at the fewest the page in view alone.
// The page in view is filled. Given `onPageSizeChange`, a choice of how many rows a page holds
// follows the buttons. A list of one page shows no buttons, only the count, and that choice.
// PaginationLinks (pagination-links.tsx) draws the same foot and steps, each step a link.

/** How many pages a jump over a run left out skips. */
const JUMP = 5

/**
 * How many pages and jumps show between the steps back and forward, where there are more pages
 * than that, the most first: the first and the last, two pages each side of the one in view,
 * and between those and each end the page there or a jump; where the foot has no room for that,
 * one page each side, then none; and at the fewest, the page in view alone.
 */
const SHOWN = [9, 7, 5, 1] as const

/** The fewest pages and jumps that still show the ends: as few as the steps take to stay beside the count of rows. */
const WITH_ENDS = 5

/**
 * The pages to show, `count` of them, or all where there are no more than that: the first and
 * the last, as many each side of `page` as there is room for, and between those and each end the
 * page there, or a jump where a run of pages is left out, `back` before the page in view and
 * `on` after it. Near an end the pages shown run on from it, so their count holds.
 */
function shownPages(page: number, last: number, count: number): (number | 'back' | 'on')[] {
  if (last <= count) return Array.from({ length: last }, (_, index) => index + 1)
  if (count === 1) return [page]
  const around = (count - WITH_ENDS) / 2
  const start = Math.min(Math.max(page - around, 3), last - 2 - 2 * around)
  const end = start + 2 * around
  const near = Array.from({ length: end - start + 1 }, (_, index) => start + index)
  return [1, start === 3 ? 2 : 'back', ...near, end === last - 2 ? last - 1 : 'on', last]
}

/**
 * How many pages and jumps the steps have room for, and the ref that measures it, for the
 * steps' `nav`. The steps stay on the foot's one line, beside the count of rows and the choice
 * of a page's size, with as many of `SHOWN` as fit there while the ends still show; where none
 * of those fit, they take a line of their own, with as many as fit on it. A page's step is as
 * wide as any other's, and a jump's as wide, so how wide the steps are with fewer pages is
 * worked out from the steps drawn; what stands beside them keeps its width as the pages turn,
 * so the count holds as they do. They are measured as they are put in place, and again as the
 * foot or anything on it changes size.
 */
function useShownCount(last: number) {
  const [count, setCount] = useState<number>(SHOWN[0])
  const measured = useCallback(
    (nav: HTMLElement | null) => {
      const foot = nav?.parentElement
      if (!nav || !foot) return
      const measure = () => {
        const back = nav.firstElementChild
        const first = back?.nextElementSibling
        const room = foot.getBoundingClientRect().width
        // A foot not laid out, hidden or never drawn, has no room to measure: the steps stay as they are.
        if (!back || !first || room === 0) return
        const turn = back.getBoundingClientRect().width
        const step = first.getBoundingClientRect().width
        const gap = Number.parseFloat(getComputedStyle(nav).columnGap)
        const width = (shown: number) => {
          const pages = Math.min(last, shown)
          return 2 * turn + pages * step + (pages + 1) * gap
        }
        const beside = room - besideSteps(foot, nav)
        const fits =
          SHOWN.find((shown) => shown >= WITH_ENDS && width(shown) <= beside) ??
          SHOWN.find((shown) => width(shown) <= room)
        setCount(fits ?? 1)
      }
      measure()
      const resized = new ResizeObserver(measure)
      for (const box of [foot, ...foot.children]) resized.observe(box)
      return () => resized.disconnect()
    },
    [last],
  )
  return [count, measured] as const
}

/** How much of the foot's line what stands beside the steps takes: each with its margins, and the gap after it. */
function besideSteps(foot: HTMLElement, nav: HTMLElement) {
  const gap = Number.parseFloat(getComputedStyle(foot).columnGap)
  let taken = 0
  for (const other of foot.children) {
    if (other === nav) continue
    const { marginInlineStart, marginInlineEnd } = getComputedStyle(other)
    taken +=
      other.getBoundingClientRect().width +
      Number.parseFloat(marginInlineStart) +
      Number.parseFloat(marginInlineEnd) +
      gap
  }
  return taken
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
  const [count, measured] = useShownCount(last)
  return (
    <nav
      ref={measured}
      aria-label={label ?? labels.pagination}
      className="wren-pagination-steps"
      style={{ '--wren-pagination-digits': String(last).length } as React.CSSProperties}
    >
      {step({
        label: labels.previousPage,
        page: page - 1,
        disabled: page <= 1,
        current: false,
        className: 'wren-pagination-item',
        children: <ChevronLeft aria-hidden="true" size={16} />,
      })}
      {shownPages(page, last, count).map((at) => {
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
              className: 'wren-pagination-item wren-pagination-page',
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
 * changes and held as wide as it is with every figure the total's, its widest, then `children`,
 * the way to the others.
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
      <span
        aria-live="polite"
        aria-atomic="true"
        data-widest={labels.rowsShown(total, total, total)}
        className="wren-pagination-total"
      >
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

export const Pagination: PaginationComponent = <Size extends number>(props: PaginationProps<Size>) => {
  const { onPageChange, total, pageSize, className } = props
  const labels = useLabels()
  const sizeChoice = pageSizeChoice(props, labels.pageSizeOption)
  const { page, last } = pagesOf(props)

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
      {sizeChoice && <Select aria-label={labels.pageSize} {...sizeChoice} className="wren-pagination-size" />}
    </PaginationFoot>
  )
}
