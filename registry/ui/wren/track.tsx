import { clsx } from 'clsx'

import { useChosenBox } from '../contract/chosen-box'
import { Truncate } from './truncate'

// The track, drawn by styles/wren/parts/track.css: items in a row on a rounded ground, the
// chosen one lit by a thumb that slides to the next one chosen. A Segmented, Tabs, a Page's
// sub-pages and a ToggleGroup's segmented look wear it: the ground (trackClass, saying how it
// looks and its size) holds the row (trackRowClass, saying how its items take it), which holds
// the thumb and the items (`TRACK_ITEM`), and scrolls sideways inside the ground where they are
// more than it shows (useScrollingRow).

const LOOKS = {
  /** Edged, the thumb flat on it, the chosen item in the ink: a choice among values. */
  choice: 'wren-track-choice',
  /** No edge, the thumb standing off it on a small shadow, the chosen item in the brand colour: views, places. */
  views: 'wren-track-views',
}

const SIZES = {
  sm: 'wren-track-sm',
  md: 'wren-track-md',
}

const ROWS = {
  /** The items give way to share the row, their words cut (TrackLabel) down to about five characters, past which it scrolls. */
  shares: 'wren-track-shares',
  /** As `shares`, in equal parts: each item as wide as the others until the row scrolls. */
  equal: 'wren-track-equal',
  /** The items keep their own widths, and the row scrolls past what holds it. */
  scrolls: 'wren-track-scrolls',
}

type TrackLook = keyof typeof LOOKS
export type TrackSize = keyof typeof SIZES
type TrackRow = keyof typeof ROWS

/** A track's ground: its look and its size. */
export const trackClass = (look: TrackLook, size: TrackSize) => clsx('wren-track', LOOKS[look], SIZES[size])

/** The row on a track's ground, holding its thumb and its items: how they take it. */
export const trackRowClass = (row: TrackRow) => clsx('wren-track-row', ROWS[row])

/** An item of a track: a button, a radio, a tab or a link, holding its words in TrackWords or TrackLabel. */
export const TRACK_ITEM = 'wren-track-item'

/** What stands before an item's words, 14px on their line's middle. */
export const TRACK_ICON = 'wren-track-icon'

/** The thumb, laid under the items at the chosen one's box: where useThumb writes it, or another's variables mapped onto it. */
export const TRACK_THUMB = 'wren-track-thumb'

/** The thumb useThumb places. */
export const TrackThumb = () => <span aria-hidden="true" className={TRACK_THUMB} />

/**
 * An item's words, which are cut where the item is narrower than they are, as it is past the
 * most a row lets an item take, and shown whole by a TruncateTrigger round the item. An icon
 * among them stands on their line's middle, before them.
 */
export function TrackWords({ children }: { children: React.ReactNode }) {
  return (
    <span className="wren-track-words">
      <Truncate>{children}</Truncate>
    </span>
  )
}

/**
 * An option's words in a row that shares its width (TrackWords), never cut below about five
 * characters, or all of them where they are fewer.
 */
export function TrackLabel({ children }: { children: string }) {
  return (
    <span data-words={children} className="wren-track-label">
      <TrackWords>{children}</TrackWords>
    </span>
  )
}

/**
 * What a track takes to stand its thumb under its item carrying `mark` (`data-checked`,
 * `aria-current`): where that item is, as the variables the sheet places the thumb by, and
 * `data-measured` once it is known. Put on the row.
 */
export function useThumb(row: React.RefObject<HTMLElement | null>, mark: string) {
  const thumb = useChosenBox(row, mark, thumbAt)
  return thumb ? { style: thumb, 'data-measured': '' } : {}
}

const thumbAt = (chosen: HTMLElement) =>
  ({
    '--wren-track-thumb-left': `${chosen.offsetLeft}px`,
    '--wren-track-thumb-top': `${chosen.offsetTop}px`,
    '--wren-track-thumb-width': `${chosen.offsetWidth}px`,
    '--wren-track-thumb-height': `${chosen.offsetHeight}px`,
  }) as React.CSSProperties
