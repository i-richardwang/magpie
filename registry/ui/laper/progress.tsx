import { Progress as BaseProgress } from '@base-ui/react/progress'

import type { ProgressProps, ProgressSize } from '../contract/progress'

/** A bar's height, a Meter's: 10px, or 6px where room is short. */
const PROGRESS_SIZES: Record<ProgressSize, string> = { md: 'h-2.5', sm: 'h-1.5' }

/**
 * How far a task has got, drawn as Laper's Meter is: a brand fill on the muted track, easing
 * to each new width as the work moves on.
 */
export function Progress(props: ProgressProps) {
  const { size = 'md', className = '', ...rest } = props
  return (
    <BaseProgress.Root {...rest} className={className}>
      <BaseProgress.Track className={`block ${PROGRESS_SIZES[size]} w-full overflow-hidden rounded-full bg-tray`}>
        <BaseProgress.Indicator className="meter-fill block h-full rounded-full bg-brand" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
