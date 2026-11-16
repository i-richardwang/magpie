import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'

import { Button, ButtonLink, CHINESE, Switch, UiProvider } from './components/ui'
import './styles.css'

// An app as Magpie meets it, once `bun run fixture` has installed a style here: written
// against the contract alone, so that the same pages are drawn by every style, and with its
// router registered, so that a link drawn as a button is checked against routes whose search
// is typed, as an app's is.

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
  const [weekly, setWeekly] = useState(false)
  return (
    <main>
      <h1>Reports, page {page}</h1>
      <Switch aria-label="Weekly" checked={weekly} onCheckedChange={setWeekly} />
      <Button variant="primary" loading={weekly}>
        Save
      </Button>
      <ButtonLink size="sm" render={<Link to="/" search={{ page: page + 1 }} />}>
        Next page
      </ButtonLink>
    </main>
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
