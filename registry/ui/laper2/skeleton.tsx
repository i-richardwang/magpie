import { clsx } from 'clsx'
import { useId } from 'react'

import type { SkeletonProps } from '../contract/skeleton'

// Placeholders, drawn by styles/laper2/components/skeleton.css as Laper's Skeleton is: a block
// in the accent grey with a faint light sweeping across it, each at a pace and from a point of
// its own, so a page of them never sweeps in step; and Laper's SkeletonText, lines of it. Each
// is hidden from assistive technology; that content is loading is said once, by the region
// they fill.

/**
 * What a placeholder stands for, which rounds it (laper2's own): words or a figure in a line
 * (`text`, Laper's 4px), a field or a select (`block`, 12px), a chart's plot (`plot`, 6px), a
 * pill or a meter's bar (`control`, fully round).
 */
const SHAPES = {
  text: 'laper2-skeleton-text',
  block: 'laper2-skeleton-block',
  plot: 'laper2-skeleton-plot',
  control: 'laper2-skeleton-control',
}

/**
 * Numbers in [0, 1) that are always the same for the same text: a stable stand-in for random
 * ones, where something drawn should vary but never between renders.
 */
function units(text: string, count: number) {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  return Array.from({ length: count }, () => {
    hash = Math.imul(hash ^ (hash >>> 15), 0x2c1b3c6d)
    hash = Math.imul(hash ^ (hash >>> 12), 0x297a2d39)
    hash ^= hash >>> 15
    return (hash >>> 0) / 0x100000000
  })
}

/** Laper's sweep: its own pace in 1.3–1.7s, and a point in it to start from, both read from its id so they hold across renders. */
function useSweep() {
  const [pace = 0, phase = 0] = units(useId(), 2)
  const duration = Math.round(1300 + pace * 400)
  return {
    '--laper2-skeleton-duration': `${duration}ms`,
    '--laper2-skeleton-delay': `${-Math.round(phase * duration)}ms`,
  } as React.CSSProperties
}

/** The contract's Skeleton: one block, as wide as what holds it and 1em tall unless `className` sizes it; `shape` is laper2's own. */
export function Skeleton({ shape = 'text', className }: SkeletonProps & { shape?: keyof typeof SHAPES | undefined }) {
  return <span aria-hidden="true" style={useSweep()} className={clsx('laper2-skeleton', SHAPES[shape], className)} />
}

/**
 * Laper's SkeletonText: `lines` lines of text still loading (three unless given), 12px tall and
 * 8px apart, each as wide as a line of a paragraph is, 70–100% of what holds it, the last 35–65%.
 * laper2's own.
 */
export function SkeletonText({ lines = 3, className }: { lines?: number | undefined; className?: string | undefined }) {
  const widths = units(useId(), lines)
  return (
    <span aria-hidden="true" className={clsx('laper2-skeleton-lines', className)}>
      {widths.map((share, line) => (
        <SkeletonLine
          // biome-ignore lint/suspicious/noArrayIndexKey: lines are told apart by their place alone
          key={line}
          width={line === lines - 1 && lines > 1 ? 35 + share * 30 : 70 + share * 30}
        />
      ))}
    </span>
  )
}

function SkeletonLine({ width }: { width: number }) {
  return (
    <span style={{ ...useSweep(), width: `${width.toFixed(1)}%` }} className="laper2-skeleton laper2-skeleton-line" />
  )
}
