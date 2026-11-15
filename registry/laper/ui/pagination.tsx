import { Button } from '@base-ui/react/button'
import { useState } from 'react'

import { ChevronLeftIcon, ChevronRightIcon, DoubleChevronLeftIcon, DoubleChevronRightIcon } from './icons'
import { Select } from './select'

// The pages of a list that is all here, as Laper's Pagination: which rows are shown out of how
// many, how many a page holds, and the way to another page (first, previous, a page's number
// typed in, next, last), in one row at the foot of the card (px-6 py-3). Laper's row does not
// wrap; where the card is narrower than the row, ours puts the controls under the count (D28).

/** How many rows a page may hold: Laper's sizes, the first the one a list opens on. */
export const PAGE_SIZES = [10, 25, 50, 100] as const
export type PageSize = (typeof PAGE_SIZES)[number]

const SIZE_OPTIONS = PAGE_SIZES.map((size) => ({ value: String(size), label: String(size) }))

/**
 * One of the controls joined in a row: Laper's, 32px tall on the page's surface, a hairline
 * ring and its shadow-xs, each overlapping the last by its edge, the row's ends rounded. The
 * one in focus is raised over its neighbours, so its ring shows whole.
 */
const JOINED =
  'relative -ml-px h-8 bg-page text-ink shadow-xs ring ring-line first:ml-0 first:rounded-l-lg last:rounded-r-lg focus-visible:z-10'

/**
 * A step to another page; faded and still where there is none that way, and still in focus
 * there, so the keys that paged to an end can page back from it.
 */
function Step(props: { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }) {
  const { label, disabled, onClick, children } = props
  return (
    <Button
      aria-label={label}
      title={label}
      disabled={disabled}
      focusableWhenDisabled
      onClick={onClick}
      className={`${JOINED} inline-flex min-w-8 cursor-pointer items-center justify-center px-2 transition-colors duration-(--duration-fast) ease-standard not-data-disabled:hover:bg-hover data-disabled:cursor-not-allowed data-disabled:opacity-50`}
    >
      {children}
    </Button>
  )
}

/**
 * The page's number, to be typed over, as Laper's is: digits only, taken on Enter or on
 * leaving, a number past the last page brought back to it, and nothing or 0 put back as it was.
 */
function PageNumber({ page, last, onChange }: { page: number; last: number; onChange: (page: number) => void }) {
  // What is being typed, until it is taken; null while the box shows the page.
  const [typed, setTyped] = useState<string | null>(null)
  const take = () => {
    if (typed === null) return
    onChange(Math.min(Number(typed) || page, last))
    setTyped(null)
  }
  return (
    <input
      type="text"
      inputMode="numeric"
      autoComplete="off"
      aria-label="页码"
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

/** The foot of a list shown a page at a time: `total` rows, `pageSize` to a page, `page` from 1. */
export function Pagination(props: {
  page: number
  pageSize: PageSize
  total: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: PageSize) => void
}) {
  const { page, pageSize, total, onPageChange, onPageSizeChange } = props
  const last = Math.max(1, Math.ceil(total / pageSize))
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-3 border-t border-line px-6 py-3">
      <p aria-live="polite" aria-atomic="true" className="text-caption text-ink-2 tabular-nums">
        第 {(page - 1) * pageSize + 1}-{Math.min(page * pageSize, total)} 条，共 {total} 条
      </p>
      <div className="flex items-center gap-2">
        <span className="text-caption text-ink-2">每页</span>
        <Select
          aria-label="每页条数"
          variant="compact"
          value={String(pageSize)}
          options={SIZE_OPTIONS}
          onValueChange={(size) => onPageSizeChange(Number(size) as PageSize)}
        />
        <span aria-hidden="true" className="mx-2 h-6 border-l border-line" />
        <nav aria-label="分页" className="inline-flex items-center">
          <Step label="第一页" disabled={page <= 1} onClick={() => onPageChange(1)}>
            <DoubleChevronLeftIcon />
          </Step>
          <Step label="上一页" disabled={page <= 1} onClick={() => onPageChange(page - 1)}>
            <ChevronLeftIcon />
          </Step>
          <PageNumber page={page} last={last} onChange={onPageChange} />
          <Step label="下一页" disabled={page >= last} onClick={() => onPageChange(page + 1)}>
            <ChevronRightIcon />
          </Step>
          <Step label="最后一页" disabled={page >= last} onClick={() => onPageChange(last)}>
            <DoubleChevronRightIcon />
          </Step>
        </nav>
      </div>
    </div>
  )
}
