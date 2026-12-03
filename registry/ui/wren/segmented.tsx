import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { useChosenBox } from '../contract/chosen-box'
import type { SegmentedProps as ContractProps } from '../contract/segmented'
import { Truncate, TruncateTrigger } from './truncate'

// A choice of a few, drawn by styles/wren/components/segmented.css: a faint track holding the
// options, the chosen one lifted on a thumb that slides to the next choice. Where the thumb is
// comes from the chosen option's box (useChosenBox), written on the track as variables the
// sheet places it by. Until it has been measured (on the server, and before the first layout)
// the chosen option draws the thumb's ground itself, so nothing is ever drawn unchosen. A track
// is never wider than what holds it: an option's label longer than its share is cut, and shown
// whole on demand (Truncate).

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
 * What a track takes to place its thumb under its item carrying `mark`: where that item is, as
 * the variables the sheet places the thumb by, and `data-measured` once it is known. A
 * Segmented's, or what else is drawn on its track (the links between a page's sub-pages).
 */
export function useThumb(track: React.RefObject<HTMLElement | null>, mark: string) {
  const thumb = useChosenBox(track, mark, thumbAt)
  return thumb ? { style: thumb, 'data-measured': '' } : {}
}

const thumbAt = (chosen: HTMLElement, track: HTMLElement) =>
  ({
    '--wren-segmented-thumb-left': `${chosen.offsetLeft}px`,
    '--wren-segmented-thumb-right': `${track.clientWidth - chosen.offsetLeft - chosen.offsetWidth}px`,
    '--wren-segmented-thumb-top': `${chosen.offsetTop}px`,
    '--wren-segmented-thumb-width': `${chosen.offsetWidth}px`,
    '--wren-segmented-thumb-height': `${chosen.offsetHeight}px`,
  }) as React.CSSProperties

export function Segmented<Value extends string>(props: SegmentedProps<Value>) {
  const { 'aria-label': label, value, onValueChange, options, block = false, size = 'md', className } = props
  const track = useRef<HTMLDivElement>(null)
  const thumb = useThumb(track, 'data-checked')

  return (
    <RadioGroup<Value>
      ref={track}
      {...thumb}
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={clsx('wren-segmented', SIZES[size], block && 'wren-segmented-block', className)}
    >
      <span aria-hidden="true" className="wren-segmented-thumb" />
      {options.map((option) => (
        <TruncateTrigger key={option.value}>
          <Radio.Root<Value> value={option.value} disabled={option.disabled} className="wren-segmented-option">
            {option.icon && <span className="wren-segmented-icon">{option.icon}</span>}
            <span className="wren-segmented-label">
              <Truncate>{option.label}</Truncate>
            </span>
          </Radio.Root>
        </TruncateTrigger>
      ))}
    </RadioGroup>
  )
}
