import { Meter as BaseMeter } from '@base-ui/react/meter'
import { clsx } from 'clsx'

import type { MeterProps, MeterSize, MeterTone } from '../contract/meter'

// A measurement within a known range, drawn as wren's Progress is, by its classes
// (styles/wren/components/progress.css): a thin round bar on a faint track, in the brand
// colour unless the caller gives the reading a tone, which takes one of the status hues
// (meter.css).

const SIZES: Record<MeterSize, string> = {
  sm: 'wren-progress-sm',
  md: 'wren-progress-md',
}

const TONES: Record<MeterTone, string> = {
  success: 'wren-meter-success',
  warning: 'wren-meter-warning',
  danger: 'wren-meter-danger',
}

export function Meter(props: MeterProps) {
  const { size = 'md', tone, className, ...rest } = props
  return (
    <BaseMeter.Root {...rest} className={clsx('wren-progress', SIZES[size], tone && TONES[tone], className)}>
      <BaseMeter.Track className="wren-progress-track">
        <BaseMeter.Indicator className="wren-progress-indicator" />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}
