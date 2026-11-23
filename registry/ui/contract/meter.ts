import type { Meter } from '@base-ui/react/meter'

import type { Tone } from './tone'

/**
 * The state a reading is in, as its caller judges it: well within bounds (`success`), nearing
 * a limit (`warning`), at or past it (`danger`).
 */
export type MeterTone = Extract<Tone, 'success' | 'warning' | 'danger'>

/** A bar under a figure or in a row (`sm`), or one that is the point of its card (`md`). */
export type MeterSize = 'sm' | 'md'

/**
 * A measurement within a known range, as a bar filled to it: how much of a quota is used, a
 * score, a level. Base UI's Meter, which says it to a screen reader as a meter with its value,
 * so it takes what that takes (`value`, `min`, `max`, how the value is written out), less what
 * would redraw it. What a task has done so far is a Progress, not a Meter.
 *
 * The bar is drawn alone: the figure and the words around it are the caller's, laid out
 * beside it, and its name says what it measures.
 */
export interface MeterProps
  extends Omit<Meter.Root.Props, 'className' | 'style' | 'render' | 'children' | 'aria-label'> {
  /** What it measures, as a screen reader says it: "Storage used". */
  'aria-label': string
  /** `md` unless given. */
  size?: MeterSize | undefined
  /**
   * The state the reading is in, drawn in the bar's colour. It is in a tone only when given
   * one: unless given, it is drawn in the style's plain fill, however full. A meter of what is
   * used against a limit reads its tone with `usageTone`.
   */
  tone?: MeterTone | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/** How full, in hundredths, a meter of what is used stands at a limit (`danger`) or nearing one (`warning`). */
const NEAR_LIMIT = { warning: 80, danger: 95 }

/**
 * The tone of a meter of what is used against a limit (a quota, a plan's seats), for its
 * caller to give it: `warning` from 80% of the range, `danger` from 95%, `success` below.
 * A meter is in no tone it is not given, so a usage meter that warns as it fills asks for it:
 * `<Meter value={used} max={limit} tone={usageTone(used, limit)} />`.
 */
export function usageTone(value: number, max = 100, min = 0): MeterTone {
  const used = max > min ? ((value - min) / (max - min)) * 100 : 0
  return used >= NEAR_LIMIT.danger ? 'danger' : used >= NEAR_LIMIT.warning ? 'warning' : 'success'
}

declare module './components' {
  interface Contract {
    Meter: MeterProps
  }
}
