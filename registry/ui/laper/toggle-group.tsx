import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { useRef } from 'react'

import { useChosenBox } from '../contract/chosen-box'
import { useScrollingRow } from '../contract/scrolling-row'
import type { ToggleGroupProps, ToggleProps } from '../contract/toggle-group'

// The contract's ToggleGroup, as the toggles on Laper's format bar (FormatBar, OutlineFormatBar):
// a pill of frosted glass floating over the page (the format-bar recipes), its toggles in a
// row, each its icon over its words. Narrower than its toggles, it scrolls them sideways inside
// the glass, fading at an end with more past it (scroll-fade-x), a toggle the keyboard reaches
// brought into view as in every row that scrolls (useScrollingRow), and is never held wider by
// them, in a grid's track or a row. Where at most one is on, a mark under it slides to the next
// one turned on, as Laper's under the format chosen; where several may be (Laper's bold and
// italic), each says so alone.

export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const { 'aria-label': label, value, onValueChange, multiple = false, disabled, children, className = '' } = props
  const row = useRef<HTMLDivElement>(null)
  const mark = useChosenBox(row, multiple ? null : 'data-pressed', markUnder)
  const scrolling = useScrollingRow(row, null)
  return (
    <BaseToggleGroup<Value>
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      multiple={multiple}
      disabled={disabled}
      {...scrolling}
      className={`relative inline-flex own:min-w-0 own:max-w-full ${className}`}
    >
      <span aria-hidden="true" className="format-bar-shadow" />
      <div className="format-bar-glass">
        <span aria-hidden="true" className="format-bar-gloss" />
        <span aria-hidden="true" className="format-bar-depth" />
        <span aria-hidden="true" className="format-bar-edge" />
        {/* The toggles stand 12px in from the glass's ends, and scroll and fade out up to them. */}
        <div className="relative flex max-w-full py-1">
          <div
            ref={row}
            className="relative flex max-w-full items-center overflow-x-auto overflow-y-hidden px-3 scroll-hidden scroll-fade-x"
          >
            {children}
            {mark && <span aria-hidden="true" className="format-mark" style={mark} />}
          </div>
        </div>
      </div>
    </BaseToggleGroup>
  )
}

/**
 * One of the format bar's toggles: its icon over its words, which are never cut (D92), so
 * nothing more shows them on demand.
 */
export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  return (
    <BaseToggle<Value> value={value} disabled={disabled} className="format-toggle">
      {icon && (
        <span data-slot="icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span data-slot="label" data-widest={label} className="held-width-medium">
        {label}
      </span>
    </BaseToggle>
  )
}

/**
 * Where the mark sits under the toggle that is on: across its middle 80%, under its foot, as
 * Laper's (inset-x-[10%], -bottom-0.5), where the row clips all but the glow it casts upward,
 * as Laper's does. The row scrolls sideways only, so the mark below its foot gives it nothing to
 * scroll down to.
 */
function markUnder(on: HTMLElement, row: HTMLElement) {
  const within = row.getBoundingClientRect()
  const at = on.getBoundingClientRect()
  return {
    left: at.left - within.left + row.scrollLeft + at.width * 0.1,
    top: at.bottom - within.top,
    width: at.width * 0.8,
  }
}
