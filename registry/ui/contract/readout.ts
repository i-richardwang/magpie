import { useEffect, useRef, useState } from 'react'

// What a drawing reads out under the pointer, in every style: a chart's or a grid's figures at
// the point the pointer or a finger is on, in a card over the drawing. The drawing is the
// app's: it says what is under the pointer (`usePointerReadout`), and where (an anchor in the
// drawing's pixels). The readout lists a row to each series, always all of them and always in
// the order given, so one is found by where it sits; with `total`, their sum under them
// (`Labels.total`). It is laid in the nearest positioned ancestor, the drawing's frame, and kept
// inside it; where it stands against the anchor, and how it comes and goes, are the style's.

/** A point in a drawing, in pixels from its top left corner. */
export interface ReadoutAnchor {
  x: number
  y: number
  /**
   * How far down the mark reaches below y, for a readout that may pass under it where there
   * is no room above.
   */
  below?: number | undefined
}

/** One series' figure at the point read. */
export interface ReadoutRow {
  /** Which series it is, the same for the same series at every point. */
  id: string
  label: string
  /** The colour its series is drawn in, any CSS colour, as a swatch before the name; none for a row without one. */
  color?: string | undefined
  value: string
  /** Pushed back, while another series is picked out. */
  dimmed?: boolean | undefined
}

export interface ReadoutProps {
  /** Shown; once false, it goes, still saying what it said. */
  open: boolean
  /** The point it is about. */
  anchor: ReadoutAnchor
  /** What the point is: a day, a period. */
  title: React.ReactNode
  rows: ReadonlyArray<ReadoutRow>
  /** The rows added up, said under them. */
  total?: string | undefined
}

/**
 * What a drawing reads out, and the handlers to spread on it. A mouse reads out what is under
 * it while it is over the drawing. A finger reads out what it taps or drags across, and leaves
 * it up after it lifts, until it taps outside the drawing or turns to scrolling the page.
 * `read` says what the pointer is on, null for nothing. `last` is the last thing read, kept
 * after the pointer leaves, so a readout can go still saying it.
 */
export function usePointerReadout<T>(read: (event: React.PointerEvent<Element>) => T | null) {
  const [shown, setShown] = useState<T | null>(null)
  const last = useRef<T | null>(null)
  const drawing = useRef<Element | null>(null)
  const up = shown !== null
  if (shown !== null) last.current = shown

  useEffect(() => {
    if (!up) return
    const away = (event: PointerEvent) => {
      if (!drawing.current?.contains(event.target as Node)) setShown(null)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [up])

  const point = (event: React.PointerEvent<Element>) => {
    drawing.current = event.currentTarget
    setShown(read(event))
  }
  return {
    shown,
    last: shown ?? last.current,
    handlers: {
      onPointerMove: point,
      onPointerDown: point,
      onPointerLeave: (event: React.PointerEvent<Element>) => event.pointerType !== 'touch' && setShown(null),
      onPointerCancel: () => setShown(null),
    },
  }
}
