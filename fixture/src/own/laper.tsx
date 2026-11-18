import { getRouteApi } from '@tanstack/react-router'

import { Page, Section } from '../components/ui'
import { PaginationLinks } from '../components/ui/laper/pagination-links'

// What only laper has, and links: its pages' links are checked against the app's routes too.
// Nothing shows it; it is here to be type-checked.

const reports = getRouteApi('/')

export function Archive() {
  const { page = 1 } = reports.useSearch()
  return (
    <Page title="Archive">
      <Section title="This week">
        <PaginationLinks page={page} pageSize={10} total={95} />
      </Section>
    </Page>
  )
}
