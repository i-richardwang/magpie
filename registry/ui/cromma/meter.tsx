import { Meter as BaseMeter } from '@base-ui/react/meter'
import { clsx } from 'clsx'

import type { MeterProps, MeterSize, MeterTone } from '../contract/meter'

const SIZES: Record<MeterSize, string> = {
  sm: 'cromma-progress-sm',
  md: 'cromma-progress-md',
}

const TONES: Record<MeterTone, string> = {
  success: 'cromma-meter-success',
  warning: 'cromma-meter-warning',
  danger: 'cromma-meter-danger',
}

/**
 * A measurement within a known range, as the bars of CrommaCode's usage page
 * (styles/cromma/parts/progress.css), filled in the blue its charts start from, or in the hue of
 * the tone it is given (styles/cromma/components/meter.css).
 */
export function Meter(props: MeterProps) {
  const { size = 'md', tone, className, ...rest } = props
  return (
    <BaseMeter.Root {...rest} className={clsx('cromma-progress', SIZES[size], tone && TONES[tone], className)}>
      <BaseMeter.Track className="cromma-progress-track">
        <BaseMeter.Indicator className="cromma-progress-indicator" />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}
