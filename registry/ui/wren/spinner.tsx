import { Progress } from '@base-ui/react/progress'
import { clsx } from 'clsx'
import { LoaderCircle } from 'lucide-react'

import { useLabels } from '../contract/labels'
import type { SpinnerProps, SpinnerSize } from '../contract/spinner'

// Work under way, drawn by styles/wren/components/spinner.css: Lucide's loader, an open
// circle turning in the secondary ink. It turns by `animate-spin`, the one animation base.css
// keeps running for a reader who prefers less motion, at the pace its sheet sets.

const SIZES: Record<SpinnerSize, string> = {
  sm: 'wren-spinner-sm',
  md: 'wren-spinner-md',
  lg: 'wren-spinner-lg',
}

export function Spinner({ size = 'md', 'aria-label': label }: SpinnerProps) {
  const labels = useLabels()
  const loader = <LoaderCircle aria-hidden="true" className={clsx('wren-spinner animate-spin', SIZES[size])} />
  if (label === undefined) return loader
  return (
    <Progress.Root
      value={null}
      aria-label={label}
      getAriaValueText={() => labels.inProgress}
      render={<span />}
      className="wren-spinner-named"
    >
      {loader}
    </Progress.Root>
  )
}
