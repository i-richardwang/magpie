// Marks that stand for something beside the words they go with: a keycap for a rank. A colour's
// swatch is a Swatch's (color.tsx), a state's dot is a Status's (status.tsx), a word beside a
// name is a Tag (tag.tsx), and the keys to press are a Kbd (kbd.tsx).

/** Centred on its line, in a flex row or in running text. */
export const INLINE_MARK = 'inline-block shrink-0 self-center align-middle'

/** Laper's keycap (t3): 24px tall, at least 48 wide, 8px in, its word in semibold grey, at the size its owner sets. */
export const KEYCAP =
  'keycap inline-flex h-6 min-w-12 items-center justify-center rounded-lg px-2 font-semibold whitespace-nowrap text-ink-2 select-none'

/** A rank's colour: gold, silver and bronze for the podium, Laper's pale grey past it. */
const RANK_COLOURS = ['var(--color-rank-1)', 'var(--color-rank-2)', 'var(--color-rank-3)']

/**
 * A place in an order, as Laper's leaderboard ranks are: a small keycap with its number ("#1"),
 * in gold, silver or bronze for the first three and a pale grey past them, read out by its
 * label ("1st in order").
 */
export function RankKey({ place, 'aria-label': label }: { place: number; 'aria-label': string }) {
  return (
    <span
      role="img"
      aria-label={label}
      className="rank-key inline-flex items-center justify-center rounded-rank text-caption leading-none font-semibold select-none"
      style={{ '--rank': RANK_COLOURS[place - 1] ?? 'var(--color-rank)' } as React.CSSProperties}
    >
      #{place}
    </span>
  )
}
