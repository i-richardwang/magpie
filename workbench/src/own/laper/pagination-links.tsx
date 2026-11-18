import { useSearch } from '@tanstack/react-router'

import { PaginationLinks } from '../../../../registry/ui/laper/pagination-links'
import { Case } from '../../demo'

export const title = 'Pagination links'

export default function PaginationLinksDemo() {
  const { page = 1 }: { page?: number } = useSearch({ strict: false })
  return (
    <>
      <Case
        title="A list read a page at a time"
        note="Each step is a link to this page's address at that page; the page is kept in the address."
        layout="wide"
      >
        <PaginationLinks page={page} pageSize={24} total={2258} />
      </Case>
      <Case title="A list of one page" note="No foot at all." layout="wide">
        <PaginationLinks page={1} pageSize={24} total={12} />
        <p className="text-caption text-ink-2">Nothing above this line.</p>
      </Case>
    </>
  )
}
