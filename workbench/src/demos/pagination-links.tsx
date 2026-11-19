import { Link, useSearch } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { Frame } from '../frame'

export const title = 'Pagination links'
export const group = 'Data'

/** This page's address at `page`, the first left out: each step a plain `<a>` to it. */
const here = (page: number) => (page === 1 ? '#/pagination-links' : `#/pagination-links?page=${page}`)

/** A list in a frame of its own whose router keeps its page, each step the router's link. */
function Routed({ ui }: { ui: Style }) {
  const { page = 1 }: { page?: number } = useSearch({ strict: false })
  return (
    <ui.PaginationLinks
      page={page}
      pageSize={10}
      total={95}
      render={(to) => <Link to="." search={{ page: to === 1 ? undefined : to }} />}
    />
  )
}

export default function PaginationLinksDemo({ ui }: { ui: Style }) {
  const { page = 1 }: { page?: number } = useSearch({ strict: false })
  return (
    <>
      <Case
        title="A list read a page at a time"
        note="Each step is an <a> to this page's address at that page; the page is read back from the address."
        layout="wide"
      >
        <ui.PaginationLinks page={page} pageSize={24} total={2258} href={here} />
      </Case>
      <Case
        title="Steps as the router's links"
        note="Each step is the router's link in an <a>'s place; its page is kept in the frame's address."
        layout="wide"
      >
        <Frame initial="/" shell={() => <Routed ui={ui} />} />
      </Case>
      <Case title="A list of one page" note="Nothing to step: only the rows in view out of how many." layout="wide">
        <ui.PaginationLinks page={1} pageSize={24} total={12} href={here} />
      </Case>
    </>
  )
}
