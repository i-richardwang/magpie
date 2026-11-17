import { useState } from 'react'

import type { PageSize } from '../../../registry/ui/contract/pagination'
import { PAGE_SIZES, pageCount } from '../../../registry/ui/contract/pagination'
import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Pagination'
export const group = 'Data'

/** A Pagination whose page is held here, opening on `start`, with the page shown under it. */
function Paged({ ui, total, pageSize, start = 1 }: { ui: Style; total: number; pageSize: number; start?: number }) {
  const [page, setPage] = useState(start)
  return (
    <div className="grid gap-2">
      <ui.Pagination page={page} onPageChange={setPage} total={total} pageSize={pageSize} />
      <p className="text-caption text-ink-2">
        Page {page} of {pageCount(total, pageSize)}, {total} rows
      </p>
    </div>
  )
}

/** The reader chooses the page size too, of the sizes given, opening on the first. */
function Sized({ ui, total, sizes }: { ui: Style; total: number; sizes: readonly [number, ...number[]] }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(sizes[0])
  return (
    <div className="grid gap-2">
      <ui.Pagination
        page={page}
        onPageChange={setPage}
        total={total}
        pageSize={pageSize}
        pageSizes={sizes}
        onPageSizeChange={(size) => {
          // The row that led the page stays on the page shown.
          setPage(Math.floor(((page - 1) * pageSize) / size) + 1)
          setPageSize(size)
        }}
      />
      <p className="text-caption text-ink-2">
        Page {page} of {pageCount(total, pageSize)}, {pageSize} a page, {total} rows
      </p>
    </div>
  )
}

/** A page size held as one of the contract's, as a list that offers the default sizes holds it. */
function DefaultSizes({ ui }: { ui: Style }) {
  const [page, setPage] = useState(3)
  const [pageSize, setPageSize] = useState<PageSize>(25)
  return (
    <div className="grid gap-2">
      <ui.Pagination
        aria-label="Reports pages"
        page={page}
        onPageChange={setPage}
        total={480}
        pageSize={pageSize}
        onPageSizeChange={(size) => {
          const chosen = PAGE_SIZES.find((each) => each === size) ?? PAGE_SIZES[0]
          setPage(Math.floor(((page - 1) * pageSize) / chosen) + 1)
          setPageSize(chosen)
        }}
      />
      <p className="text-caption text-ink-2">
        Page {page} of {pageCount(480, pageSize)}, {pageSize} a page
      </p>
    </div>
  )
}

export default function PaginationDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="One page" note="Nothing to step: only the rows in view out of how many." layout="stack">
        <Paged ui={ui} total={7} pageSize={10} />
      </Case>
      <Case title="Few pages" layout="stack">
        <Paged ui={ui} total={42} pageSize={10} />
      </Case>
      <Case
        title="Many pages, at the first, the middle and the last"
        note="The rows in view out of how many are said politely as the page changes. At either end the step with nowhere to go is unavailable and keeps its focus, so the keys that paged there can page back."
        layout="stack"
      >
        <Paged ui={ui} total={1240} pageSize={10} />
        <Paged ui={ui} total={1240} pageSize={10} start={62} />
        <Paged ui={ui} total={1240} pageSize={10} start={124} />
      </Case>
      <Case title="With the choice of page size" note="The contract's sizes: 10, 25, 50, 100." layout="stack">
        <DefaultSizes ui={ui} />
      </Case>
      <Case title="With sizes of the app's own" note="Offered 20, 40 and 80 a page." layout="stack">
        <Sized ui={ui} total={333} sizes={[20, 40, 80]} />
      </Case>
      <Case title="With no rows" layout="stack">
        <Paged ui={ui} total={0} pageSize={10} />
      </Case>
    </>
  )
}
