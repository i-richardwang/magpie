import type { Orientation } from './placement'

// A chart's legend, in every style: the list of what the chart draws, each entry the colour a
// series is drawn in beside its name, and where given its figure and a word under them. The
// chart itself is the app's. An entry given `onPressedChange` picks its series out: it is
// Base UI's Toggle, a button that says whether it is pressed, named by what it shows, and the
// app draws the others pushed back while one is. Only one is pressed at a time, which the app
// holds. How entries are laid out (a column beside a chart, a row over it) and how a pressed
// one and the others are drawn are the style's.

export interface LegendProps {
  /** What the series are of, where nothing beside the legend says so. */
  'aria-label'?: string | undefined
  /** `vertical`: entries one under another, beside a chart; `horizontal`: in a row that wraps, over or under one. `vertical` unless given. */
  orientation?: Orientation | undefined
  /** LegendItems. */
  children: React.ReactNode
}

export interface LegendItemProps {
  /** The colour its series is drawn in, any CSS colour: drawn only, as the name beside it is what is read. */
  color: string
  /** The series' name. */
  label: React.ReactNode
  /** Its figure, after the name. */
  value?: React.ReactNode | undefined
  /** A word under the name and the figure: its share, a second figure. */
  detail?: React.ReactNode | undefined
  /** Its series is picked out. */
  pressed?: boolean | undefined
  /** Given, the entry is a toggle that picks its series out, and reports the press. */
  onPressedChange?: ((pressed: boolean) => void) | undefined
}

declare module './components' {
  interface Contract {
    Legend: LegendProps
    LegendItem: LegendItemProps
  }
}
