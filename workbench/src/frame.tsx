import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  RouterProvider,
  useLocation,
} from '@tanstack/react-router'
import { useState } from 'react'

import type { Style } from '../../registry/ui/contract/components'
import { Icon, Trash } from './demo'

// What an app's pages are shown in: a router of their own, kept in memory, so a link in a
// sidebar or a menu goes to its page inside the frame and never leaves the workbench's page;
// and the frame an app draws round them, listing its places.

/**
 * What `shell` draws, under a router of its own that answers every address, starting at
 * `initial`, so the link to wherever the shell points is the page one is on once pressed.
 */
export function Frame(props: { initial: string; shell: () => React.ReactNode }) {
  const [router] = useState(() => {
    const root = createRootRoute({ component: props.shell })
    const any = createRoute({ getParentRoute: () => root, path: '$', component: () => null })
    return createRouter({
      routeTree: root.addChildren([any]),
      history: createMemoryHistory({ initialEntries: [props.initial] }),
    })
  })
  return <RouterProvider router={router} />
}

/** A whole app in a Frame, in a box that cuts it off as a window does: at rounded corners on a desktop, square on a phone. */
export function AppWindow(props: { initial: string; shell: () => React.ReactNode }) {
  return (
    <div className="relative overflow-hidden md:rounded-md">
      <Frame {...props} />
    </div>
  )
}

/** The address the frame is at, for a page to say which one it draws. */
export const useFramePath = () => useLocation({ select: (location) => location.pathname })

/** The pages an app of this kind lists in its sidebar, with the icons it would pass. */
export const PAGES = [
  { to: '/overview', label: 'Overview', icon: <Icon d="M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /> },
  {
    to: '/reports',
    label: 'Reports',
    icon: <Icon d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />,
  },
  { to: '/drafts', label: 'Drafts', icon: <Icon d="M20 4C10 4 6 10 5 20M5 20c6-1 12-5 15-16M9 15h6" /> },
  { to: '/schedules', label: 'Schedules', icon: <Icon d="M4 5h16v15H4zM4 10h16M9 3v4M15 3v4" /> },
  {
    to: '/library',
    label: 'Library',
    icon: <Icon d="M12 6c-2-2-5-2-8-1v14c3-1 6-1 8 1 2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v14" />,
  },
  { to: '/trash', label: 'Trash', icon: <Trash /> },
] as const

/**
 * The app's frame round a page, as its route draws it: the shell, sized by `className`, and a
 * sidebar of the wordmark and `pages`, the first three where none are given.
 */
export function AppFrame({
  ui,
  className,
  pages = PAGES.slice(0, 3),
  children,
}: {
  ui: Style
  className: string
  pages?: ReadonlyArray<(typeof PAGES)[number]>
  children: React.ReactNode
}) {
  return (
    <ui.AppShell
      className={className}
      sidebar={
        <ui.Sidebar logo={<Wordmark />}>
          {pages.map((page) => (
            <ui.NavLink key={page.to} icon={page.icon} render={<Link to={page.to} />}>
              {page.label}
            </ui.NavLink>
          ))}
        </ui.Sidebar>
      }
    >
      {children}
    </ui.AppShell>
  )
}

/**
 * The app's frame round a page with its sidebar out of the way, for a page that lays panels
 * side by side where it has room (a SplitPage), which the examples' boxes, narrower than a
 * window, leave none for beside a sidebar where a style goes by the page's width (wren's; laper's
 * and laper2's go by the frame's, the box's here): the shell, sized by `className`, and in the
 * sidebar's place a strip as wide as the inset every style keeps round the page (8px), so the
 * page stands as far in from the window's start as from its other edges. On a narrow window,
 * where the shell would show a bar over the page, the strip takes no room.
 */
export function PageFrame({ ui, className, children }: { ui: Style; className: string; children: React.ReactNode }) {
  return (
    <ui.AppShell className={className} sidebar={<span aria-hidden="true" className="w-2 shrink-0" />}>
      {children}
    </ui.AppShell>
  )
}

/**
 * A wordmark of the kind an app passes as its logo: an 18px mark and the name at 14px, 22px tall,
 * the same under every style as an app's logo is; the app of the examples is a notebook.
 */
export function Wordmark({ name = 'Notebook' }: { name?: string }) {
  return (
    <span className="flex h-5.5 items-center gap-1.5 text-[0.875rem] font-semibold text-ink">
      <span className="size-4.5 rounded-sm bg-brand" />
      {name}
    </span>
  )
}
