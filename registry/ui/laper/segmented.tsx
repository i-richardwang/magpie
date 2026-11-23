import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useRef } from 'react'

import { useChosenBox } from '../contract/chosen-box'
import type { SegmentedProps } from '../contract/segmented'

/**
 * A choice of a few, side by side on a track, as Laper's are (the segmented recipe): each as
 * wide as its label (or, `block`, an equal share of the track), an icon of 14px before it where
 * it has one (Laper's script formats), the chosen one lit and the others faded, a disabled one
 * fainter still, a thumb sliding under it on Laper's spring. A label longer than its share is
 * cut short with an ellipsis.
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
      className={`segmented ${block ? 'flex w-full' : 'inline-flex w-fit'} ${className}`}
    >
      {thumb && <span aria-hidden="true" className="segment-thumb inset-y-px" style={thumb} />}
      {options.map((option) => (
        <Radio.Root<Value>
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={`segment ${block ? 'min-w-0 flex-1' : ''}`}
        >
          {option.icon && <span className="flex size-3.5 shrink-0 [&>svg]:size-full">{option.icon}</span>}
          <span className="min-w-0 truncate">{option.label}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
