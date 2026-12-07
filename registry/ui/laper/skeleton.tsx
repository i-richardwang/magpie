import { useId } from 'react'

import type { SkeletonProps } from '../contract/skeleton'

const SKELETON_SHAPES = {
  /**
   * Words or a figure, set in the line they will fill: as tall as the type around it unless
   * its owner gives it a height (skeleton-text), so the line keeps the height it will have, and
   * no wider than the line, where the words would be cut (a narrow column's); Laper's text
   * placeholders' 4px corners.
   */
  text: 'skeleton-text inline-block align-middle rounded-sm',
  /** A field or a select, as large as its owner makes it (Laper's rounded-xl). */
  block: 'block rounded-xl',
  /** A chart's plot (Laper's rounded-md chart block). */
  plot: 'block rounded-md',
  /** A control, a segmented one or a pill, or a meter's bar, as large as its owner makes it. */
  control: 'block rounded-full',
}

/**
 * Two numbers in [0, 1) that are always the same for the same text: a stable stand-in for
 * random ones, where something drawn should vary but never between renders.
 */
function hashUnits(text: string): [number, number] {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  // Mixed once more, so texts a character apart, like consecutive days, land far apart.
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  hash = (hash ^ (hash >>> 16)) >>> 0
  return [(hash & 0xffff) / 0x10000, (hash >>> 16) / 0x10000]
}

/**
 * Something still loading, held in the place and the shape it will have. Its width is its
 * owner's. Each sweeps at its own pace, 1.3–1.7s as Laper's do, from its own point, so a page
 * of them never flashes in step; the pace comes from its id, so it holds across renders.
 * `shape` is Laper's own: what it stands for, `text` unless given.
 */
export function Skeleton({
  shape = 'text',
  className,
}: SkeletonProps & { shape?: keyof typeof SKELETON_SHAPES | undefined }) {
  const [pace, phase] = hashUnits(useId())
  const duration = 1300 + pace * 400
  const style = {
    '--skeleton-duration': `${Math.round(duration)}ms`,
    '--skeleton-delay': `${-Math.round(phase * duration)}ms`,
  } as React.CSSProperties
  return <span aria-hidden="true" style={style} className={`skeleton ${SKELETON_SHAPES[shape]} ${className}`} />
}
