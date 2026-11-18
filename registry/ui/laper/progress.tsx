import { Progress as BaseProgress } from '@base-ui/react/progress'
import { useEffect, useRef, useState } from 'react'

import type { ProgressProps, ProgressSize } from '../contract/progress'

/** A bar's height: Laper's progress bar (Pg) as it is unless given one (8px), or as its Getting started card sets it (6px). */
const PROGRESS_SIZES: Record<ProgressSize, string> = { md: 'h-2', sm: 'h-1.5' }

/**
 * How long the fill takes to reach a new share of the whole, by Laper's rule (Pg's lwe): a
 * first short step from nothing, to 30% or less, in 520ms; any other move at 6.2s for the
 * whole bar, never under 1.8s nor over 4.2s.
 */
function moveMs(from: number, to: number) {
  if (from === 0 && to <= 0.3) return 520
  return Math.round(Math.min(4200, Math.max(1800, 6200 * Math.abs(to - from))))
}

/**
 * The share the fill is drawn at, and how long its move there takes. It mounts empty and sets
 * off for the share a frame later, as Laper's does, so a bar arrives by filling.
 */
function useFill(share: number) {
  const [shown, setShown] = useState(0)
  const [ms, setMs] = useState(1800)
  // The share last set off for, which the next move is measured from.
  const drawn = useRef(0)
  useEffect(() => {
    setMs(moveMs(drawn.current, share))
    const frame = requestAnimationFrame(() => {
      drawn.current = share
      setShown(share)
    })
    return () => cancelAnimationFrame(frame)
  }, [share])
  return { shown, ms }
}

/**
 * How far a task has got, drawn as Laper's progress bar (Pg, its tone neutral: the sidebar's
 * Getting started card): a grey track, round at its ends, and a fill that deepens from the
 * page's colour to a mid grey, its leading edge softly shadowed (progress-fill). The fill
 * glides to each new value on Laper's glide curve, over as long as Laper's rule gives the move.
 * The value a screen reader is told is the true one at once; only the drawing travels.
 */
export function Progress(props: ProgressProps) {
  const { size = 'md', className = '', value, min = 0, max = 100, ...rest } = props
  const share = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0
  const { shown, ms } = useFill(share)
  return (
    <BaseProgress.Root {...rest} value={value} min={min} max={max} className={className}>
      <BaseProgress.Track
        className={`relative block ${PROGRESS_SIZES[size]} w-full overflow-hidden rounded-2xl bg-progress-track`}
      >
        <BaseProgress.Indicator
          className="progress-fill absolute inset-y-0 left-0 rounded-2xl"
          style={{ width: `${shown * 100}%`, transitionDuration: `${ms}ms` }}
        />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
