import { Meter as BaseMeter } from '@base-ui/react/meter'
import { clsx } from 'clsx'

import type { MeterProps, MeterSize, MeterTone } from '../contract/meter'

// A measurement within a known range, drawn by styles/wren/components/meter.css as wren's
// Progress is: a thin round bar on a faint track, in the brand colour unless the caller gives
// the reading a tone, which takes one of the status hues.

const SIZES: Record<MeterSize, string> = {
  sm: 'wren-meter-sm',
  md: 'wren-meter-md',
}

const TONES: Record<MeterTone, string> = {
  success: 'wren-meter-success',
  warning: 'wren-meter-warning',
  danger: 'wren-meter-danger',
}

export function Meter(props: MeterProps) {
  const { size = 'md', tone, className, ...rest } = props
  return (
    <BaseMeter.Root {...rest} className={clsx('wren-meter', SIZES[size], tone && TONES[tone], className)}>
      <BaseMeter.Track className="wren-meter-track">
        <BaseMeter.Indicator className="wren-meter-indicator" />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}
