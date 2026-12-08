import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { clsx } from 'clsx'
import { createContext, use, useRef } from 'react'

import { useScrollingRow } from '../contract/scrolling-row'
import type { ToggleGroupProps as ContractGroupProps, ToggleProps } from '../contract/toggle-group'
import type { TrackSize } from './track'
import { TRACK_ICON, TRACK_ITEM, TrackWords, trackClass, trackRowClass } from './track'
import { Truncate, TruncateTrigger } from './truncate'

// A few toggles side by side, in one of three looks: joined in an outlined box, or apart with no
// edge, drawn by styles/wren/components/toggle-group.css; or on the edged track a Segmented is
// drawn on (styles/wren/parts/track.css), each toggle that is on lifted on its own ground, the
// look a group where several may be on takes unless told otherwise. Each toggle shows its icon
// before its words. In every look the toggles stand in a row inside what the look draws round
// them, which scrolls sideways where they are more than it shows, fading at an end with more
// past it. No toggle is wider than the row: its words are cut there, and shown whole on demand.

const LOOKS = {
  outlined: 'wren-toggle-group-outlined',
  borderless: 'wren-toggle-group-borderless',
}

const SIZES: Record<TrackSize, string> = {
  sm: 'wren-toggle-group-sm',
  md: 'wren-toggle-group-md',
}

type Variant = keyof typeof LOOKS | 'segmented'

/**
 * Whether the group's toggles are a track's items, which each reads; else the look and the size
 * round them say how they are drawn.
 */
const ON_TRACK = createContext(false)

/** The contract's ToggleGroup, with wren's looks and its smaller size. */
export type ToggleGroupProps<Value extends string = string> = ContractGroupProps<Value> & {
  /** `segmented` where several may be on, `outlined` unless given. */
  variant?: Variant | undefined
  /** `md` unless given. */
  size?: TrackSize | undefined
}

/**
 * A toggle the keyboard reaches is brought into view, as the browser does not scroll one already
 * partly in sight (useScrollingRow); a pressed one is left where it is, under the pointer.
 */
export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const { 'aria-label': label, value, onValueChange, multiple = false, disabled, children, className } = props
  const variant = props.variant ?? (multiple ? 'segmented' : 'outlined')
  const size = props.size ?? 'md'
  const onTrack = variant === 'segmented'
  const row = useRef<HTMLDivElement>(null)
  const scrolling = useScrollingRow(row, null)
  return (
    <ON_TRACK value={onTrack}>
      <div
        className={clsx(
          onTrack ? trackClass('choice', size) : ['wren-toggle-group', LOOKS[variant], SIZES[size]],
          className,
        )}
      >
        <BaseToggleGroup<Value>
          ref={row}
          aria-label={label}
          value={value}
          onValueChange={onValueChange}
          multiple={multiple}
          disabled={disabled}
          {...scrolling}
          className={onTrack ? trackRowClass('scrolls') : 'wren-toggle-group-row'}
        >
          {children}
        </BaseToggleGroup>
      </div>
    </ON_TRACK>
  )
}

export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  const onTrack = use(ON_TRACK)
  return (
    <TruncateTrigger>
      <BaseToggle<Value> value={value} disabled={disabled} className={onTrack ? TRACK_ITEM : 'wren-toggle'}>
        {icon && (
          <span aria-hidden="true" className={onTrack ? TRACK_ICON : 'wren-toggle-icon'}>
            {icon}
          </span>
        )}
        {onTrack ? (
          <TrackWords>{label}</TrackWords>
        ) : (
          <span className="wren-toggle-words">
            <Truncate>{label}</Truncate>
          </span>
        )}
      </BaseToggle>
    </TruncateTrigger>
  )
}
