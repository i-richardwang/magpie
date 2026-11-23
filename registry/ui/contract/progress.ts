import type { Progress } from '@base-ui/react/progress'

/** A thin bar under a figure or in a table's cell (`sm`), or one that stands on its own (`md`). */
export type ProgressSize = 'sm' | 'md'

/**
 * How far a task has got, as a bar filling toward its end: files uploaded, rows imported,
 * steps run. Base UI's Progress, which says it to a screen reader as a progress bar with how
 * much is done, so it takes what that takes (`value`, `min`, `max`, how the value is written
 * out), less what would redraw it. A measurement that is not on its way anywhere (how much of
 * a quota is used) is a Meter.
 *
 * Its `value` is a number: a task whose end is not known is shown by a Spinner. The bar is
 * drawn alone: the count and the words around it are the caller's, laid out beside it, and
 * its name says what is under way.
 */
export interface ProgressProps
  extends Omit<Progress.Root.Props, 'className' | 'style' | 'render' | 'children' | 'aria-label' | 'value'> {
  /** How much is done, between `min` and `max` (0 and 100 unless given). */
  value: number
  /** What is under way, as a screen reader says it: "Uploading report.pdf". */
  'aria-label': string
  /** `md` unless given. */
  size?: ProgressSize | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

declare module './components' {
  interface Contract {
    Progress: ProgressProps
  }
}
