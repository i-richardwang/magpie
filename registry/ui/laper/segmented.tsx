import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useLayoutEffect, useRef, useState } from 'react'

import type { SegmentedProps } from '../contract/segmented'

/**
 * A choice of a few, side by side on a track, as Laper's are: each as wide as its label (or,
 * `block`, an equal share of the track), an icon of 14px before it where it has one (Laper's
 * Arrangement / Beats), the chosen one lit and the others faded, a thumb sliding under it on
 * Laper's spring.
 */
export function Segmented<Value extends string>(props: SegmentedProps<Value>) {
  const { 'aria-label': label, value, options, onValueChange, block = false, className = '' } = props
  const track = useRef<HTMLDivElement>(null)
  const thumb = useChosenBox(track, value)
  return (
    <RadioGroup<Value>
      ref={track}
      aria-label={label}
      value={value}
      onValueChange={onValueChange}
      className={`relative h-8 items-center rounded-full border border-line bg-canvas px-0.5 ${block ? 'flex w-full' : 'inline-flex'} ${className}`}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className="absolute inset-y-px rounded-full bg-page shadow-thumb transition-[left,width] duration-(--duration-spring) ease-spring"
          style={thumb}
        />
      )}
      {options.map((option) => (
        <Radio.Root<Value>
          key={option.value}
          value={option.value}
          disabled={option.disabled}
          className={`relative flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 ${block ? 'min-w-0 flex-1' : ''} text-caption font-medium whitespace-nowrap text-ink-2 opacity-60 transition-opacity duration-(--duration-quick) ease-standard select-none not-data-disabled:hover:opacity-100 data-checked:text-ink data-checked:opacity-100 data-disabled:cursor-not-allowed data-disabled:opacity-30`}
        >
          {option.icon && <span className="flex size-3.5 shrink-0 [&>svg]:size-full">{option.icon}</span>}
          {option.label}
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}

/** Where the chosen option sits on its track, kept current as the labels change size. */
function useChosenBox(track: React.RefObject<HTMLDivElement | null>, value: string) {
  const [box, setBox] = useState<{ left: number; width: number } | null>(null)
  // biome-ignore lint/correctness/useExhaustiveDependencies: another value checks another option, which is then measured
  useLayoutEffect(() => {
    const chosen = track.current?.querySelector<HTMLElement>('[data-checked]')
    if (!track.current || !chosen) return
    const place = () => setBox({ left: chosen.offsetLeft, width: chosen.offsetWidth })
    place()
    const observer = new ResizeObserver(place)
    observer.observe(track.current)
    observer.observe(chosen)
    return () => observer.disconnect()
  }, [track, value])
  return box
}
