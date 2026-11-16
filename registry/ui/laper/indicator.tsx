import { useSyncExternalStore } from 'react'

// Marks that stand for something beside the words they go with: a swatch for a colour the
// data is drawn in, a dot for a state, a keycap for a mode or a rank, and the keys to press.

/** Centred on its line, in a flex row or in running text. */
const INLINE_MARK = 'inline-block shrink-0 self-center align-middle'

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
export function Swatch(props: { color?: string; shade?: number | 'hatch'; size?: keyof typeof SWATCH_SIZES }) {
  const { color = 'var(--color-data)', shade = 1, size = 'sm' } = props
  return (
    <span
      aria-hidden="true"
      className={`${INLINE_MARK} rounded-swatch ${SWATCH_SIZES[size]} ${shade === 'hatch' ? 'hatch' : ''}`}
      style={shade === 'hatch' ? undefined : { backgroundColor: color, opacity: shade }}
    />
  )
}

/** The colour of each state: Laper's presence colours (tech-green, warning, destructive). */
const DOT_TONES = {
  ok: 'bg-data',
  warn: 'bg-warn',
  danger: 'bg-danger',
}

export type DotTone = keyof typeof DOT_TONES

/**
 * A state, as a round dot in its colour standing for it on its own. Like Laper's presence dot,
 * it is cut out of what it sits on by a ring of the page's colour.
 */
export function Dot({ tone }: { tone: DotTone }) {
  return (
    <span
      aria-hidden="true"
      className={`${INLINE_MARK} mx-0.5 size-1.5 rounded-full ring-2 ring-page ${DOT_TONES[tone]}`}
    />
  )
}

/** Laper's keycap (t3): 24px tall, at least 48 wide, its word in small bold grey. */
const KEYCAP =
  'keycap inline-flex h-6 min-w-12 items-center justify-center rounded-lg px-2 text-micro font-semibold whitespace-nowrap text-ink-2 select-none'

/**
 * A quiet word set beside a title or a name, for a mode the whole page is in (a dry run) or
 * what sets a row apart (already set): Laper's keycap (t3). It stands out of the line it sits
 * on rather than heightening it, so a row with one is as tall as the rows without.
 */
export function Tag({ children }: { children: React.ReactNode }) {
  return <span className={`${KEYCAP} -my-1`}>{children}</span>
}

/**
 * A place in an order, as Laper's leaderboard ranks are: a small keycap with the number,
 * read out by its label ("1st in order"). The one that is active is in the brand; the rest are
 * grey (D17).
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
      className="rank-key inline-flex items-center justify-center rounded-rank text-caption font-semibold tabular-nums select-none"
      style={{ '--rank': active ? 'var(--color-brand)' : 'var(--color-ink-3)' } as React.CSSProperties}
    >
      {children}
    </span>
  )
}

const never = () => () => {}
const modifierKey = () => (/Mac|iPhone|iPad/.test(navigator.userAgent) ? 'Cmd' : 'Ctrl')
/** The key a shortcut is held with: Cmd on a Mac, as Laper writes it, and Ctrl elsewhere (D31); Cmd until the browser says which. */
const useModifierKey = () => useSyncExternalStore(never, modifierKey, () => 'Cmd')

/**
 * Keys to press, as Laper's (Ml): a keycap each, `mod` standing for the platform's modifier,
 * joined by a faint + when they are pressed together. A hint for the pointer's user; what it
 * does is said in words by what it is on.
 */
export function Kbd({ keys }: { keys: readonly string[] }) {
  const mod = useModifierKey()
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1">
      {keys.map((key, index) => (
        <span key={key} className="contents">
          {index > 0 && <span className="px-0.5 text-micro text-ink-3">+</span>}
          <kbd className={`${KEYCAP} font-sans tracking-wider`}>{key === 'mod' ? mod : key}</kbd>
        </span>
      ))}
    </span>
  )
}
