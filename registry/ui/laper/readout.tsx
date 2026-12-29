import { useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { useReducedMotion } from '../contract/motion'
import type { ReadoutAnchor, ReadoutProps } from '../contract/readout'
import { Swatch } from './color'

// The contract's Readout, what a drawing reads out under the pointer, as Laper's dither
// chart's tooltip (Fe) is written. Laper's never shows (its opacity stays 0); ours
// does, as its code intends (D9).

/** Laper's tooltip spring (framer: stiffness 520, damping 38, mass 0.6). */
const SPRING = { stiffness: 520, damping: 38, mass: 0.6 }
/** Laper keeps the readout's centre this far from the drawing's sides at least. */
const EDGE = 48
/** It stands this share of its own height above the point (translate -115%). */
const LIFT = 1.15

/** A row of the readout, Laper's (Fe): monospaced, its swatch, its name in grey and its figure in ink; a Legend's entries are drawn as its rows. */
export const READOUT_ROW = 'flex items-center gap-1.5 font-mono text-readout tabular-nums'

/** A value on the spring: where it is, how fast it moves, where it goes, and how near that counts as there. */
interface Sprung {
  at: number
  speed: number
  to: number
  near: number
}

function position(element: HTMLElement, m: Motion) {
  element.style.left = `${Math.min(m.right, Math.max(0, m.left.at))}px`
  element.style.top = `${m.top.at}px`
}

interface Motion {
  right: number
  left: Sprung
  top: Sprung
  opacity: Sprung
  fresh: boolean
  frame: number
  time: number
}

/** A mark in a responsive drawing can give its current place after layout. */
type Reading = Omit<ReadoutProps, 'anchor'> & {
  anchor: ReadoutAnchor | ((frame: HTMLElement) => ReadoutAnchor)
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
export function Readout(props: Reading | (Partial<Reading> & { open: false })) {
  const labels = useLabels()
  const reduced = useReducedMotion()
  const { open } = props
  const card = useRef<HTMLDivElement>(null)
  // Keep only the displayed words for the exit. The point may already be gone.
  const [display, setDisplay] = useState<Pick<Reading, 'title' | 'rows' | 'total'> | null>(null)
  if (props.open && (display?.rows !== props.rows || display.title !== props.title || display.total !== props.total))
    setDisplay({ title: props.title, rows: props.rows, total: props.total })
  const motion = useRef<Motion>({
    right: 0,
    left: { at: 0, speed: 0, to: 0, near: 0.25 },
    top: { at: 0, speed: 0, to: 0, near: 0.25 },
    opacity: { at: 0, speed: 0, to: 0, near: 0.005 },
    fresh: true,
    frame: 0,
    time: 0,
  })

  const place = useEffectEvent((element: HTMLElement, box: HTMLElement, snap: boolean) => {
    const m = motion.current
    m.right = Math.max(0, box.clientWidth - element.offsetWidth)
    if (!props.open) return
    const anchor = typeof props.anchor === 'function' ? props.anchor(box) : props.anchor
    const w = element.offsetWidth
    const h = element.offsetHeight
    const half = Math.min(box.clientWidth / 2, Math.max(EDGE, w / 2))
    const centre = Math.min(Math.max(anchor.x, half), box.clientWidth - half)
    let top = anchor.y - LIFT * h
    if (top < 0) top = anchor.below !== undefined ? anchor.y + anchor.below + (LIFT - 1) * h : 0
    m.left.to = centre - w / 2
    m.top.to = Math.max(0, Math.min(top, box.clientHeight - h))
    if (snap) {
      m.left.at = m.left.to
      m.top.at = m.top.to
      m.left.speed = m.top.speed = 0
      position(element, m)
    }
  })

  useLayoutEffect(() => {
    const element = card.current
    const box = element?.offsetParent
    if (!open || !element || !(box instanceof HTMLElement)) return
    const size = new ResizeObserver(() => place(element, box, true))
    size.observe(box)
    size.observe(element)
    return () => size.disconnect()
  }, [open])

  useLayoutEffect(() => {
    const element = card.current
    const box = element?.offsetParent
    if (!element) return
    // Laid out of the page (no positioned frame to move in), it cannot move, so it goes at once.
    if (!(box instanceof HTMLElement)) {
      if (!open) setDisplay(null)
      return
    }
    const m = motion.current
    const values = [m.left, m.top, m.opacity]
    place(element, box, false)
    m.opacity.to = open ? 1 : 0
    const apply = () => {
      position(element, m)
      element.style.opacity = String(m.opacity.at)
    }
    const arrive = () => {
      for (const value of values) {
        value.at = value.to
        value.speed = 0
      }
    }
    if (m.fresh) {
      arrive()
      m.opacity.at = 0
      m.fresh = false
    }
    if (reduced) {
      cancelAnimationFrame(m.frame)
      m.frame = 0
      arrive()
      apply()
      if (!open) {
        m.fresh = true
        setDisplay(null)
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
        setDisplay(null)
      }
    }
    m.frame = requestAnimationFrame(step)
  })

  useLayoutEffect(() => {
    const m = motion.current
    return () => {
      cancelAnimationFrame(m.frame)
      m.frame = 0
    }
  }, [])

  if (!display) return null
  const { title, rows, total } = display
  return (
    <div
      ref={card}
      className="pointer-events-none absolute w-max max-w-full z-(--layer-raised) rounded-md border border-line bg-card px-2 py-1 whitespace-nowrap shadow-sm"
      style={{ opacity: 0 }}
    >
      <p className="mb-0.5 font-mono text-micro leading-normal text-ink-2">{title}</p>
      <div className="flex flex-col gap-0.5">
        {rows.map((row) => (
          <p key={row.id} className={READOUT_ROW} style={{ opacity: row.dimmed ? 0.4 : 1 }}>
            {row.color && <Swatch color={row.color} />}
            <span className="min-w-0 whitespace-normal wrap-anywhere text-ink-2">{row.label}</span>
            <span className="ml-auto pl-2 text-ink">{row.value}</span>
          </p>
        ))}
        {total !== undefined && (
          <p className={`${READOUT_ROW} mt-0.5 border-t border-line pt-1`}>
            <span className="text-ink-2">{labels.total}</span>
            <span className="ml-auto pl-2 text-ink">{total}</span>
          </p>
        )}
      </div>
    </div>
  )
}
