import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'
import { useEffect, useLayoutEffect, useRef } from 'react'

import type { SegmentedProps as ContractProps } from '../contract/segmented'

// A choice of a few, drawn by styles/wren/components/segmented.css: a faint track holding the
// options, the chosen one lifted on a thumb that slides to the next choice. Where the thumb is
// comes from the chosen option's box, measured after every render and whenever the track
// changes size, and written on the track as variables the sheet places it by. Until it has
// been measured (on the server, and before the first layout) the chosen option draws the
// thumb's ground itself, so nothing is ever drawn unchosen.

const SIZES = {
  sm: 'wren-segmented-sm',
  md: 'wren-segmented-md',
}

/** The contract's Segmented, and wren's smaller one, for a toolbar or a card's head. */
export type SegmentedProps<Value extends string = string> = ContractProps<Value> & {
  /** `md` unless given. */
  size?: keyof typeof SIZES | undefined
}

/**
 * Writes where the chosen option is onto the track, or marks it unmeasured where none is: a
 * Segmented's, or what else is drawn on its track (the links between a page's sub-pages).
 */
export function placeThumb(track: HTMLElement, chosen: HTMLElement | null) {
  if (!chosen) {
    delete track.dataset.measured
    return
  }
  const { style } = track
  style.setProperty('--wren-segmented-left', `${chosen.offsetLeft}px`)
  style.setProperty('--wren-segmented-right', `${track.clientWidth - chosen.offsetLeft - chosen.offsetWidth}px`)
  style.setProperty('--wren-segmented-top', `${chosen.offsetTop}px`)
  style.setProperty('--wren-segmented-width', `${chosen.offsetWidth}px`)
  style.setProperty('--wren-segmented-height', `${chosen.offsetHeight}px`)
  track.dataset.measured = ''
}

const chosenIn = (track: HTMLElement) => track.querySelector<HTMLElement>(':scope > [data-checked]')

export function Segmented<Value extends string>(props: SegmentedProps<Value>) {
  const { 'aria-label': label, value, onValueChange, options, block = false, size = 'md', className } = props
  const track = useRef<HTMLDivElement>(null)

  // Any render may move the chosen option: another value, another label, another size.
  useLayoutEffect(() => {
    if (track.current) placeThumb(track.current, chosenIn(track.current))
  })

  useEffect(() => {
    const element = track.current
    if (!element) return
    const observer = new ResizeObserver(() => placeThumb(element, chosenIn(element)))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <RadioGroup<Value>
      ref={track}
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={clsx('wren-segmented', SIZES[size], block && 'wren-segmented-block', className)}
    >
      <span aria-hidden="true" className="wren-segmented-thumb" />
      {options.map((option) => (
        <Radio.Root<Value>
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className="wren-segmented-option"
          title={block && typeof option.label === 'string' ? option.label : undefined}
        >
          {option.icon && <span className="wren-segmented-icon">{option.icon}</span>}
          <span className="wren-segmented-label">{option.label}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
