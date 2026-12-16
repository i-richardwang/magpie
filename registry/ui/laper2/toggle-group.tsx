import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { clsx } from 'clsx'
import { createContext, use, useRef } from 'react'

import { useChosenBox } from '../contract/chosen-box'
import { useScrollingRow } from '../contract/scrolling-row'
import type { ToggleGroupProps as ContractGroupProps, ToggleProps } from '../contract/toggle-group'
import { TRACK_ICON, TRACK_ITEM, TrackWords, trackClass, trackRowClass } from './track'
import { Truncate, TruncateTrigger } from './truncate'

// A few toggles side by side, in one of Laper's two bars of them. `bar`, as its editor's format
// bar (FormatBar), drawn by styles/laper2/components/toggle-group.css: a pill of frosted glass,
// each toggle its icon over its words, a mark glowing under the one that is on, sliding to the
// next one turned on; where several may be on, under each. `segmented`, as its records' filter
// chips (RecordsFilterBar): the toggles round pills in a sunken well, each one on lifted on its
// plaque, drawn on the track (styles/laper2/parts/track.css). In both the toggles stand in a row
// that scrolls sideways where they are more than it shows, fading at an end with more past it,
// and no toggle is wider than the row: its words are cut there, and shown whole on demand.

/** Whether the group's toggles are a track's items, which each reads; else they are the format bar's. */
const ON_TRACK = createContext(false)

/** The contract's ToggleGroup, in one of laper2's two looks. */
export type ToggleGroupProps<Value extends string = string> = ContractGroupProps<Value> & {
  /** `bar` unless given. */
  variant?: 'bar' | 'segmented' | undefined
}

/**
 * A toggle the keyboard reaches is brought into view, as the browser does not scroll one already
 * partly in sight (useScrollingRow); a pressed one is left where it is, under the pointer.
 */
export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const {
    'aria-label': label,
    value,
    onValueChange,
    multiple = false,
    disabled,
    variant = 'bar',
    children,
    className,
  } = props
  const onTrack = variant === 'segmented'
  const row = useRef<HTMLDivElement>(null)
  const scrolling = useScrollingRow(row, null)
  const mark = useChosenBox(row, onTrack || multiple ? null : 'data-pressed', markUnder)
  return (
    <ON_TRACK value={onTrack}>
      <div
        className={clsx(
          onTrack ? trackClass('views', 'chips') : ['laper2-toggle-group', multiple && 'laper2-toggle-group-multiple'],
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
          className={onTrack ? trackRowClass('scrolls') : 'laper2-toggle-group-row'}
        >
          {children}
          {mark && <span aria-hidden="true" className="laper2-toggle-group-mark" style={mark} />}
        </BaseToggleGroup>
      </div>
    </ON_TRACK>
  )
}

/**
 * On the format bar, its icon over its words, at least 66px wide and as wide as its words set in
 * medium whether it is on or not, so turning one on moves none beside it.
 */
export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  const onTrack = use(ON_TRACK)
  return (
    <TruncateTrigger>
      <BaseToggle<Value> value={value} disabled={disabled} className={onTrack ? TRACK_ITEM : 'laper2-toggle'}>
        {icon && (
          <span aria-hidden="true" className={onTrack ? TRACK_ICON : 'laper2-toggle-icon'}>
            {icon}
          </span>
        )}
        {onTrack ? (
          <TrackWords>{label}</TrackWords>
        ) : (
          <span data-words={label} className="laper2-toggle-words">
            <Truncate>{label}</Truncate>
          </span>
        )}
      </BaseToggle>
    </TruncateTrigger>
  )
}

/**
 * Where the mark lies under the toggle that is on: across its middle 80%, just under its foot,
 * where the row cuts off all but the glow it casts upward, as Laper's does.
 */
function markUnder(on: HTMLElement) {
  return {
    left: on.offsetLeft + on.offsetWidth * 0.1,
    top: on.offsetTop + on.offsetHeight,
    width: on.offsetWidth * 0.8,
  }
}
