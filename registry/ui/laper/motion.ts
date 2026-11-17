/** Whether the reader asks for less motion (D4). */
export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Two numbers in [0, 1) that are always the same for the same text: a stable stand-in for
 * random ones, where something drawn should vary but never between renders.
 */
export function hashUnits(text: string): [number, number] {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  // Mixed once more, so texts a character apart, like consecutive days, land far apart.
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  hash = (hash ^ (hash >>> 16)) >>> 0
  return [(hash & 0xffff) / 0x10000, (hash >>> 16) / 0x10000]
}

/** The style that puts an item `index` beats into a list's arrival; see the rise utility. */
export const staggered = (index: number): React.CSSProperties => ({ '--stagger-i': index }) as React.CSSProperties

/**
 * What a row of data does, in a list or a table, as Laper's data rows do: it rises into
 * place, and is lit under the pointer or while a control in it has the keyboard.
 */
export const DATA_ROW =
  'rise transition-colors duration-(--duration-fast) ease-standard hover:bg-hover-soft has-focus-visible:bg-hover-soft'
