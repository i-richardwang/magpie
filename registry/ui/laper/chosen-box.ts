import { useEffectEvent, useLayoutEffect, useState } from 'react'

/**
 * Where the chosen item of a row sits in it, for what is drawn under it (a segmented control's
 * thumb, the format bar's mark), kept current as the row or the item changes size. The item is
 * the one the selector `chosen` finds in `row`, looked for again as `value` changes, since
 * another item is then chosen; `place` reads the box from the item and the row. None while no
 * item is chosen, or `chosen` is null.
 */
export function useChosenBox<Box>(
  row: React.RefObject<HTMLElement | null>,
  chosen: string | null,
  value: string,
  place: (item: HTMLElement, row: HTMLElement) => Box,
): Box | null {
  const [box, setBox] = useState<Box | null>(null)
  const measure = useEffectEvent((item: HTMLElement, within: HTMLElement) => setBox(place(item, within)))
  // biome-ignore lint/correctness/useExhaustiveDependencies: another value marks another item, which is then measured
  useLayoutEffect(() => {
    const within = row.current
    const item = chosen === null ? null : within?.querySelector<HTMLElement>(chosen)
    if (!within || !item) {
      setBox(null)
      return
    }
    const update = () => measure(item, within)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(within)
    observer.observe(item)
    return () => observer.disconnect()
  }, [row, chosen, value])
  return box
}
