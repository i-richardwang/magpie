import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { clsx } from 'clsx'
import { createContext, use } from 'react'

import { focusIntoView } from '../contract/focus'
import type { ToggleGroupProps as ContractGroupProps, ToggleProps } from '../contract/toggle-group'

// A few toggles side by side, drawn by styles/wren/components/toggle-group.css, in one of three
// looks: joined in an outlined box, apart with no edge, or on a Segmented's track, the look a
// group where several may be on takes unless told otherwise. Each toggle shows its icon before
// its words.

const VARIANTS = {
  outlined: 'wren-toggle-group-outlined',
  borderless: 'wren-toggle-group-borderless',
  segmented: 'wren-segmented',
}

const SIZES = {
  sm: { toggle: 'wren-toggle-sm', track: 'wren-segmented-sm' },
  md: { toggle: 'wren-toggle-md', track: 'wren-segmented-md' },
}

type Look = { variant: keyof typeof VARIANTS; size: keyof typeof SIZES }

/** How the group's toggles are drawn, which each reads. */
const LOOK = createContext<Look>({ variant: 'outlined', size: 'md' })

/** The contract's ToggleGroup, with wren's looks and its smaller size. */
export type ToggleGroupProps<Value extends string = string> = ContractGroupProps<Value> & {
  /** `segmented` where several may be on, `outlined` unless given. */
  variant?: keyof typeof VARIANTS | undefined
  /** `md` unless given. */
  size?: keyof typeof SIZES | undefined
}

/**
 * Where the toggles are more than the group shows, it scrolls sideways (toggle-group.css), and a
 * toggle the keyboard reaches is scrolled whole into view, as the browser does not scroll one
 * already partly in sight; a pressed one is left where it is, under the pointer.
 */
export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const { 'aria-label': label, value, onValueChange, multiple = false, disabled, children, className } = props
  const variant = props.variant ?? (multiple ? 'segmented' : 'outlined')
  const size = props.size ?? 'md'
  return (
    <LOOK value={{ variant, size }}>
      <BaseToggleGroup<Value>
        aria-label={label}
        value={value}
        onValueChange={onValueChange}
        multiple={multiple}
        disabled={disabled}
        onFocus={focusIntoView}
        className={clsx(
          'wren-toggle-group',
          VARIANTS[variant],
          variant === 'segmented' && SIZES[size].track,
          className,
        )}
      >
        {children}
      </BaseToggleGroup>
    </LOOK>
  )
}

export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  const { variant, size } = use(LOOK)
  return (
    <BaseToggle<Value>
      value={value}
      disabled={disabled}
      className={variant === 'segmented' ? 'wren-segmented-option' : clsx('wren-toggle', SIZES[size].toggle)}
    >
      {icon && (
        <span aria-hidden="true" className="wren-toggle-icon">
          {icon}
        </span>
      )}
      {label}
    </BaseToggle>
  )
}
