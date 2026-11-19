import type { SpringOptions, Transition } from 'motion'

import { prefersReducedMotion } from '../contract/motion'

// What wren moves with a spring rather than a stylesheet's transition comes here for it, so
// that all of it ends at once for a reader who prefers less motion, as the stylesheet's does
// (styles/wren/base.css).

const INSTANT: Transition = { duration: 0 }

/** A component's own spring: a press, a switch's thumb. */
export const springTransition = (spring: Pick<SpringOptions, 'damping' | 'mass' | 'stiffness'>): Transition =>
  prefersReducedMotion() ? INSTANT : { ...spring, type: 'spring' }
