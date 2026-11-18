// Marks that stand for something beside the words they go with: a swatch for a colour the
// data is drawn in, and a keycap for a rank. A state's dot is a Status's (status.tsx), a keycap
// with a word in it is a Tag (tag.tsx), and the keys to press are a Kbd (kbd.tsx).

/** Centred on its line, in a flex row or in running text. */
export const INLINE_MARK = 'inline-block shrink-0 self-center align-middle'

const SWATCH_SIZES = {
  /** Beside a name or a figure: in a legend, a table, a readout. */
  sm: 'size-2',
  /** Beside a dialog's title. */
  md: 'size-2.5',
}

/**
 * The colour a series, a segment or a row is drawn in, as a small square by its name (Laper's
 * chart swatch, 1px corners): `color`, or the data's own green. Given a `shade`, the colour as
 * deep as a drawing lays it, from 0 to 1, or hatched, as a drawing marks what it has too
 * little of to shade.
 */
export function Swatch(props: {
  color?: string | undefined
  shade?: number | 'hatch' | undefined
  size?: keyof typeof SWATCH_SIZES | undefined
}) {
  const { color = 'var(--color-data)', shade = 1, size = 'sm' } = props
  return (
    <span
      aria-hidden="true"
      className={`${INLINE_MARK} rounded-swatch ${SWATCH_SIZES[size]} ${shade === 'hatch' ? 'hatch' : ''}`}
      style={shade === 'hatch' ? undefined : { backgroundColor: color, opacity: shade }}
    />
  )
}

/** Laper's keycap (t3): 24px tall, at least 48 wide, 8px in, its word in semibold grey, at the size its owner sets. */
export const KEYCAP =
  'keycap inline-flex h-6 min-w-12 items-center justify-center rounded-lg px-2 font-semibold whitespace-nowrap text-ink-2 select-none'

/**
 * A place in an order, as Laper's leaderboard ranks are: a small keycap with the number,
 * read out by its label ("1st in order"). The one that is active is in the brand; the rest are
 * in the grey Laper gives every rank past the third, their number darker on a light page (D17).
 */
export function RankKey({
  active,
  'aria-label': label,
  children,
}: {
  active: boolean
  'aria-label': string
  children: React.ReactNode
}) {
  return (
    <span
      role="img"
      aria-label={label}
      className="rank-key inline-flex items-center justify-center rounded-rank text-caption leading-none font-semibold select-none"
      style={
        {
          '--rank': active ? 'var(--color-brand)' : 'var(--color-rank)',
          '--rank-ink': active ? undefined : 'var(--color-rank-ink)',
        } as React.CSSProperties
      }
    >
      {children}
    </span>
  )
}
