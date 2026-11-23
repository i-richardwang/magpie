import type { Tone } from './tone'

// A figure a reader comes for, in every style: the number itself, what it counts after it,
// its name, and where given, how far it moved and a word on it. The caller writes the number
// as it is to be read ("1,284", "$42.50", "94.1%"), so it is said as written; while it is
// read, its place is held by a placeholder of its size, hidden from assistive technology, its
// name stays, and what goes with the figure (its unit, change and word) waits for it. What a
// figure does as it changes (a style may roll its characters to the new ones) is the style's,
// and every style says the new figure at once.

/** How large a figure is set: one of a row of figures (`md`), or the one a page leads with (`lg`). */
export type StatisticSize = 'md' | 'lg'

/** What a change means to the reader: for the better, for the worse, or neither. */
export type ChangeTone = Extract<Tone, 'neutral' | 'success' | 'danger'>

export interface StatisticProps {
  /** What the figure is ("Total tokens"); a page's leading figure may go without, where the heading over it says. */
  label?: React.ReactNode | undefined
  /** The figure, written as it is read; null while it is read. */
  value: string | null
  /** What it counts, small after it ("tokens", "d", "/ 7"). */
  unit?: string | undefined
  /** How far it moved since the last period, written with its sign ("+12%", "-1.8%"). */
  change?: string | undefined
  /** What the change means: `neutral` unless given. Drawn in its tone's colour, and said by its sign. */
  changeTone?: ChangeTone | undefined
  /** A word on the figure, after the change: what it is compared with, what it holds. */
  hint?: React.ReactNode | undefined
  /** `md` unless given. */
  size?: StatisticSize | undefined
}

declare module './components' {
  interface Contract {
    Statistic: StatisticProps
  }
}
