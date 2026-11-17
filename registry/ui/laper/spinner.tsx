import { Progress } from '@base-ui/react/progress'

import { useLabels } from '../contract/labels'
import type { SpinnerProps as ContractProps, SpinnerSize } from '../contract/spinner'

/**
 * Laper's loader sizes for each place: beside a small label or in a line of text, the 14px and
 * 16px it turns at inside its controls; alone in a panel, its page loader's 32px.
 */
const SPINNER_SIZES: Record<SpinnerSize, number> = { sm: 14, md: 16, lg: 32 }

/** The contract's Spinner, which a control may also size in pixels, to its own geometry: its own arc, then, in its own colour. */
export type SpinnerProps = Omit<ContractProps, 'size'> & { size?: SpinnerSize | number }

/**
 * Laper's loading arc (its ap): a quarter of a circle with round ends, a stroke a twelfth of
 * its size (2px at least), turning every 0.8s. Alone in a panel (`lg`) it is the page loader,
 * in the brand; beside words, or sized in pixels by a control (a button's 14 to 18px), it takes
 * the colour of what holds it. Named, it is a progress bar whose end is not known.
 */
export function Spinner({ size = 'md', 'aria-label': label }: SpinnerProps) {
  const labels = useLabels()
  const px = typeof size === 'number' ? size : SPINNER_SIZES[size]
  const stroke = Math.max(2, Math.round(px / 12))
  const r = (px - stroke) / 2
  const length = 2 * Math.PI * r
  const arc = (
    <svg
      aria-hidden="true"
      width={px}
      height={px}
      viewBox={`0 0 ${px} ${px}`}
      className={`block shrink-0 animate-spin-arc ${size === 'lg' ? 'text-brand' : ''}`}
    >
      <circle
        cx={px / 2}
        cy={px / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={`${length / 4} ${(3 * length) / 4}`}
        strokeLinecap="round"
      />
    </svg>
  )
  if (label === undefined) return arc
  return (
    <Progress.Root
      value={null}
      aria-label={label}
      getAriaValueText={() => labels.inProgress}
      render={<span />}
      className="inline-flex shrink-0"
    >
      {arc}
    </Progress.Root>
  )
}
