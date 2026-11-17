import { Progress as BaseProgress } from '@base-ui/react/progress'
import { clsx } from 'clsx'

import type { ProgressProps, ProgressSize } from '../contract/progress'

// How far a task has got, drawn by styles/wren/components/progress.css: a thin round bar in
// the brand colour on a faint track, easing to each new width. It draws the ratio only; the
// count is written beside it by the caller.

const SIZES: Record<ProgressSize, string> = {
  sm: 'wren-progress-sm',
  md: 'wren-progress-md',
}

export function Progress(props: ProgressProps) {
  const { size = 'md', className, ...rest } = props
  return (
    <BaseProgress.Root {...rest} className={clsx('wren-progress', SIZES[size], className)}>
      <BaseProgress.Track className="wren-progress-track">
        <BaseProgress.Indicator className="wren-progress-indicator" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
