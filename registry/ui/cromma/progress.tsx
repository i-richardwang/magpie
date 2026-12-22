import { Progress as BaseProgress } from '@base-ui/react/progress'
import { clsx } from 'clsx'

import type { ProgressProps, ProgressSize } from '../contract/progress'

const SIZES: Record<ProgressSize, string> = {
  sm: 'cromma-progress-sm',
  md: 'cromma-progress-md',
}

/**
 * How far a task has got, drawn by styles/cromma/parts/progress.css as CrommaCode's usage page
 * draws a bar, filled in the blue its charts start from. It draws the ratio only; the count is
 * written beside it by the caller.
 */
export function Progress(props: ProgressProps) {
  const { size = 'md', className, ...rest } = props
  return (
    <BaseProgress.Root {...rest} className={clsx('cromma-progress', SIZES[size], className)}>
      <BaseProgress.Track className="cromma-progress-track">
        <BaseProgress.Indicator className="cromma-progress-indicator" />
      </BaseProgress.Track>
    </BaseProgress.Root>
  )
}
