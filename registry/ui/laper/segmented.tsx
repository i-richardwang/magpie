import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useLayoutEffect, useRef, useState } from 'react'

/** A segment: the value it chooses, its label, and an icon where it has one. */
export interface SegmentedOption<T> {
  value: T
  label: string
  /** Its icon, before the label, where the segments switch between views (Laper's Arrangement / Beats); none where they choose a value. */
  icon?: React.ComponentType<{ className?: string }>
}

/**
 * A choice of a few, side by side on a track, as Laper's are: each as wide as its label (or,
 * full width, an equal share of the track), an icon of 14px before it where it has one, the
 * chosen one lit and the others faded, a thumb sliding under it on Laper's spring.
 */
export function Segmented<T extends string>(props: {
  'aria-label': string
  value: T
  options: Array<SegmentedOption<T>>
  onValueChange: (value: T) => void
  /** Fills its slot, the segments sharing it equally, as Laper's theme row does. */
  fullWidth?: boolean
}) {
  const { value, options, onValueChange, fullWidth = false } = props
  const track = useRef<HTMLDivElement>(null)
  const thumb = useChosenBox(track, value)
  return (
    <RadioGroup
      ref={track}
      aria-label={props['aria-label']}
      value={value}
      onValueChange={(next) => onValueChange(next as T)}
      className={`relative h-8 items-center rounded-full border border-line bg-canvas px-0.5 ${fullWidth ? 'flex w-full' : 'inline-flex'}`}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className="absolute inset-y-px rounded-full bg-page shadow-thumb transition-[left,width] duration-(--duration-spring) ease-spring"
          style={thumb}
        />
      )}
      {options.map((option) => (
        <Radio.Root
          key={option.value}
          value={option.value}
          className={`relative flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 ${fullWidth ? 'min-w-0 flex-1' : ''} text-caption font-medium whitespace-nowrap text-ink-2 opacity-60 transition-opacity duration-(--duration-quick) ease-standard select-none hover:opacity-100 data-checked:text-ink data-checked:opacity-100`}
        >
          {option.icon && <option.icon className="size-3.5" />}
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
