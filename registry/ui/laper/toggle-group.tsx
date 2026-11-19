import { Toggle as BaseToggle } from '@base-ui/react/toggle'
import { ToggleGroup as BaseToggleGroup } from '@base-ui/react/toggle-group'
import { useLayoutEffect, useRef, useState } from 'react'

import type { ToggleGroupProps, ToggleProps } from '../contract/toggle-group'

// The contract's ToggleGroup, as the toggles on Laper's format bar (FormatBar, OutlineFormatBar):
// a pill of frosted glass floating over the page (the format-bar recipes), its toggles in a
// row, each its icon over its words. Where at most one is on, a mark under it slides to the
// next one turned on, as Laper's under the format chosen; where several may be (Laper's bold
// and italic), each says so alone.

export function ToggleGroup<Value extends string>(props: ToggleGroupProps<Value>) {
  const { 'aria-label': label, value, onValueChange, multiple = false, disabled, children, className = '' } = props
  const row = useRef<HTMLDivElement>(null)
  const mark = usePressedBox(row, multiple ? '' : (value[0] ?? ''))
  return (
    <BaseToggleGroup<Value>
      aria-label={label}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      multiple={multiple}
      disabled={disabled}
      className={`relative inline-flex max-w-full ${className}`}
    >
      <span aria-hidden="true" className="format-bar-shadow" />
      <div className="format-bar-glass">
        <span aria-hidden="true" className="format-bar-gloss" />
        <span aria-hidden="true" className="format-bar-depth" />
        <span aria-hidden="true" className="format-bar-edge" />
        <div className="relative flex max-w-full px-3 py-1">
          <div ref={row} className="relative flex max-w-full items-center overflow-x-auto [scrollbar-width:none]">
            {children}
            {mark && <span aria-hidden="true" className="format-mark" style={mark} />}
          </div>
        </div>
      </div>
    </BaseToggleGroup>
  )
}

/** One of the format bar's toggles: its icon over its words. */
export function Toggle<Value extends string>(props: ToggleProps<Value>) {
  const { value, label, icon, disabled } = props
  return (
    <BaseToggle<Value> value={value} disabled={disabled} title={label} className="format-toggle">
      {icon && (
        <span data-slot="icon" aria-hidden="true">
          {icon}
        </span>
      )}
      <span data-slot="label">{label}</span>
    </BaseToggle>
  )
}

/**
 * Where the mark under the toggle that is on sits in its row, kept current as the toggles
 * change size: across its middle 80%, under its foot, as Laper's (inset-x-[10%], -bottom-0.5),
 * where the row clips all but the glow it casts upward, as Laper's does.
 * None where no toggle is, or several may be, on.
 */
function usePressedBox(row: React.RefObject<HTMLDivElement | null>, pressed: string) {
  const [box, setBox] = useState<{ left: number; top: number; width: number } | null>(null)
  useLayoutEffect(() => {
    const on = pressed ? row.current?.querySelector<HTMLElement>('[data-pressed]') : null
    if (!row.current || !on) {
      setBox(null)
      return
    }
    const place = () => {
      const within = row.current?.getBoundingClientRect()
      const at = on.getBoundingClientRect()
      if (!within || !row.current) return
      setBox({
        left: at.left - within.left + row.current.scrollLeft + at.width * 0.1,
        top: at.bottom - within.top,
        width: at.width * 0.8,
      })
    }
    place()
    const observer = new ResizeObserver(place)
    observer.observe(row.current)
    observer.observe(on)
    return () => observer.disconnect()
  }, [row, pressed])
  return box
}
