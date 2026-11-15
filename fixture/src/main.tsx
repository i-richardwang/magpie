import { createRootRoute, createRoute, createRouter, Outlet, RouterProvider } from '@tanstack/react-router'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

import { ButtonLink } from './components/ui/button'
import { CHINESE } from './components/ui/labels-zh'
import { Page } from './components/ui/page'
import { PaginationLinks } from './components/ui/pagination'
import { UiProvider } from './components/ui/provider'
import { Section } from './components/ui/section'
import './styles.css'

// An app as Magpie meets it, once `bun run fixture` has installed it here: its router
// registered, so what links (ButtonLink, PaginationLinks) is checked against routes whose
// search is typed, as an app's is.

const root = createRootRoute({
  component: () => (
    <UiProvider labels={CHINESE}>
      <Outlet />
    </UiProvider>
  ),
})

const reports = createRoute({
  getParentRoute: () => root,
  path: '/',
  validateSearch: (search: Record<string, unknown>): { page?: number } =>
    typeof search.page === 'number' ? { page: search.page } : {},
  component: Reports,
})

function Reports() {
  const { page = 1 } = reports.useSearch()
  return (
    <Page title="Reports">
      <Section
        title="This week"
        action={
          <ButtonLink size="sm" to="/" search={{}}>
            First page
          </ButtonLink>
        }
      >
        <PaginationLinks page={page} pageSize={10} total={95} />
      </Section>
    </Page>
  )
}

const router = createRouter({ routeTree: root.addChildren([reports]) })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
