import { Popover } from '@base-ui/react/popover'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'
import { useRef, useState } from 'react'

import type { ColorPickerProps, SwatchProps } from '../contract/color'
import { useLabels } from '../contract/labels'
import { usePopupParts } from '../contract/overlay'

// Colours as Laper draws them, by styles/laper2/components/color.css: its chart's swatch, and
// its HoneycombColorPicker.

/**
 * The colour a series, a segment or a row is drawn in, as a small square by its name (Laper's
 * chart swatch, 1px corners), 8px beside a name and 10px beside a title: `color`, or the
 * chart's first colour. Given a `shade`, the colour as deep as a drawing lays it, from 0 to 1,
 * or hatched, as a drawing marks what it has too little of to shade.
 */
export function Swatch(
  props: Omit<SwatchProps, 'color'> & {
    color?: string | undefined
    shade?: number | 'hatch' | undefined
  },
) {
  const { color, shade = 1, size = 'sm' } = props
  return (
    <span
      aria-hidden="true"
      className={clsx('laper2-swatch', size === 'md' && 'laper2-swatch-md', shade === 'hatch' && 'laper2-swatch-hatch')}
      style={shade === 'hatch' ? undefined : { backgroundColor: color, opacity: shade }}
    />
  )
}

// Choosing a colour, as the HoneycombColorPicker does: a plaque pill showing the colour and its
// name, opening a black lens of glowing balls on Laper's honeycomb, the first in the middle and
// the rest in the rings round it, six, then twelve, then eighteen, each a Radio of the contract's
// radio group. As Laper's, each ring lies over the one outside it and arrives a beat after the
// one inside it, and the chosen one is ringed. Pressing one, or Space or Enter on it, chooses it
// and closes the lens; the arrow keys choose as they move and leave it open. Escape closes it
// too, and the focus comes back to the pill, which is read out as what it sets and the colour
// chosen.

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

/** A number in [0, 1) that is always the same for the same seed, so each ball keeps its own beat, as Laper's does. */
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
  const chosenCell = useRef<HTMLButtonElement>(null)
  const chosen = options.find((option) => option.value === value)
  const outer = ringOf(options.length - 1)
  const size = 2 * outer * NEIGHBOUR + LENS_MARGIN
  const first = options[0]
  const rim = `conic-gradient(${[...options, ...(first ? [first] : [])].map((option) => option.color).join(', ')})`
  return (
    <Popover.Root open={open} {...root}>
      <Popover.Trigger
        aria-label={labels.named(props['aria-label'], chosen?.label ?? '')}
        className="laper2-color-trigger"
      >
        <span aria-hidden="true" className="laper2-color-trigger-dot" style={{ backgroundColor: chosen?.color }} />
        <span className="laper2-color-trigger-name">{chosen?.label}</span>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={16}
          className="laper2-color-positioner"
        >
          <Popover.Popup
            {...popup}
            aria-label={props['aria-label']}
            initialFocus={chosenCell}
            className="laper2-color-lens"
            style={{ width: size, height: size, '--laper2-color-rim': rim } as React.CSSProperties}
          >
            <RadioGroup<Value>
              aria-label={props['aria-label']}
              value={value}
              onValueChange={onValueChange}
              className="laper2-color-cells"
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
                    className="laper2-color-cell"
                    style={
                      {
                        left: `calc(50% + ${x}px)`,
                        top: `calc(50% + ${y}px)`,
                        '--laper2-color-layer': outer - ring,
                        '--laper2-color-ball': option.color,
                        '--laper2-color-delay': `${0.5 + 0.025 * ring}s`,
                        '--laper2-color-breathe': `${(2.8 + 2.2 * steady(index * 3)).toFixed(3)}s`,
                        '--laper2-color-breathe-delay': `${(-4 * steady(index * 3 + 1)).toFixed(3)}s`,
                        '--laper2-color-breathe-min': (0.94 + 0.03 * steady(index * 3 + 2)).toFixed(3),
                      } as React.CSSProperties
                    }
                    onClick={() => setOpen(false)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter') setOpen(false)
                    }}
                  >
                    <span className="laper2-color-breath">
                      <span className="laper2-color-ball" />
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
