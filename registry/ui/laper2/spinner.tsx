import { clsx } from 'clsx'

import type { SpinnerProps, SpinnerSize } from '../contract/spinner'
import { SpinnerRoot } from '../contract/spinner'

// Work under way, drawn by styles/laper2/components/spinner.css as Laper's pixel loader: nine
// cells in a grid lighting up in a wave, in the ink of what holds it, or the brand alone in a
// panel. A Button and an IconButton show it in their icon's place.

const SIZES: Record<SpinnerSize, string> = {
  sm: 'laper2-spinner-sm',
  md: 'laper2-spinner-md',
  lg: 'laper2-spinner-lg',
}

const CELLS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

export function Spinner({ size = 'md', 'aria-label': label }: SpinnerProps) {
  return (
    <SpinnerRoot aria-label={label} className="laper2-spinner-named">
      <span aria-hidden="true" className={clsx('laper2-spinner', SIZES[size])}>
        {CELLS.map((cell) => (
          <span key={cell} className="laper2-spinner-cell" />
        ))}
      </span>
    </SpinnerRoot>
  )
}
