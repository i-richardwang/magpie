import { Meter as BaseMeter } from '@base-ui/react/meter'

import type { MeterProps as ContractProps, MeterSize, MeterTone } from '../contract/meter'
import { Skeleton } from './skeleton'

const METER_TONES: readonly MeterTone[] = ['success', 'warning', 'danger']

/** The tone of what is used, Laper's usage colour (useAIUsage p()): red past 95%, amber past 80%. */
const usedTone = (usedPct: number): MeterTone => (usedPct >= 95 ? 'danger' : usedPct >= 80 ? 'warning' : 'success')

/** The worse of two tones. */
const worse = (a: MeterTone, b: MeterTone): MeterTone => (METER_TONES.indexOf(a) >= METER_TONES.indexOf(b) ? a : b)

const METER_FILLS: Record<MeterTone, string> = {
  success: 'bg-brand',
  warning: 'bg-warning',
  danger: 'bg-danger-fill',
}

/** A bar's height: Laper's Settings → Usage meter (10px), or its Getting started bar (6px) where room is short. */
const METER_SIZES: Record<MeterSize, string> = { md: 'h-2.5', sm: 'h-1.5' }

/** The contract's Meter, and Laper's own reading of its tone. */
export type MeterProps = ContractProps & {
  /**
   * Where no tone is given, the least it is read as, should the value read better: a line of
   * its own its owner knows it to have crossed. `success` unless given.
   */
  floor?: MeterTone
}

/**
 * How much of something is used, as a bar filling up: Laper's Settings → Usage meter, on the
 * muted track, its width and colour easing over 500ms. Unless given a tone, it reads one from
 * how much is used, as Laper's does, or takes `floor` where that is worse.
 */
export function Meter(props: MeterProps) {
  const { size = 'md', tone, floor = 'success', className = '', min = 0, max = 100, ...rest } = props
  const usedPct = max > min ? ((rest.value - min) / (max - min)) * 100 : 0
  const fill = tone ?? worse(usedTone(usedPct), floor)
  return (
    <BaseMeter.Root {...rest} min={min} max={max} className={className}>
      <BaseMeter.Track className={`block ${METER_SIZES[size]} w-full overflow-hidden rounded-full bg-tray`}>
        <BaseMeter.Indicator className={`meter-fill block h-full rounded-full ${METER_FILLS[fill]}`} />
      </BaseMeter.Track>
    </BaseMeter.Root>
  )
}

/** A Meter while what it measures is read. */
export function MeterSkeleton({ size = 'md', className = '' }: { size?: MeterSize; className?: string }) {
  return <Skeleton shape="control" className={`block w-full ${METER_SIZES[size]} ${className}`} />
}
