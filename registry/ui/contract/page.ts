import type { useRender } from '@base-ui/react/use-render'

// A page of an app, in every style: what its route draws in the AppShell. Its header names it
// (its one `h1`), with the state its subject is in and the controls acting on all of it; where
// it has sub-pages, the way between them; and what it holds, scrolling under the header. A
// sub-page is a link as a NavLink is, so the page needs no router, and the one in view says so
// with `aria-current="page"`. What a page holds is laid in Sections, and scrolls under a name
// of its own (useScrollName), so under a router that keeps the place of what scrolls each page
// still opens at its top. How the header is drawn, where the sub-pages are listed and how far
// the content is inset are the style's.

export interface PageProps {
  /** What the page is: its heading, and the document's. */
  title: string
  /** The state its subject is in, set beside the title: a Tag, a Status. */
  status?: React.ReactNode | undefined
  /** Controls acting on the whole page (a range, a filter, a refresh), at the header's end, wrapping where they do not fit. */
  actions?: React.ReactNode | undefined
  /** Its sub-pages: PageLinks, listed as a navigation landmark named by the title. */
  subpages?: React.ReactNode | undefined
  /** What it holds: Sections, or the sub-page in view. */
  children: React.ReactNode
}

/**
 * One of a page's sub-pages: an `<a>` (`href`), or the router's link in its place (`render`),
 * saying it is the one in view with `aria-current="page"`, which a router's link sets itself,
 * and `current` sets on a plain `<a>`.
 */
export interface PageLinkProps extends Omit<useRender.ComponentProps<'a'>, 'className' | 'style' | 'children'> {
  /** What the sub-page is called. */
  children: string
  /** It is the sub-page in view, for a plain `<a>`; a router's link given as `render` says so itself. */
  current?: boolean | undefined
}

declare module './components' {
  interface Contract {
    Page: PageProps
    PageLink: PageLinkProps
  }
}
