import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import { currentPageProps } from './current'

// The way between the pages of a list read a page at a time, its page kept in the address, in
// every style: the contract's Pagination with its steps as links. Each step is a link to its
// page, an `<a>` to the address the owner gives (`href`), or the router's link in its place
// (`render`), so it opens its page as any link does, at the top, and in a new tab when asked
// to; the page in view stays the owner's, read from its address. As a Pagination's, the rows
// in view out of how many are shown and said politely as the page changes, the steps are a
// `navigation` landmark (`Labels.pagination`), and on a single page only the count is shown.
// A step with nowhere to go, at either end, is a link that says it is unavailable
// (`aria-disabled`) and leads nowhere; a step to the page in view, where a style draws one,
// says so (`aria-current="page"`). What else a style shows is its own, as a Pagination's is.

/** Where each page's link goes: an address, or the router's link. */
type StepLinks =
  | {
      /** The address of the list at `page`, counted from 1. */
      href: (page: number) => string
      render?: undefined
    }
  | {
      href?: undefined
      /**
       * The router's link to the list at `page`, counted from 1, drawn in an `<a>`'s place
       * (`(page) => <Link to="." search={(held) => ({ ...held, page })} />`).
       */
      render: (page: number) => React.ReactElement
    }

export type PaginationLinksProps = StepLinks & {
  /** The page in view, counted from 1, as the address says it. */
  page: number
  /** How many rows the list holds in all. */
  total: number
  /** How many rows a page shows. */
  pageSize: number
  /** The landmark's name, where a screen shows more than one; `Labels.pagination` unless given. */
  'aria-label'?: string | undefined
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

/**
 * A step that is a link to `page`, as the owner makes each page's link, which a style's step is
 * drawn as: it takes what an `<a>` takes (a name, the style's look, what it shows). With
 * nowhere to go (`disabled`) it is a link that says it is unavailable and leads nowhere, as a
 * router's disabled link is; `current` says it is the page in view.
 */
export function StepLink(
  props: Omit<React.ComponentProps<'a'>, 'href'> & {
    links: StepLinks
    page: number
    disabled?: boolean | undefined
    current?: boolean | undefined
  },
) {
  const { links, page, disabled = false, current = false, ref, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    ref,
    render: disabled ? undefined : links.render?.(page),
    props: mergeProps<'a'>(
      disabled ? { role: 'link', 'aria-disabled': true } : links.render ? {} : { href: links.href?.(page) },
      currentPageProps(current),
      rest,
    ),
  })
}

declare module './components' {
  interface Contract {
    PaginationLinks: PaginationLinksProps
  }
}
