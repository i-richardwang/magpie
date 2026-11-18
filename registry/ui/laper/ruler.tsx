import { Slider } from '@base-ui/react/slider'
import { useEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'

// A timeline's ruler, from which one step of many is chosen, as a week of a year is: Base UI's
// Slider, its thumb not drawn, over the ruler's own drawing.

/** How wide a name is drawn in 10px mono: a digit or a Latin letter 6px, any other character 10px. */
const nameWidth = (label: string) => [...label].reduce((width, char) => width + (char.charCodeAt(0) < 128 ? 6 : 10), 0)
/** The least gap between two names. */
const NAME_GAP = 8
/** The least room between two steps for each to be ticked; closer (years of weeks), only the marks are. */
const TICK_ROOM = 3

/** The keys that step a slider back or on, by one or by four. */
const STEP_KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown'])

/**
 * With nothing chosen, a step back or on lands on the first step, where Base UI, which rests
 * the thumb there, would step from it; Home and End keep their own ends.
 */
function chooseFirstStep(event: React.KeyboardEvent, choose: (step: number) => void) {
  if (!STEP_KEYS.has(event.key)) return
  event.preventDefault()
  choose(0)
}

/**
 * Laper's arrangement ruler (its beats board): an SVG 36px high, a line in the border colour
 * along its foot, a short tick (4px, muted at 35%) at each step and a taller one (9px, at 85%)
 * at each mark, the mark's name beside it in 10px mono, or before it where the ruler ends too
 * soon after. Where the marks stand closer than their names fit (on a phone), every second or
 * third is named, each still ticked. Laper's ruler only measures; this one is also chosen from
 * (D34): pressed or dragged along, or stepped with the arrow keys (four at a time with Page Up
 * and Page Down), the step chosen and the `reach` steps either side of it shaded in the data's
 * green from its names down, its foot barred. `value` null shades nothing, and is read out as
 * none chosen (`noneChosen`).
 */
export function Ruler(props: {
  'aria-label': string
  /** How many steps the ruler is divided into. */
  steps: number
  /** The steps marked with a taller tick and a name. */
  marks: { step: number; label: string }[]
  value: number | null
  /** How many steps either side of the chosen one its shading takes in. */
  reach?: number | undefined
  onValueChange: (value: number) => void
  valueText: (value: number) => string
  className?: string | undefined
}) {
  const { steps, marks, value, reach = 0, onValueChange, valueText, className = '' } = props
  const labels = useLabels()
  const at = (step: number) => `${(Math.min(Math.max(step, 0), steps) / steps) * 100}%`
  const marked = new Set(marks.map((mark) => mark.step))
  const box = useRef<HTMLDivElement>(null)
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const element = box.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => setWidth(entry!.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  // Each name beside its tick, or before it where the ruler ends too soon. Every mark is named
  // if all fit clear of each other, else every second, every third…, so the names keep an even
  // beat. All are named until the ruler is measured.
  const place = (mark: { step: number; label: string }) => {
    const tick = (mark.step / steps) * width
    const wide = nameWidth(mark.label)
    return tick + 4 + wide <= width
      ? { left: tick + 4, right: tick + 4 + wide, side: { dx: 4 } }
      : { left: tick - 4 - wide, right: tick - 4, side: { dx: -4, textAnchor: 'end' as const } }
  }
  const fits = (every: number) =>
    marks
      .filter((_, index) => index % every === 0)
      .every((mark, index, shown) => index === 0 || place(mark).left >= place(shown[index - 1]!).right + NAME_GAP)
  let every = 1
  while (width > 0 && every < marks.length && !fits(every)) every += 1
  const names = new Map(marks.filter((_, index) => index % every === 0).map((mark) => [mark.step, place(mark).side]))
  const band =
    value === null ? '0' : `${((Math.min(value + reach + 1, steps) - Math.max(value - reach, 0)) / steps) * 100}%`
  return (
    <Slider.Root
      ref={box}
      // Nothing chosen lies before the first step: Base UI rests the thumb on the first step,
      // and takes a press or a key landing there as a choice.
      value={value ?? -1}
      min={0}
      max={steps - 1}
      largeStep={4}
      onValueChange={(next) => onValueChange(next)}
      // The thumb's input has the focus; the ring is drawn round the whole ruler.
      className={`relative h-9 rounded-sm has-focus-visible:outline-2 has-focus-visible:outline-brand/40 ${className}`}
    >
      <svg className="block h-9 w-full overflow-visible text-ink-2" aria-hidden>
        {value !== null && (
          <g fill="var(--color-data)">
            <rect x={at(value - reach)} width={band} y="8" height="28" fillOpacity="0.12" />
            <rect x={at(value - reach)} width={band} y="34" height="2" />
          </g>
        )}
        <line x1="0" y1="35.5" x2="100%" y2="35.5" stroke="var(--color-line)" strokeWidth="1" />
        {(width === 0 || width / steps >= TICK_ROOM) &&
          Array.from({ length: steps + 1 }, (_, step) =>
            marked.has(step) ? null : (
              <line
                // biome-ignore lint/suspicious/noArrayIndexKey: a tick is its step, a place on the ruler; it never moves
                key={step}
                x1={at(step)}
                y1="31"
                x2={at(step)}
                y2="35"
                stroke="currentColor"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
            ),
          )}
        {marks.map((mark) => (
          <g key={mark.step}>
            <line
              x1={at(mark.step)}
              y1="26"
              x2={at(mark.step)}
              y2="35"
              stroke="currentColor"
              strokeOpacity="0.85"
              strokeWidth="1"
            />
            {names.has(mark.step) && (
              <text
                x={at(mark.step)}
                {...names.get(mark.step)}
                y="22"
                fill="currentColor"
                fontSize="10"
                fontFamily="var(--font-mono)"
              >
                {mark.label}
              </text>
            )}
          </g>
        ))}
      </svg>
      {/*
       * Over the whole ruler, inset by half a step at either end: Base UI takes a press to the
       * nearest step across its inner width, which makes it the step whose span on the ruler
       * was pressed, as the shading draws each step.
       */}
      <Slider.Control
        className="absolute inset-0 cursor-pointer touch-none select-none"
        style={{ paddingInline: `calc(50% / ${steps})` }}
      >
        <Slider.Thumb
          aria-label={props['aria-label']}
          // Base UI rests the thumb on the first step; nothing chosen is said as such, not as that step.
          getAriaValueText={(_, step) => (value === null ? labels.noneChosen : valueText(step))}
          onKeyDown={value === null ? (event) => chooseFirstStep(event, onValueChange) : undefined}
        />
      </Slider.Control>
    </Slider.Root>
  )
}
