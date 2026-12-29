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

/** What is read under the pointer, `null` for nothing, and the last thing read, kept after it. */
interface Reading<T> {
  shown: T | null
  last: T | null
  pinned: boolean
}

/** Reads `shown` next, keeping the last thing read where it is nothing. */
const reads =
  <T>(shown: T | null, pinned = false) =>
  (was: Reading<T>): Reading<T> => ({ shown, last: shown ?? was.last, pinned })

/**
 * What a drawing reads out, and the handlers to spread on it. A mouse reads out what is under
 * it while it is over the drawing. A finger reads out what it taps or drags across, and leaves
 * it up after it lifts, until it taps outside the drawing or turns to scrolling the page.
 * `read` says what the pointer is on, null for nothing. `last` is the last thing read, kept
 * after the pointer leaves, so a readout can go still saying it. Pass `valid` to forget a
 * point as soon as it leaves the drawing, even if its key later comes back. A tap pins the
 * point across resizes. A stationary mouse no longer points at it when the drawing moves.
 */
export function usePointerReadout<T>(
  read: (event: React.PointerEvent<Element>) => T | null,
  valid?: (point: T) => boolean,
) {
  const empty = { shown: null, last: null, pinned: false }
  const [reading, setReading] = useState<Reading<T>>(empty)
  const expired = reading.last !== null && valid && !valid(reading.last)
  if (expired) setReading(empty)
  const { shown, last, pinned } = expired ? empty : reading
  const drawing = useRef<Element | null>(null)
  const up = shown !== null

  useEffect(() => {
    if (!up) return
    const away = (event: PointerEvent) => {
      if (!drawing.current?.contains(event.target as Node)) setReading(reads<T>(null))
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [up])

  useEffect(() => {
    const element = drawing.current
    if (!up || pinned || !element) return
    const original = element.getBoundingClientRect()
    const moved = () => {
      const box = element.getBoundingClientRect()
      if (
        box.width !== original.width ||
        box.height !== original.height ||
        box.x !== original.x ||
        box.y !== original.y
      )
        setReading(reads<T>(null))
    }
    const observer = new ResizeObserver(moved)
    observer.observe(element)
    window.addEventListener('scroll', moved, true)
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', moved, true)
    }
  }, [up, pinned])

  const point = (event: React.PointerEvent<Element>) => {
    drawing.current = event.currentTarget
    setReading(reads(read(event), event.pointerType === 'touch'))
  }
  return {
    shown,
    last,
    handlers: {
      onPointerMove: point,
      onPointerDown: point,
      onPointerLeave: (event: React.PointerEvent<Element>) =>
        event.pointerType !== 'touch' && setReading(reads<T>(null)),
      onPointerCancel: () => setReading(reads<T>(null)),
    },
  }
}

declare module './components' {
  interface Contract {
    Readout: ReadoutProps
  }
}
