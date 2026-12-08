import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { clsx } from 'clsx'
import { ChevronDown, EyeOff, X } from 'lucide-react'
import { createContext, use } from 'react'

import { useLabels } from '../contract/labels'

// What a list is filtered by, drawn by styles/wren/components/filter-chips.css, in a row that
// wraps. A filter the list is narrowed by a value of is a FilterButton: a small round button
// in grey, its name and what is chosen after it, that opens the menu of its values, lit while
// any is chosen; one that is on or off alone is a FilterToggle, lit while on. A condition the
// list was asked for is a FilterChip: a round chip on a faint fill holding its value, which
// opens its menu, and a cross that takes it away, edged by a dashed line while it is kept but
// not applied. The row ends in a button that takes every filter off at once, where it is given
// one.

export interface FilterChipsProps {
  /** What the filters are of, as a screen reader names the group ("Filters"). */
  label: string
  /** FilterButtons, FilterToggles or FilterChips. */
  children: React.ReactNode
  /** Takes every filter off; given, a button at the row's end does so (`Labels.clearFilters`). */
  onClear?: (() => void) | undefined
  /** Where it sits in a layout (a margin), never how it looks. */
  className?: string | undefined
}

export function FilterChips(props: FilterChipsProps) {
  const { label, children, onClear, className } = props
  const labels = useLabels()
  return (
    <fieldset aria-label={label} className={clsx('wren-filter-chips', className)}>
      {children}
      {onClear && (
        <button type="button" className="wren-filter-button" onClick={onClear}>
          {labels.clearFilters}
        </button>
      )}
    </fieldset>
  )
}

export interface FilterButtonProps extends Omit<React.ComponentProps<'button'>, 'className' | 'style' | 'children'> {
  /** What it filters by: "City". */
  children: string
  /** The value chosen, after the name ("City: Berlin"), and the button lit. */
  value?: string | undefined
  /** How many values are chosen, said after the name in `value`'s place (`Labels.chosen`, "City: 3 chosen"), and the button lit; none is as if it were not given. */
  count?: number | undefined
}

/**
 * A filter of the values it opens a menu of. It draws a native `<button>` and passes on the
 * props and the ref it is handed, so it is given as a Menu's `trigger`, and is lit while the
 * menu is open.
 */
export function FilterButton(props: FilterButtonProps) {
  const { children, value, count, ...rest } = props
  const labels = useLabels()
  const chosen = count !== undefined && count > 0 ? labels.chosen(count) : value
  return (
    <button
      type="button"
      {...rest}
      data-active={chosen !== undefined || undefined}
      className="wren-filter-button wren-filter-button-menu"
    >
      {chosen === undefined ? children : labels.named(children, chosen)}
      <ChevronDown aria-hidden="true" className="wren-filter-button-chevron" />
    </button>
  )
}

export interface FilterToggleProps
  extends Omit<BaseToggle.Props, 'className' | 'style' | 'render' | 'nativeButton' | 'children'> {
  /** What it narrows the list to: "Open roles". */
  children: React.ReactNode
}

/** A filter that is on or off alone: Base UI's Toggle, said to be pressed while on, and lit. */
export function FilterToggle(props: FilterToggleProps) {
  const { children, ...rest } = props
  return (
    <BaseToggle {...rest} className="wren-filter-button">
      {children}
    </BaseToggle>
  )
}

/** Whether the chip's condition is kept but not applied, which its trigger shows and says. */
const OFF = createContext(false)

export interface FilterChipProps {
  /** Its condition as words, which the button taking it away is named by ("Remove Berlin"). */
  label: string
  /** Its FilterChipTrigger, the trigger of the menu that changes it. */
  children: React.ReactNode
  /** It is kept but not applied: edged by a dashed line, its words in grey. */
  off?: boolean | undefined
  /** Takes it away; given, a cross at its end does so. */
  onRemove?: (() => void) | undefined
}

/** A condition the list was asked for. */
export function FilterChip(props: FilterChipProps) {
  const { label, children, off = false, onRemove } = props
  const labels = useLabels()
  return (
    <span className={clsx('wren-filter-chip', off && 'wren-filter-chip-off', onRemove && 'wren-filter-chip-removable')}>
      <OFF value={off}>{children}</OFF>
      {onRemove && (
        <button type="button" aria-label={labels.remove(label)} className="wren-filter-chip-remove" onClick={onRemove}>
          <X aria-hidden="true" />
        </button>
      )}
    </span>
  )
}

export interface FilterChipTriggerProps
  extends Omit<React.ComponentProps<'button'>, 'className' | 'style' | 'children'> {
  /** The condition's value: "Berlin". */
  children: React.ReactNode
  /** How strongly it holds, in small grey type after the value: "Preferred". */
  note?: React.ReactNode | undefined
}

/**
 * What a FilterChip shows, which opens the menu that changes it. It draws a native `<button>`
 * and passes on the props and the ref it is handed, so it is given as a Menu's `trigger`. While
 * its chip is off, a struck eye stands before the value, and a screen reader hears so.
 */
export function FilterChipTrigger(props: FilterChipTriggerProps) {
  const { children, note, ...rest } = props
  const off = use(OFF)
  const labels = useLabels()
  return (
    <button type="button" {...rest} className="wren-filter-chip-trigger">
      {off && <EyeOff aria-hidden="true" className="wren-filter-chip-off-icon" />}
      <span className="wren-filter-chip-value">{children}</span>
      {/* The space parts the value from the note where the name is read; the row lays out none. */}
      {note && (
        <>
          {' '}
          <span className="wren-filter-chip-note">{note}</span>
        </>
      )}
      {off && <span className="sr-only">{`, ${labels.filterOff}`}</span>}
      <ChevronDown aria-hidden="true" className="wren-filter-chip-chevron" />
    </button>
  )
}
