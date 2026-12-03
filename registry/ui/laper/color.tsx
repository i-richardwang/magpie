import { Popover } from '@base-ui/react/popover'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useRef, useState } from 'react'

import type { ColorPickerProps, SwatchProps } from '../contract/color'
import { useLabels } from '../contract/labels'
import { usePopupParts } from '../contract/overlay'
import { EDGED_BUTTON } from './button'
import { INLINE_MARK } from './indicator'
import { POPUP_LAYER } from './popup'

// Colours as Laper draws them: the chart's swatch, and its HoneycombColorPicker.

const SWATCH_SIZES = {
  /** Beside a name or a figure: in a legend, a table, a readout. */
  sm: 'size-2',
  /** Beside a dialog's title. */
  md: 'size-2.5',
}

/**
 * The colour a series, a segment or a row is drawn in, as a small square by its name (Laper's
 * chart swatch, 1px corners): `color`, or the data's own green. Given a `shade`, the colour as
 * deep as a drawing lays it, from 0 to 1, or hatched, as a drawing marks what it has too
 * little of to shade.
 */
export function Swatch(
  props: Omit<SwatchProps, 'color'> & {
    color?: string | undefined
    shade?: number | 'hatch' | undefined
  },
) {
  const { color = 'var(--color-data)', shade = 1, size = 'sm' } = props
  return (
    <span
      aria-hidden="true"
      className={`${INLINE_MARK} rounded-swatch ${SWATCH_SIZES[size]} ${shade === 'hatch' ? 'hatch' : ''}`}
      style={shade === 'hatch' ? undefined : { backgroundColor: color, opacity: shade }}
    />
  )
}

// Choosing a colour, as the HoneycombColorPicker does: a pill showing the colour and its name,
// opening a black lens of glowing balls (recipes/popup.css) on Laper's honeycomb, the first in
// the middle and the rest in the rings round it, six, then twelve, then eighteen, each a Radio
// of the contract's radio group. As Laper's, each ring lies over the one outside it and arrives
// a beat after the one inside it. The chosen one is told to assistive technology alone: its
// ball is drawn as the others are, as Laper's lens shows it. Pressing one, or Space or Enter on
// it, chooses it and closes the lens; the arrow keys choose as they move and leave it open.
// Unlike Laper's, Escape closes it and focus comes back to the pill (D6), which is read out as
// what it sets and the colour chosen, and fades while the form around it is busy (D12).

/** Laper's distance between two neighbouring balls' middles: closer than they are wide, so they overlap. */
const NEIGHBOUR = 18 * Math.sqrt(3)
/** The lens's room around the outer ring's balls' middles. */
const LENS_MARGIN = 60

/**
 * The six ways round a ring of the honeycomb, clockwise from its top: each a step to the next
 * ball, a neighbour's distance away.
 */
const TURNS = [
  [Math.sqrt(3) / 2, 0.5],
  [0, 1],
  [-Math.sqrt(3) / 2, 0.5],
  [-Math.sqrt(3) / 2, -0.5],
  [0, -1],
  [Math.sqrt(3) / 2, -0.5],
] as const

/** Which ring of the honeycomb the `index`th ball is in: the middle is the 0th; the nth holds 6n. */
const ringOf = (index: number): number => (index === 0 ? 0 : Math.ceil((Math.sqrt(12 * index + 9) - 3) / 6))

/** Where the `index`th ball sits from the lens's middle: the first on it, each ring after it clockwise from its top, as Laper's. */
function seat(index: number): { x: number; y: number } {
  const ring = ringOf(index)
  if (ring === 0) return { x: 0, y: 0 }
  let along = index - (3 * ring * (ring - 1) + 1)
  let x = 0
  let y = -ring * NEIGHBOUR
  for (const [dx, dy] of TURNS) {
    const steps = Math.min(along, ring)
    x += dx * steps * NEIGHBOUR
    y += dy * steps * NEIGHBOUR
    along -= steps
  }
  return { x: Number(x.toFixed(2)), y: Number(y.toFixed(2)) }
}

/** A number in [0, 1) that is always the same for the same seed, so each ball keeps its own beat (Laper's). */
function steady(seed: number): number {
  let n = seed + 1831565813
  n = Math.imul(n ^ (n >>> 15), 1 | n)
  n ^= n + Math.imul(n ^ (n >>> 7), 61 | n)
  return ((n ^ (n >>> 14)) >>> 0) / 4294967296
}

export function ColorPicker<Value extends string>(props: ColorPickerProps<Value>) {
  const labels = useLabels()
  const { options, value, onValueChange } = props
  const [open, setOpen] = useState(false)
  const { root, popup } = usePopupParts(setOpen)
  const chosenCell = useRef<HTMLSpanElement>(null)
  const chosen = options.find((option) => option.value === value)
  const outer = ringOf(options.length - 1)
  const size = 2 * outer * NEIGHBOUR + LENS_MARGIN
  const rim = `conic-gradient(${[...options, options[0]!].map((option) => option.color).join(', ')})`
  return (
    <Popover.Root open={open} {...root}>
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
            {...popup}
            aria-label={props['aria-label']}
            initialFocus={chosenCell}
            className="color-lens"
            style={{ width: size, height: size, '--lens-rim': rim } as React.CSSProperties}
          >
            <RadioGroup<Value>
              aria-label={props['aria-label']}
              value={value}
              onValueChange={onValueChange}
              className="absolute inset-0 rounded-[inherit]"
            >
              {options.map((option, index) => {
                const { x, y } = seat(index)
                const ring = ringOf(index)
                return (
                  <Radio.Root<Value>
                    key={option.value}
                    ref={option.value === value ? chosenCell : undefined}
                    value={option.value}
                    aria-label={option.label}
                    className="color-cell"
                    style={
                      {
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        '--cell-layer': outer - ring,
                        '--ball': option.color,
                        '--appear-delay': `${0.5 + 0.025 * ring}s`,
                        '--breathe': `${(2.8 + 2.2 * steady(index * 3)).toFixed(3)}s`,
                        '--breathe-delay': `${(-4 * steady(index * 3 + 1)).toFixed(3)}s`,
                        '--breathe-min': (0.94 + 0.03 * steady(index * 3 + 2)).toFixed(3),
                      } as React.CSSProperties
                    }
                    onClick={() => setOpen(false)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') setOpen(false)
                    }}
                  >
                    <span>
                      <span />
                    </span>
                  </Radio.Root>
                )
              })}
            </RadioGroup>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  )
}
