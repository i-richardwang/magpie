import type { SpinnerProps as ContractProps, SpinnerSize } from '../contract/spinner'
import { SpinnerRoot } from '../contract/spinner'

/**
 * Laper's loader sizes for each place: beside a small label or in a line of text, the 14px and
 * 16px it turns at inside its controls; alone in a panel, its page loader's 32px.
 */
const SPINNER_SIZES: Record<SpinnerSize, number> = { sm: 14, md: 16, lg: 32 }

/** The contract's Spinner, which a control may also size in pixels, to its own geometry: its own arc, then, in its own colour. */
export type SpinnerProps = Omit<ContractProps, 'size'> & { size?: SpinnerSize | number | undefined }

/**
 * A quarter of the circle as a dash and the rest as its gap. The circle's diameter is the
 * drawing's side, and a dash's percentages are of that side, so its length is π times 100%.
 */
const QUARTER = `${25 * Math.PI}% ${75 * Math.PI}%`

/**
 * Laper's loading arc (its ap): a quarter of a circle with round ends, a stroke a twelfth of
 * its size (2px at least), turning every 0.8s, in the colour of what holds it. Given `size` in
 * pixels it is that size; given none, it fills what holds it, as an icon's slot sizes the arc
 * that stands in the icon's place, on the 2px stroke Laper's arc has at every size a control
 * gives it. It is drawn in fractions of its box, padded by half its stroke, rather than on a
 * viewBox, so the stroke keeps its pixels at whatever size the box is given.
 */
export function SpinnerArc({ size, className = '' }: { size?: number | undefined; className?: string | undefined }) {
  const stroke = size === undefined ? 2 : Math.max(2, Math.round(size / 12))
  return (
    <svg
      aria-hidden="true"
      style={{ width: size, height: size, padding: stroke / 2 }}
      className={`block own:size-full shrink-0 overflow-visible animate-spin-arc ${className}`}
    >
      <circle
        cx="50%"
        cy="50%"
        r="50%"
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={QUARTER}
        strokeLinecap="round"
      />
    </svg>
  )
}

/**
 * Laper's loading arc at a size. Alone in a panel (`lg`) it is the page loader, in the brand;
 * beside words, or sized in pixels by a control (a button's 14 to 18px), it takes the colour of
 * what holds it. Named, it is a progress bar whose end is not known.
 */
export function Spinner({ size = 'md', 'aria-label': label }: SpinnerProps) {
  return (
    <SpinnerRoot aria-label={label} className="inline-flex shrink-0">
      <SpinnerArc
        size={typeof size === 'number' ? size : SPINNER_SIZES[size]}
        className={size === 'lg' ? 'text-brand' : ''}
      />
    </SpinnerRoot>
  )
}
