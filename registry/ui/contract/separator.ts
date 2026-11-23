import type { Orientation } from './placement'

// A line between content, in every style: across, between stacked parts, or upright, between
// things set side by side in a row. Alone it is Base UI's Separator, a separator to assistive
// technology, saying which way it runs. With words in it (a horizontal line only), the words
// are what is read, as they would be anywhere else in the page, and the line either side of
// them is drawn only.

export interface SeparatorProps {
  /** Which way it runs: `horizontal` unless given. */
  orientation?: Orientation | undefined
  /** Drawn in dashes rather than a solid line. */
  dashed?: boolean | undefined
  /** Words set in the line's middle ("or", a group's name); a horizontal line only. */
  children?: React.ReactNode | undefined
  /** Where it sits in a layout (a margin, a height), never how it looks. */
  className?: string | undefined
}

declare module './components' {
  interface Contract {
    Separator: SeparatorProps
  }
}
