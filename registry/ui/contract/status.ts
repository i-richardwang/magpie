import type { Tone } from './tone'

// How something stands, in every style: a mark in the tone's colour, either with the words
// that say the state ("Running", "Offline") or alone, set right after a name in a dense row.
// The words, or a name for a mark that stands alone, carry the state; the colour only repeats
// it. A Status that changes while it is on the page is not announced: where a change must be
// heard, the caller says it in a live region (a toast, or an Alert with a role).

interface StatusBase extends Omit<React.ComponentProps<'span'>, 'className' | 'style' | 'children' | 'aria-label'> {
  /** How it stands, which picks the mark's colour. */
  tone: Tone
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

/** The mark and the words that say the state, which are what is read; the mark is drawn only. */
interface StatusWithWords extends StatusBase {
  /** The state, in a word or two. */
  children: React.ReactNode
  'aria-label'?: undefined
  /** A mark in the dot's place, which the status sizes and colours: a spinning ring for work under way. */
  icon?: React.ReactNode | undefined
}

/**
 * The mark alone: an image named by `aria-label`, which says the state as the words would.
 * Every style also shows that name beside the mark while the pointer rests on it, so a
 * sighted reader is not left with colour alone.
 */
interface StatusMarkOnly extends StatusBase {
  children?: undefined
  /** The state, as the words would say it: "Offline". */
  'aria-label': string
  icon?: undefined
}

export type StatusProps = StatusWithWords | StatusMarkOnly

declare module './components' {
  interface Contract {
    Status: StatusProps
  }
}
