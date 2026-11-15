import { Meter as BaseMeter } from '@base-ui/react/meter'
import { createContext, use } from 'react'

import { Skeleton } from './skeleton'

/** How full a meter is: fine, getting full, or nearly out. */
export type MeterTone = 'ok' | 'warn' | 'danger'

const METER_TONES: readonly MeterTone[] = ['ok', 'warn', 'danger']

/** The tone of what is used, Laper's usage colour (useAIUsage p()): red past 95%, amber past 80%. */
const usedTone = (usedPct: number): MeterTone => (usedPct >= 95 ? 'danger' : usedPct >= 80 ? 'warn' : 'ok')

/** The worse of two tones. */
const worse = (a: MeterTone, b: MeterTone): MeterTone => (METER_TONES.indexOf(a) >= METER_TONES.indexOf(b) ? a : b)

const METER_FILLS: Record<MeterTone, string> = { ok: 'bg-brand', warn: 'bg-warn', danger: 'bg-danger-fill' }

/** What a Meter's bar reads its tone from. */
const MeterUsed = createContext(0)

/**
 * How much of something is used, as a bar filling up: Laper's Settings → Usage meter, 10px on
 * the muted track, its width and colour easing over 500ms. `children` are laid out around the
 * bar by its owner, which places the MeterBar among them.
 */
export function Meter(props: { usedPct: number; 'aria-label': string; className?: string; children: React.ReactNode }) {
  return (
    <BaseMeter.Root value={props.usedPct} aria-label={props['aria-label']} className={props.className}>
      <MeterUsed value={props.usedPct}>{props.children}</MeterUsed>
    </BaseMeter.Root>
  )
}

/** A bar's height: Laper's Settings → Usage meter (10px), or its Getting started bar (6px) where room is short. */
const METER_SIZES = { md: 'h-2.5', sm: 'h-1.5' }
type MeterSize = keyof typeof METER_SIZES

/**
 * The bar of a Meter, in the tone of what is used, or in `floor` where that is worse: the
 * least tone its owner knows the meter to be in, such as a line of its own it has crossed.
 */
export function MeterBar({
  floor = 'ok',
  size = 'md',
  className = '',
}: {
  floor?: MeterTone
  size?: MeterSize
  className?: string
}) {
  const tone = worse(usedTone(use(MeterUsed)), floor)
  return (
    <BaseMeter.Track className={`block ${METER_SIZES[size]} w-full overflow-hidden rounded-full bg-tray ${className}`}>
      <BaseMeter.Indicator className={`meter-fill block h-full rounded-full ${METER_FILLS[tone]}`} />
    </BaseMeter.Track>
  )
}

/** A MeterBar while what it measures is read. */
export function MeterBarSkeleton({ size = 'md', className = '' }: { size?: MeterSize; className?: string }) {
  return <Skeleton shape="control" className={`block w-full ${METER_SIZES[size]} ${className}`} />
}
