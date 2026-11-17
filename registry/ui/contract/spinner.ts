/** Beside a small label or a status (`sm`), in a field or a line of text (`md`), on its own in a panel (`lg`). */
export type SpinnerSize = 'sm' | 'md' | 'lg'

/**
 * A sign that work of no known length is under way, sized for where it sits and coloured as
 * the style draws it there. It keeps turning for a reader who prefers less motion: still, it
 * would read as stuck.
 *
 * Unnamed, it is hidden from assistive technology, as where it sits already says so: a button
 * that is loading says it in its name, a region being filled is `aria-busy`. Named, it is said
 * to a screen reader as a progress bar whose end is not known, by that name.
 */
export interface SpinnerProps {
  /** `md` unless given. */
  size?: SpinnerSize
  /** What is under way, where nothing else says it: "Loading results". */
  'aria-label'?: string
}
