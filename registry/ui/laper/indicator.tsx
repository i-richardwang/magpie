// Marks that stand for something beside the words they go with: a keycap for a rank. A colour's
// swatch is a Swatch's (color.tsx), a state's dot is a Status's (status.tsx), a word beside a
// name is a Tag (tag.tsx), and the keys to press are a Kbd (kbd.tsx). How a mark, or a control
// taller than a line, stands among words is here too.

/** Centred on its line, in a flex row or in running text. */
export const INLINE_MARK = 'inline-block shrink-0 self-center align-middle'

/**
 * Where something taller than a line of text stands, a sentence or a row being able to hold it
 * (a Kbd's keycaps, a CopyButton, a Switch). Laid out as a flex or grid item, it is as tall as
 * what it holds, as Laper's are, so the row stands as tall as Laper's. On a line of text (marked
 * by `inText`), it is as tall as the line, what it holds on the line's middle and standing out
 * past it, so it neither sits low nor pushes the lines apart, and it follows the text's
 * alignment (D106).
 */
export const LINE_SLOT = 'inline-flex shrink-0 items-center own:data-in-text:h-lh data-in-text:align-top'

/**
 * A LINE_SLOT's ref: it marks the slot `data-in-text` where what holds it sets it on a line of
 * text, and not as a flex or grid item, as it is laid out when it is put there.
 */
export function inText(slot: HTMLElement | null) {
  let holder = slot?.parentElement
  while (holder && getComputedStyle(holder).display === 'contents') holder = holder.parentElement
  if (slot && holder) slot.toggleAttribute('data-in-text', !/flex|grid/.test(getComputedStyle(holder).display))
}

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
