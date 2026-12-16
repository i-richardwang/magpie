import { Progress as BaseProgress } from '@base-ui/react/progress'
import { clsx } from 'clsx'

import type { ProgressProps, ProgressSize } from '../contract/progress'

// How far a task has got, drawn by styles/laper2/parts/progress.css as Laper's Progress is: a
// fully round bar in the brand on the muted grey, easing to each new width (progress.css). It
// draws the ratio only; the count is written beside it by the caller.

/** Laper's Progress at `medium` (6px), or `small` (4px) under a figure or in a row. */
const SIZES: Record<ProgressSize, string> = {
  sm: 'laper2-progress-sm',
  md: 'laper2-progress-md',
}

export function Progress(props: ProgressProps) {
  const { size = 'md', className, ...rest } = props
  return (
    <BaseProgress.Root {...rest} className={clsx('laper2-progress', SIZES[size], className)}>
      <BaseProgress.Track className="laper2-progress-track">
        <BaseProgress.Indicator className="laper2-progress-indicator" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
