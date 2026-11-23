import type { ButtonVariant } from './button'

// The one container content is grouped in, on a page or in a dialog, in every style: a titled
// card (its title an `h2`, which names it as a region to assistive technology), with a line on
// what it holds and the controls acting on all of it, holding rows, a figure or a table. While
// what it holds could not be read, the card says so in its place (`Labels.readFailed`) with the
// one way to put it right (`Labels.retry`), a button that shows the read under way while it is;
// why it failed is nothing the viewer can act on, so it is not shown. While it is still
// loading, its caller draws it with skeletons in place of what is to come: a Skeleton for its
// title, a TableSkeleton for its table.

/** How what could not be read is read again: `onRetry` asks once more, and `retrying` is while it is on its way. */
export interface Retry {
  onRetry: () => void
  retrying: boolean
}

/** What a Section's card holds, which sets how it holds it: rows edge to edge, a figure inset, or a Table clipped to the card. */
export type SectionContent = 'rows' | 'figure' | 'table'

/** How a Section looks: `danger` for what cannot be undone. */
export type SectionVariant = Extract<ButtonVariant, 'danger'>

export interface SectionProps {
  /** What the group is, which names the section; a Skeleton while that is still to be read. */
  title: React.ReactNode
  /** A line under the title on what it holds. */
  description?: React.ReactNode | undefined
  /** Controls acting on the whole section, set against the title: small Buttons, a Segmented. */
  actions?: React.ReactNode | undefined
  /** `danger` for what cannot be undone, which the style marks its own way. */
  variant?: SectionVariant | undefined
  /** `rows` unless given. */
  content?: SectionContent | undefined
  /** What it holds could not be read: the card says so in place of it, with the way to read it again. */
  failure?: Retry | undefined
  children?: React.ReactNode | undefined
}

/**
 * What a Section's card says in place of what it does not have, where it would start: one
 * quiet line. A page or a panel with nothing in it at all is an Empty.
 */
export interface SectionEmptyProps {
  children: React.ReactNode
}

declare module './components' {
  interface Contract {
    Section: SectionProps
    SectionEmpty: SectionEmptyProps
  }
}
