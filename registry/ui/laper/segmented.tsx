import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useRef } from 'react'

import { useChosenBox } from '../contract/chosen-box'
import type { SegmentedProps } from '../contract/segmented'
import { Truncate, TruncateTrigger } from './truncate'

/**
 * A choice of a few, side by side on a track, as Laper's are (the segmented recipe): each as
 * wide as its label (or, `block`, an equal share of the track), an icon of 14px before it where
 * it has one (Laper's script formats), the chosen one lit and the others faded, a disabled one
 * fainter still, a thumb sliding under it on Laper's spring. The track is never wider than what
 * holds it: a label longer than its share is cut, and shown whole on demand (Truncate).
 */
export function Segmented<Value extends string>(props: SegmentedProps<Value>) {
  const { 'aria-label': label, value, options, onValueChange, block = false, className = '' } = props
  const track = useRef<HTMLDivElement>(null)
  const thumb = useChosenBox(track, 'data-checked', (chosen) => ({
    left: chosen.offsetLeft,
    width: chosen.offsetWidth,
  }))
  return (
    <RadioGroup<Value>
      ref={track}
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={`segmented ${block ? 'flex w-full' : 'inline-flex w-fit max-w-full'} ${className}`}
    >
      {thumb && <span aria-hidden="true" className="segment-thumb inset-y-px" style={thumb} />}
      {options.map((option) => (
        <TruncateTrigger key={option.value}>
          <Radio.Root<Value>
            value={option.value}
            disabled={option.disabled}
            className={`segment min-w-0 ${block ? 'flex-1' : ''}`}
          >
            {option.icon && <span className="flex size-3.5 shrink-0 [&>svg]:size-full">{option.icon}</span>}
            <Truncate>{option.label}</Truncate>
          </Radio.Root>
        </TruncateTrigger>
      ))}
    </RadioGroup>
  )
}
