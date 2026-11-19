import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
  useLocation,
} from '@tanstack/react-router'
import { useState } from 'react'

import { Icon } from './demo'

// What the shell's pages are shown in: a router of their own, kept in memory, so a link in a
// sidebar or a menu goes to its page inside the frame and never leaves the workbench's page.

/**
 * An app's frame in a box of its own: `shell` draws it, and the frame's router answers every
 * address, starting at `initial`, so the link to wherever the shell points is the page one is
 * on once pressed.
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
  { to: '/trash', label: 'Trash', icon: <Icon d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /> },
] as const

/** The settings page's icon, and signing out's, as an app passes them. */
export const SettingsGlyph = () => (
  <Icon d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
)
export const GiftGlyph = () => (
  <Icon d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-1-3-5-4-5-1.5S10 7 12 7zm0 0c1-3 5-4 5-1.5S14 7 12 7z" />
)

/**
 * A wordmark of the kind an app passes as its logo: an 18px mark and the name at 14px, 22px tall,
 * the same under every style as an app's logo is.
 */
export function Wordmark() {
  return (
    <span className="flex h-5.5 items-center gap-1.5 text-[0.875rem] font-semibold text-ink">
      <span className="size-4.5 rounded-sm bg-brand" />
      Notebook
    </span>
  )
}
