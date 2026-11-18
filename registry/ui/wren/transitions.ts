import type { SpringOptions, Transition } from 'motion'

// What wren moves with a spring rather than a stylesheet's transition comes here for it, so
// that all of it ends at once for a reader who prefers less motion, as the stylesheet's does
// (styles/wren/base.css).

const INSTANT: Transition = { duration: 0 }

/**
 * Asked when a movement starts, so it follows the preference as it is then. Nobody prefers
 * anything where there is no window, or none that can say (a test's document).
 */
export const prefersLessMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true

/** A component's own spring: a press, a switch's thumb. */
export const springTransition = (spring: Pick<SpringOptions, 'damping' | 'mass' | 'stiffness'>): Transition =>
  prefersLessMotion() ? INSTANT : { ...spring, type: 'spring' }
