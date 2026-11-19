// Reduced motion, as every style keeps to it (docs/contract.md, Conventions): under
// `prefers-reduced-motion: reduce` what moves ends at once where it was going. A style's sheets
// see to their transitions and animations; what a component moves from script (a spring, a
// figure rolling to its value, a drawing's sweep) asks this when the movement starts, so it
// follows the preference as it is then.

/** Whether the reader asks for less motion. Nobody asks where there is no window, or none that can say (a test's document). */
export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
