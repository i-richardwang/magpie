import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { useScrollingRow } from '../contract/scrolling-row'
import type { ToggleGroupProps as ContractGroupProps, ToggleProps } from '../contract/toggle-group'
import { Truncate, TruncateTrigger } from './truncate'

// A few toggles side by side, drawn by styles/cromma/components/toggle-group.css: `pills`, flat
// and round, as CrommaCode's statistics are grouped by one; `chips`, squarer and edged, as its
// suggestion board is filtered by them. The toggles stand in a row that scrolls sideways where
// they are more than it shows, fading at an end with more past it, and no toggle is wider than
// the row: its words are cut there, and shown whole on demand.

const VARIANTS = {
  pills: 'cromma-toggle-group-pills',
  chips: 'cromma-toggle-group-chips',
}

/** The contract's ToggleGroup, in one of cromma's two looks. */
export type ToggleGroupProps<Value extends string = string> = ContractGroupProps<Value> & {
  /** `pills` unless given. */
  variant?: keyof typeof VARIANTS | undefined
}

/**
 * A toggle the keyboard reaches is brought into view, as the browser does not scroll one already
 * partly in sight (useScrollingRow); a pressed one is left where it is, under the pointer.
 */
export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const { variant = 'pills', multiple = false, className, ...rest } = props
  const row = useRef<HTMLDivElement>(null)
  const scrolling = useScrollingRow(row, null)
  return (
    <BaseToggleGroup<Value>
      ref={row}
      {...rest}
      multiple={multiple}
      {...scrolling}
      className={clsx('cromma-toggle-group', VARIANTS[variant], className)}
    />
  )
}

export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  return (
    <TruncateTrigger>
      <BaseToggle<Value> value={value} disabled={disabled} className="cromma-toggle">
        {icon && (
          <span aria-hidden="true" className="cromma-toggle-icon">
            {icon}
          </span>
        )}
        <span className="cromma-toggle-words">
          <Truncate>{label}</Truncate>
        </span>
      </BaseToggle>
    </TruncateTrigger>
  )
}
