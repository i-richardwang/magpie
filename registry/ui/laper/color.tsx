import { Popover } from '@base-ui/react/popover'
import { useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { EDGED_BUTTON } from './button'
import { POPUP_LAYER } from './popup'

// Choosing one of a palette's few colours, as Laper's HoneycombColorPicker does: a pill
// showing the colour and its name, opening a black lens of glowing balls (recipes/popup.css),
// the first in the middle and the rest in a ring round it (D29). Pressing one chooses it and
// closes the lens. Unlike Laper's, Escape closes it and focus comes back to the pill (D6),
// which is read out as what it sets and the colour chosen, and fades while the form around it
// is busy (D12).

type ColorOption<T> = { value: T; label: string; color: string }

/** Laper's distance between two neighbouring balls' middles: closer than they are wide, so they overlap. */
const NEIGHBOUR = 18 * Math.sqrt(3)
/** The lens's room around the ring's balls' middles. */
const LENS_MARGIN = 60

/**
 * How far from the lens's middle the ring's balls sit, for neighbours to be Laper's distance
 * apart: up to six are as near the middle as each other, which is Laper's first ring; more
 * widen the ring.
 */
const ringRadius = (around: number): number => NEIGHBOUR / (2 * Math.sin(Math.PI / Math.max(around, 6)))

/** Where the `index`th of `count` balls sits from the lens's middle: the first on it, the rest clockwise from the top. */
function seat(index: number, count: number): { x: number; y: number } {
  if (index === 0) return { x: 0, y: 0 }
  const radius = ringRadius(count - 1)
  const angle = ((index - 1) / (count - 1)) * 2 * Math.PI
  return { x: Number((radius * Math.sin(angle)).toFixed(2)), y: Number((-radius * Math.cos(angle)).toFixed(2)) }
}

/** A number in [0, 1) that is always the same for the same seed, so each ball keeps its own beat (Laper's). */
function steady(seed: number): number {
  let n = seed + 1831565813
  n = Math.imul(n ^ (n >>> 15), 1 | n)
  n ^= n + Math.imul(n ^ (n >>> 7), 61 | n)
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296
}

export function ColorPicker<T extends string>(props: {
  'aria-label': string
  options: Array<ColorOption<T>>
  value: T
  onValueChange: (value: T) => void
}) {
  const labels = useLabels()
  const { options, value, onValueChange } = props
  const [open, setOpen] = useState(false)
  const chosenCell = useRef<HTMLButtonElement>(null)
  const chosen = options.find((option) => option.value === value)
  const size = 2 * ringRadius(options.length - 1) + LENS_MARGIN
  const rim = `conic-gradient(${[...options, options[0]!].map((option) => option.color).join(', ')})`
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        aria-label={labels.named(props['aria-label'], chosen?.label ?? '')}
        className={`inline-flex h-10 items-center justify-center gap-2 rounded-full px-5 button-motion select-none disabled:cursor-not-allowed disabled:opacity-60 ${EDGED_BUTTON}`}
      >
        <span
          aria-hidden="true"
          className="size-5 shrink-0 rounded-full shadow-sm"
          style={{ backgroundColor: chosen?.color }}
        />
        <span className="text-caption font-medium">{chosen?.label}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side="bottom" align="start" sideOffset={8} collisionPadding={16} className={POPUP_LAYER}>
          <Popover.Popup
            aria-label={props['aria-label']}
            initialFocus={chosenCell}
            className="color-lens"
            style={{ width: size, height: size, '--lens-rim': rim } as React.CSSProperties}
          >
            {options.map((option, index) => {
              const { x, y } = seat(index, options.length)
              const middle = index === 0
              return (
                <button
                  key={option.value}
                  ref={option.value === value ? chosenCell : undefined}
                  type="button"
                  aria-label={option.label}
                  aria-pressed={option.value === value}
                  className="color-cell"
                  style={
                    {
                      left: `calc(50% + ${x}px)`,
                      top: `calc(50% + ${y}px)`,
                      '--cell-layer': middle ? 1 : 0,
                      '--ball': option.color,
                      '--appear-delay': middle ? '0.5s' : '0.525s',
                      '--breathe': `${(2.8 + 2.2 * steady(index * 3)).toFixed(3)}s`,
                      '--breathe-delay': `${(-4 * steady(index * 3 + 1)).toFixed(3)}s`,
                      '--breathe-min': (0.94 + 0.03 * steady(index * 3 + 2)).toFixed(3),
                    } as React.CSSProperties
                  }
                  onClick={() => {
                    onValueChange(option.value)
                    setOpen(false)
                  }}
                >
                  <span>
                    <span />
                  </span>
                </button>
              )
            })}
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
