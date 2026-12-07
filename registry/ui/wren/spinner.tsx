import { clsx } from 'clsx'
import { LoaderCircle } from 'lucide-react'

import type { SpinnerProps, SpinnerSize } from '../contract/spinner'
import { SpinnerRoot } from '../contract/spinner'

// Work under way, drawn by styles/wren/components/spinner.css: Lucide's loader, an open circle
// turning in the secondary ink inside a box of its size, at the pace its sheet sets. Its turn is
// one of the two animations base.css keeps running for a reader who prefers less motion.

const SIZES: Record<SpinnerSize, string> = {
  sm: 'wren-spinner-sm',
  md: 'wren-spinner-md',
  lg: 'wren-spinner-lg',
}

export function Spinner({ size = 'md', 'aria-label': label }: SpinnerProps) {
  return (
    <SpinnerRoot aria-label={label} className="wren-spinner-named">
      <span aria-hidden="true" className={clsx('wren-spinner-box', SIZES[size])}>
        <LoaderCircle className="wren-spinner" />
      </span>
    </SpinnerRoot>
  )
}
