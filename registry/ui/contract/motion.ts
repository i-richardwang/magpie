// Reduced motion, as every style keeps to it (docs/contract.md, Conventions): under
// `prefers-reduced-motion: reduce` what moves ends at once where it was going. A style's sheets
// see to their transitions and animations; what a component moves from script (a spring, a
// figure rolling to its value, a drawing's sweep) asks this when the movement starts, so it
// follows the preference as it is then.

import { useSyncExternalStore } from 'react'

const REDUCE = '(prefers-reduced-motion: reduce)'

/** Whether the reader asks for less motion. Nobody asks where there is no window, or none that can say (a test's document). */
export const prefersReducedMotion = () => typeof matchMedia === 'function' && matchMedia(REDUCE).matches

function subscribe(change: () => void) {
  if (typeof matchMedia !== 'function') return () => {}
  const media = matchMedia(REDUCE)
  media.addEventListener('change', change)
  return () => media.removeEventListener('change', change)
}

/** For motion that can outlive a change of preference, such as a chart's animation loop. */
export const useReducedMotion = () => useSyncExternalStore(subscribe, prefersReducedMotion, () => false)
