import { useEffectEvent, useLayoutEffect, useState } from 'react'

// Where the chosen item of a row sits in it, for what a style draws under it and slides to the
// next one chosen: a segmented control's thumb, a toggle's mark, the sub-page in view.

/**
 * The box of the item in `row` that carries the attribute `mark` (`data-checked`,
 * `data-pressed`, `aria-current`), as `place` reads it from the item and the row. It is kept
 * current as the row or the item changes size, and as the mark moves to another item, which a
 * router's links do without the row drawing again. None while no item carries it, or `mark` is
 * null; so it is none on the server and before the first layout, where a style draws the
 * chosen item as it stands alone.
 */
export function useChosenBox<Box>(
  row: React.RefObject<HTMLElement | null>,
  mark: string | null,
  place: (item: HTMLElement, row: HTMLElement) => Box,
): Box | null {
  const [box, setBox] = useState<Box | null>(null)
  const measure = useEffectEvent((item: HTMLElement | null, within: HTMLElement) =>
    setBox(item ? place(item, within) : null),
  )
  useLayoutEffect(() => {
    const within = row.current
    if (!within || mark === null) {
      setBox(null)
      return
    }
    let item: HTMLElement | null = null
    const resized = new ResizeObserver(() => measure(item, within))
    const find = () => {
      const chosen = within.querySelector<HTMLElement>(`:scope > [${mark}]`)
      if (chosen !== item) {
        if (item) resized.unobserve(item)
        if (chosen) resized.observe(chosen)
        item = chosen
      }
      measure(item, within)
    }
    find()
    resized.observe(within)
    const moved = new MutationObserver(find)
    moved.observe(within, { subtree: true, childList: true, attributeFilter: [mark] })
    return () => {
      resized.disconnect()
      moved.disconnect()
    }
  }, [row, mark])
  return box
}
