import { Meter as BaseMeter } from '@base-ui/react/meter'
import { createContext, use } from 'react'

import { Skeleton } from './motion'

// Marks that stand for something beside the words they go with: a swatch for a colour the
// data is drawn in, a dot for a state, a keycap for a mode or a rank, and the meter of how
// much of something is used.

/** Centred on its line, in a flex row or in running text. */
const INLINE_MARK = 'inline-block shrink-0 self-center align-middle'

const SWATCH_SIZES = {
  /** Beside a name or a figure: in a legend, a table, a readout. */
  sm: 'size-2',
  /** Beside a dialog's title. */
  md: 'size-2.5',
}

/** The colour a series, a segment or a row is drawn in, as a small square by its name (Laper's chart swatch, 1px corners). */
export function Swatch({ color, size = 'sm' }: { color: string; size?: keyof typeof SWATCH_SIZES }) {
  return (
    <span
      aria-hidden="true"
      className={`${INLINE_MARK} rounded-swatch ${SWATCH_SIZES[size]}`}
      style={{ backgroundColor: color }}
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

/**
 * A quiet word set beside a title or a name, for a mode the whole page is in, such as 演练模式,
 * or what sets a row apart, such as 已设置: Laper's keycap (t3). It stands out of the line it
 * sits on rather than heightening it, so a row with one is as tall as the rows without.
 */
export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="keycap -my-1 inline-flex h-6 min-w-12 items-center justify-center rounded-lg px-2 text-micro font-semibold whitespace-nowrap text-ink-2 select-none">
      {children}
    </span>
  )
}

/**
 * A place in an order, as Laper's leaderboard ranks are: a small keycap with the number,
 * read out by its label ("第 1 顺位"). The one that is active is in the brand; the rest are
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

/** How full a meter is: fine, getting full, or nearly out. */
export type MeterTone = 'ok' | 'warn' | 'danger'

const METER_TONES: readonly MeterTone[] = ['ok', 'warn', 'danger']

/** The tone of what is used, Laper's usage colour (useAIUsage p()): red past 95%, amber past 80%. */
const usedTone = (usedPct: number): MeterTone => (usedPct >= 95 ? 'danger' : usedPct >= 80 ? 'warn' : 'ok')

/** The worse of two tones. */
const worse = (a: MeterTone, b: MeterTone): MeterTone => (METER_TONES.indexOf(a) >= METER_TONES.indexOf(b) ? a : b)

const METER_FILLS: Record<MeterTone, string> = { ok: 'bg-brand', warn: 'bg-warn', danger: 'bg-danger-fill' }

/** What a Meter's bar reads its tone from. */
const MeterUsed = createContext(0)

/**
 * How much of something is used, as a bar filling up: Laper's Settings → Usage meter, 10px on
 * the muted track, its width and colour easing over 500ms. `children` are laid out around the
 * bar by its owner, which places the MeterBar among them.
 */
export function Meter(props: { usedPct: number; 'aria-label': string; className?: string; children: React.ReactNode }) {
  return (
    <BaseMeter.Root value={props.usedPct} aria-label={props['aria-label']} className={props.className}>
      <MeterUsed value={props.usedPct}>{props.children}</MeterUsed>
    </BaseMeter.Root>
  )
}

/** A bar's height: Laper's Settings → Usage meter (10px), or its Getting started bar (6px) where room is short. */
const METER_SIZES = { md: 'h-2.5', sm: 'h-1.5' }
type MeterSize = keyof typeof METER_SIZES

/**
 * The bar of a Meter, in the tone of what is used, or in `floor` where that is worse: the
 * least tone its owner knows the meter to be in, such as a pace or a reserve line it has crossed.
 */
export function MeterBar({
  floor = 'ok',
  size = 'md',
  className = '',
}: {
  floor?: MeterTone
  size?: MeterSize
  className?: string
}) {
  const tone = worse(usedTone(use(MeterUsed)), floor)
  return (
    <BaseMeter.Track className={`block ${METER_SIZES[size]} w-full overflow-hidden rounded-full bg-tray ${className}`}>
      <BaseMeter.Indicator className={`meter-fill block h-full rounded-full ${METER_FILLS[tone]}`} />
    </BaseMeter.Track>
  )
}

/** A MeterBar while what it measures is read. */
export function MeterBarSkeleton({ size = 'md', className = '' }: { size?: MeterSize; className?: string }) {
  return <Skeleton shape="control" className={`block w-full ${METER_SIZES[size]} ${className}`} />
}

/**
 * A row of a chart's legend that picks its series out: lit under the pointer, and while
 * pressed. What it shows is its children's.
 */
export function LegendItem(props: {
  pressed: boolean
  onPressedChange: (pressed: boolean) => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={props.pressed}
      onClick={() => props.onPressedChange(!props.pressed)}
      className="legend-item block w-full cursor-pointer rounded-lg text-left"
    >
      {props.children}
    </button>
  )
}
