import type { CSSProperties } from 'react'

// A rank beside the name it goes with, drawn by styles/laper2/components/indicator.css as
// Laper's community leaderboard draws one (RankTag).

/** A rank's colour, as Laper's leaderboard gives it: gold, silver and copper for the podium, a pale grey past it. */
const RANK_COLOURS = ['#F4A300', '#8C9097', '#BF6A00'] as const
const PAST_PODIUM = '#B8BCC2'

/**
 * A place in an order, as Laper's leaderboard ranks are: a small key with its number ("#1") in
 * gold, silver or copper for the first three and a pale grey past them, read out by its label
 * ("1st in order").
 */
export function RankKey({ place, 'aria-label': label }: { place: number; 'aria-label': string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="laper2-indicator-rank"
      style={{ '--laper2-indicator-rank': RANK_COLOURS[place - 1] ?? PAST_PODIUM } as CSSProperties}
    >
      #{place}
    </span>
  )
}
