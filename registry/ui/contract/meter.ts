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
  size?: MeterSize
  /**
   * The state the reading is in, drawn in the bar's colour. Unless given, the style decides,
   * in its plain fill or by a reading of the value of its own.
   */
  tone?: MeterTone
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string
}
