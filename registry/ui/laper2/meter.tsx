import { Meter as BaseMeter } from '@base-ui/react/meter'
import { clsx } from 'clsx'

import type { MeterProps, MeterSize, MeterTone } from '../contract/meter'
import { Skeleton } from './skeleton'

// A measurement within a known range, drawn by styles/laper2/components/meter.css on the bar
// Laper's Progress is (progress.css), as Laper's Context page draws how much of a model's window
// is used: 10px tall on the border's grey at 60%, filled in the brand, or 6px where room is
// short. It is in a tone only when given one, its fill then in the tone's hue as Laper's
// Progress variants are; Laper's usage bars turn no colour as they fill, which a caller asks of
// it with the contract's `usageTone`.

const SIZES: Record<MeterSize, string> = {
  sm: 'laper2-meter-sm',
  md: 'laper2-meter-md',
}

const TONES: Record<MeterTone, string> = {
  success: 'laper2-meter-success',
  warning: 'laper2-meter-warning',
  danger: 'laper2-meter-danger',
}

export function Meter(props: MeterProps) {
  const { size = 'md', tone, className, ...rest } = props
  return (
    <BaseMeter.Root
      {...rest}
      className={clsx('laper2-progress laper2-meter', SIZES[size], tone && TONES[tone], className)}
    >
      <BaseMeter.Track className="laper2-progress-track">
        <BaseMeter.Indicator className="laper2-progress-indicator" />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}

/** A Meter while what it measures is read: Laper's Skeleton in the bar's place, at its height and fully round. laper2's own. */
export function MeterSkeleton({
  size = 'md',
  className,
}: {
  size?: MeterSize | undefined
  className?: string | undefined
}) {
  return <Skeleton shape="control" className={clsx('laper2-meter-skeleton', SIZES[size], className)} />
}
