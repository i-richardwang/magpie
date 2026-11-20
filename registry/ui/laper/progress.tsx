import { Progress as BaseProgress } from '@base-ui/react/progress'

import type { ProgressProps, ProgressSize } from '../contract/progress'

/** A bar's height: Laper's Progress at its own size (medium, 6px), or its small one (4px). */
const PROGRESS_SIZES: Record<ProgressSize, string> = { md: 'h-1.5', sm: 'h-1' }

/**
 * How far a task has got, drawn as Laper's Progress (its design gallery's): a round muted
 * track, and a flat fill in the brand, round at its end, easing to each new value over 300ms.
 */
export function Progress(props: ProgressProps) {
  const { size = 'md', className = '', ...rest } = props
  return (
    <BaseProgress.Root {...rest} className={className}>
      <BaseProgress.Track
        className={`relative block ${PROGRESS_SIZES[size]} w-full overflow-hidden rounded-full bg-tray`}
      >
        <BaseProgress.Indicator className="block h-full rounded-full bg-brand transition-[width] duration-(--duration-move) ease-standard" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
