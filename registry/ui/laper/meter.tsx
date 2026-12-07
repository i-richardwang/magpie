import { Meter as BaseMeter } from '@base-ui/react/meter'

import type { MeterProps, MeterSize, MeterTone } from '../contract/meter'
import { Skeleton } from './skeleton'

/** A bar's fill where the caller gives the reading no tone: the brand's, as Laper's usage meter is. */
const METER_FILL = 'bg-brand'

/**
 * A bar's fill in a tone, as Laper's usage meters are: the brand's well short of the limit, then
 * amber, then red.
 */
const TONE_FILLS: Record<MeterTone, string> = {
  success: 'bg-brand',
  warning: 'bg-warning',
  danger: 'bg-danger-fill',
}

/** A bar's height: Laper's Settings → Usage meter (10px), or its Getting started bar (6px) where room is short. */
const METER_SIZES: Record<MeterSize, string> = { md: 'own:h-2.5', sm: 'own:h-1.5' }

/**
 * How much of something is used, as a bar filling up: Laper's Settings → Usage meter, on the
 * muted track, its width and colour easing over 500ms. It is in a tone only when given one;
 * Laper's usage meters turn amber and red as they fill, which a caller asks of it with the
 * contract's `usageTone`.
 */
export function Meter(props: MeterProps) {
  const { size = 'md', tone, className = '', ...rest } = props
  return (
    <BaseMeter.Root {...rest} className={className}>
      <BaseMeter.Track className={`block ${METER_SIZES[size]} w-full overflow-hidden rounded-full bg-tray`}>
        <BaseMeter.Indicator
          className={`meter-fill block h-full rounded-full ${tone ? TONE_FILLS[tone] : METER_FILL}`}
        />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}

/** A Meter while what it measures is read. */
export function MeterSkeleton({
  size = 'md',
  className = '',
}: {
  size?: MeterSize | undefined
  className?: string | undefined
}) {
  return <Skeleton shape="control" className={`block own:w-full ${METER_SIZES[size]} ${className}`} />
}
