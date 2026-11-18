import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { Swatch } from './indicator'
import { prefersReducedMotion } from './motion'

// What a drawing reads out under the pointer: a chart's or a grid's readout, as Laper's
// dither chart's tooltip (Fe) is written. Laper's never shows (its opacity stays 0); ours
// does, as its code intends (D9).

/** A point in a drawing, in pixels from its top left corner. */
export interface ReadoutAnchor {
  x: number
  y: number
  /**
   * How far down the mark reaches below y, for a readout that may pass under it where there
   * is no room above. Without it, the readout stays above, kept inside the drawing.
   */
  below?: number | undefined
}

/**
 * What a drawing reads out, and the handlers to spread on it. A mouse reads out what is under
 * it while it is over the drawing. A finger reads out what it taps or drags across, and leaves
 * it up after it lifts, until it taps outside the drawing or turns to scrolling the page.
 * `read` says what the pointer is on, null for nothing. `last` is the last thing read, kept
 * after the pointer leaves, so a readout can fade out still saying it.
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

interface ReadoutRow {
  id: string
  label: string
  /** A CSS colour for the swatch before the label; none for a row without one. */
  color?: string | undefined
  value: string
  /** Pushed back, as Laper dims a series that is not the one picked out. */
  dimmed?: boolean | undefined
}

/** Laper's tooltip spring (framer: stiffness 520, damping 38, mass 0.6). */
const SPRING = { stiffness: 520, damping: 38, mass: 0.6 }
/** Laper keeps the readout's centre this far from the drawing's sides at least. */
const EDGE = 48
/** It stands this share of its own height above the point (translate -115%). */
const LIFT = 1.15

/** A value on the spring: where it is, how fast it moves, where it goes, and how near that counts as there. */
interface Sprung {
  at: number
  speed: number
  to: number
  near: number
}

interface Motion {
  left: Sprung
  top: Sprung
  opacity: Sprung
  fresh: boolean
  frame: number
  time: number
}

/**
 * The figures of one moment, floating over a drawing above the point they are about, as
 * Laper's chart tooltip: a solid card, a monospaced heading and a row per series, swatch,
 * name and value. Every row is listed, always in the same order, so one can be found by
 * where it sits. It is laid in the nearest positioned ancestor, centred over the anchor and
 * kept 48px from its sides; where there is no room above it goes under the mark (`below`),
 * or stays at the top. It fades in where it is, then follows on a spring, and fades out
 * still saying what it said. `total`, the rows added up, is ours.
 */
export function Readout(props: {
  open: boolean
  anchor: ReadoutAnchor
  title: string
  rows: ReadoutRow[]
  total?: string | undefined
}) {
  const labels = useLabels()
  const { open, anchor, title, rows, total } = props
  const card = useRef<HTMLDivElement>(null)
  const [present, setPresent] = useState(open)
  if (open && !present) setPresent(true)
  const motion = useRef<Motion>({
    left: { at: 0, speed: 0, to: 0, near: 0.25 },
    top: { at: 0, speed: 0, to: 0, near: 0.25 },
    opacity: { at: 0, speed: 0, to: 0, near: 0.005 },
    fresh: true,
    frame: 0,
    time: 0,
  })

  useLayoutEffect(() => {
    const element = card.current
    const box = element?.offsetParent
    if (!present || !element || !(box instanceof HTMLElement)) return
    const w = element.offsetWidth
    const h = element.offsetHeight
    const half = Math.max(EDGE, w / 2)
    const centre = Math.min(Math.max(anchor.x, half), Math.max(half, box.clientWidth - half))
    let top = anchor.y - LIFT * h
    if (top < 0) top = anchor.below !== undefined ? anchor.y + anchor.below + (LIFT - 1) * h : 0
    const m = motion.current
    const values = [m.left, m.top, m.opacity]
    m.left.to = centre - w / 2
    m.top.to = top
    m.opacity.to = open ? 1 : 0
    const apply = () => {
      element.style.left = `${m.left.at}px`
      element.style.top = `${m.top.at}px`
      element.style.opacity = String(m.opacity.at)
    }
    const arrive = () => {
      for (const value of values) value.at = value.to
    }
    if (m.fresh) {
      for (const value of values) {
        value.at = value.to
        value.speed = 0
      }
      m.opacity.at = 0
      m.fresh = false
    }
    if (prefersReducedMotion()) {
      arrive()
      apply()
      if (!open) {
        m.fresh = true
        setPresent(false)
      }
      return
    }
    if (m.frame) return
    m.time = performance.now()
    const step = (now: number) => {
      // A spring per value, stepped in short slices so a slow frame cannot throw it.
      let left = Math.min(now - m.time, 64) / 1000
      m.time = now
      while (left > 0) {
        const dt = Math.min(left, 0.004)
        left -= dt
        for (const value of values) {
          const force = -SPRING.stiffness * (value.at - value.to) - SPRING.damping * value.speed
          value.speed += (force / SPRING.mass) * dt
          value.at += value.speed * dt
        }
      }
      const settled = values.every((value) => Math.abs(value.at - value.to) < value.near && Math.abs(value.speed) < 1)
      if (settled) arrive()
      apply()
      if (!settled) {
        m.frame = requestAnimationFrame(step)
        return
      }
      m.frame = 0
      if (m.opacity.to === 0) {
        m.fresh = true
        setPresent(false)
      }
    }
    m.frame = requestAnimationFrame(step)
  })

  useEffect(() => {
    const m = motion.current
    return () => {
      cancelAnimationFrame(m.frame)
      m.frame = 0
    }
  }, [])

  if (!present) return null
  return (
    <div
      ref={card}
      className="pointer-events-none absolute z-(--layer-raised) rounded-md border border-line bg-card px-2 py-1 whitespace-nowrap shadow-sm"
      style={{ opacity: 0 }}
    >
      <p className="mb-0.5 font-mono text-micro leading-normal text-ink-2">{title}</p>
      <div className="flex flex-col gap-0.5">
        {rows.map((row) => (
          <p
            key={row.id}
            className="flex items-center gap-1.5 font-mono text-readout tabular-nums"
            style={{ opacity: row.dimmed ? 0.4 : 1 }}
          >
            {row.color && <Swatch color={row.color} />}
            <span className="text-ink-2">{row.label}</span>
            <span className="ml-auto pl-2 text-ink">{row.value}</span>
          </p>
        ))}
        {total !== undefined && (
          <p className="mt-0.5 flex items-center gap-1.5 border-t border-line pt-1 font-mono text-readout tabular-nums">
            <span className="text-ink-2">{labels.total}</span>
            <span className="ml-auto pl-2 text-ink">{total}</span>
          </p>
        )}
      </div>
    </div>
  )
}
