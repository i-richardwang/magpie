import type { useRender } from '@base-ui/react/use-render'

import type { Unavailable } from './card'

// The entries of a side panel, in every style: one under another, each a thing beside the
// page's main content (an account, a member, a term), named by its title (an `h3`), led by
// what stands for it (someone's Avatar, a thing's icon), with a quiet line on it and what it
// holds, a small figure. An entry that opens what it stands for holds the one way there, a
// PaneLink as its title, whose hit area is stretched over the whole entry, and the one open
// in the page says so with `aria-current="page"`, as a PageLink does. An entry whose figure
// cannot be shown says why in its place, with the way to where that is put right, as a Card
// does. While they are read, the caller lays Skeletons in an entry's title, line and figure.
// How entries are set apart and lit is the style's.

/** The entries: a list to assistive technology. */
export interface PaneListProps {
  /** What the entries are, where nothing beside the list says so. */
  'aria-label'?: string | undefined
  /** PaneItems. */
  children: React.ReactNode
}

export interface PaneItemProps {
  /** What the entry stands for, its heading; a PaneLink where it opens that thing; a Skeleton while it is read. */
  title: React.ReactNode
  /**
   * What stands for it, before its title: someone's Avatar, or a thing's icon, which the style
   * sizes. It is drawn only, as the title names the entry.
   */
  avatar?: React.ReactNode | undefined
  /** A quiet line on it: whose it is, of what kind. */
  description?: React.ReactNode | undefined
  /** What it would show cannot be: why, in place of what it holds, with the way to put it right. */
  unavailable?: Unavailable | undefined
  /** What it holds under its title: a small figure. */
  children?: React.ReactNode | undefined
}

/**
 * The way to what an entry stands for, given as its `title`: an `<a>` (`href`), or the
 * router's link in its place (`render`), its hit area stretched over the whole entry. The one
 * open in the page says so with `aria-current="page"`, which a router's link sets itself, and
 * `current` sets on a plain `<a>`.
 */
export interface PaneLinkProps extends Omit<useRender.ComponentProps<'a'>, 'className' | 'style' | 'children'> {
  children: React.ReactNode
  /** It is the entry open in the page, for a plain `<a>`; a router's link given as `render` says so itself. */
  current?: boolean | undefined
}

declare module './components' {
  interface Contract {
    PaneItem: PaneItemProps
    PaneLink: PaneLinkProps
    PaneList: PaneListProps
  }
}
