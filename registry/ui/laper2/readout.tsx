import { clsx } from 'clsx'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { prefersReducedMotion } from '../contract/motion'
import type { ReadoutProps } from '../contract/readout'

// The contract's Readout, drawn by styles/laper2/components/readout.css as Laper's dither chart
// reads out the point under the pointer (its Tooltip): a small card centred over the point and
// lifted clear of it, moved on Laper's spring as the point moves.

/** Laper's tooltip spring (framer: stiffness 520, damping 38, mass 0.6). */
const SPRING = { stiffness: 520, damping: 38, mass: 0.6 }
/** The readout's centre stays this far from the drawing's sides at least. */
const EDGE = 48
/** It stands this share of its own height above the point, as Laper's (translate -115%). */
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
 * The figures of one moment, floating over a drawing above the point they are about: a heading
 * and a row to each series, its swatch, its name in grey and its figure at the row's end, always
 * all of them in the order given, so one is found by where it sits; with `total`, their sum
 * under a line. It is laid in the nearest positioned ancestor, centred over the anchor and kept
 * 48px from its sides; where there is no room above it passes under the mark (`below`), or keeps
 * to the top. It fades in where it is, then follows on the spring, and fades out still saying
 * what it said.
 */
export function Readout(props: ReadoutProps) {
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
    if (!present || !element) return
    // Laid out of the page (no positioned frame to move in), it cannot move, so it goes at once.
    if (!(box instanceof HTMLElement)) {
      if (!open) setPresent(false)
      return
    }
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
    <div ref={card} className="laper2-readout" style={{ opacity: 0 }}>
      <div className="laper2-readout-title">{title}</div>
      <div className="laper2-readout-rows">
        {rows.map((row) => (
          <div key={row.id} className={clsx('laper2-readout-row', row.dimmed && 'laper2-readout-row-dimmed')}>
            {row.color && <span className="laper2-readout-swatch" style={{ background: row.color }} />}
            <span className="laper2-readout-label">{row.label}</span>
            <span className="laper2-readout-value">{row.value}</span>
          </div>
        ))}
        {total !== undefined && (
          <div className="laper2-readout-row laper2-readout-total">
            <span className="laper2-readout-label">{labels.total}</span>
            <span className="laper2-readout-value">{total}</span>
          </div>
        )}
      </div>
    </div>
  )
}
