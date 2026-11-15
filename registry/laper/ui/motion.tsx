import { useEffect, useId, useLayoutEffect, useRef } from 'react'

// What moves, or stands in for what has not arrived: skeletons, the loading arc, the beat a
// list's rows arrive to, and figures whose characters flip.

/** Whether the reader asks for less motion (D4). */
export const prefersReducedMotion = () =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Two numbers in [0, 1) that are always the same for the same text: a stable stand-in for
 * random ones, where something drawn should vary but never between renders.
 */
export function hashUnits(text: string): [number, number] {
  let hash = 2166136261
  for (let i = 0; i < text.length; i++) hash = Math.imul(hash ^ text.charCodeAt(i), 16777619)
  // Mixed once more, so texts a character apart, like consecutive days, land far apart.
  hash = Math.imul(hash ^ (hash >>> 16), 0x85ebca6b)
  hash = Math.imul(hash ^ (hash >>> 13), 0xc2b2ae35)
  hash = (hash ^ (hash >>> 16)) >>> 0
  return [(hash & 0xffff) / 0x10000, (hash >>> 16) / 0x10000]
}

const SKELETON_SHAPES = {
  /**
   * Words or a figure, set in the line they will fill: as tall as the type around it, so the
   * line keeps the height it will have; Laper's text placeholders' 4px corners.
   */
  text: 'inline-block h-[0.8em] align-middle rounded-sm',
  /** A field or a select, as large as its owner makes it (Laper's rounded-xl). */
  block: 'block rounded-xl',
  /** A chart's plot (Laper's rounded-md chart block). */
  plot: 'block rounded-md',
  /** A control, a segmented one or a pill, or a meter's bar, as large as its owner makes it. */
  control: 'block rounded-full',
}

/**
 * Something still loading, held in the place and the shape it will have. Its width is its
 * owner's. Each sweeps at its own pace, 1.3–1.7s as Laper's do, from its own point, so a page
 * of them never flashes in step; the pace comes from its id, so it holds across renders.
 */
export function Skeleton({ shape = 'text', className }: { shape?: keyof typeof SKELETON_SHAPES; className: string }) {
  const [pace, phase] = hashUnits(useId())
  const duration = 1300 + pace * 400
  const style = {
    '--skeleton-duration': `${Math.round(duration)}ms`,
    '--skeleton-delay': `${-Math.round(phase * duration)}ms`,
  } as React.CSSProperties
  return <span aria-hidden="true" style={style} className={`skeleton ${SKELETON_SHAPES[shape]} ${className}`} />
}

/** Laper's loading arc (its ap): a quarter of a circle with round ends, turning every 0.8s in the current colour. */
export function Spinner({ size = 14 }: { size?: number }) {
  const stroke = Math.max(2, Math.round(size / 12))
  const r = (size - stroke) / 2
  const length = 2 * Math.PI * r
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="block shrink-0 animate-spin-arc"
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth={stroke}
        strokeDasharray={`${length / 4} ${(3 * length) / 4}`}
        strokeLinecap="round"
      />
    </svg>
  )
}

/** The style that puts an item `index` beats into a list's arrival; see the rise utility. */
export const staggered = (index: number): React.CSSProperties => ({ '--stagger-i': index }) as React.CSSProperties

// RollingFigure is Laper's SlotText (zw), its options as its statistics set them: each
// character in a slot of its own, counted from the left; a character that changes flips, the
// old face leaving upwards and the new one coming up from below with a slight overshoot and
// tilt, each a beat after the one to its left; a slot eases to its new glyph's width.

const SLOT = {
  stagger: 45,
  duration: 300,
  exitOffset: 50,
  easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  bounce: 0.6,
  resizeEasing: 'cubic-bezier(0.2, 0, 0, 1)',
}

/** A space as a no-break one: a face is a flex box, which draws no text of spaces alone. */
const visible = (char: string) => (char === ' ' ? ' ' : char)

function face(char: string) {
  const span = document.createElement('span')
  span.className = 'char-face'
  span.textContent = visible(char)
  return span
}

function slot(char: string) {
  const span = document.createElement('span')
  span.className = 'char-slot'
  span.dataset.char = char
  const sizer = document.createElement('span')
  sizer.className = 'char-sizer'
  sizer.textContent = visible(char)
  span.appendChild(sizer)
  span.appendChild(face(char))
  return span
}

/** The figure set still, a slot per character. */
function setSlots(element: HTMLElement, text: string) {
  element.replaceChildren(...Array.from(text, slot))
}

/** Laper's jitter: a number in [-1, 1], always the same for a slot and a use. */
function jitter(index: number, use: number) {
  const v = 43758.5453 * Math.sin(12.9898 * (index + 1) + 78.233 * use)
  return 2 * (v - Math.floor(v)) - 1
}

/** Flips the figure to `text`, and returns how to stop it, leaving `text` set still. */
function roll(element: HTMLElement, text: string): () => void {
  const slots = Array.from(element.querySelectorAll<HTMLElement>('.char-slot'))
  const from = slots.map((s) => s.dataset.char ?? '').join('')
  const count = Math.max(from.length, text.length)
  const first = slots.find((s) => s.dataset.char) ?? slots[0]
  const style = getComputedStyle(element)
  const lift =
    Math.ceil(
      first?.getBoundingClientRect().height || parseFloat(style.lineHeight) || 1.3 * parseFloat(style.fontSize),
    ) || 18
  for (let i = slots.length; i < count; i++) {
    const added = slot('')
    element.appendChild(added)
    slots.push(added)
  }
  const timers: number[] = []
  let end = 0
  for (let i = 0; i < count; i++) {
    const was = from[i] ?? ''
    const next = text[i] ?? ''
    if (was === next) continue
    const box = slots[i]
    const sizer = box.querySelector<HTMLElement>('.char-sizer')!
    const old = box.querySelector<HTMLElement>('.char-face')
    const width = box.getBoundingClientRect().width
    sizer.textContent = visible(next)
    const target = sizer.getBoundingClientRect().width
    const resizes = Math.abs(target - width) > 0.5
    if (resizes) box.style.width = `${width}px`
    if (was === '' || next === '') box.dataset.resizing = ''
    const removed = next === ''
    const duration = Math.round(SLOT.duration * (removed ? 0.75 : 1) * (1 + 0.45 * SLOT.bounce * jitter(i, 1)))
    const beat = removed ? 0.5 * text.length + 0.25 * (i - text.length) : i
    const delay = Math.round(beat * SLOT.stagger * (1 + 0.25 * SLOT.bounce * jitter(i, 2)))
    const tilt = (5 * SLOT.bounce * jitter(i, 3)).toFixed(2)
    const move = `transform ${duration}ms ${SLOT.easing}`
    const incoming = face(next)
    incoming.style.transformOrigin = '50% 50%'
    incoming.style.transform = `translateY(${lift}px) rotate(${tilt}deg)`
    box.appendChild(incoming)
    void box.offsetWidth
    if (resizes) {
      let at = delay
      let length = duration
      if (removed) {
        at = delay + Math.round(0.55 * duration)
        length = Math.max(140, Math.round(0.6 * duration))
      } else if (was === '') length = Math.max(140, Math.round(0.45 * duration))
      timers.push(
        window.setTimeout(() => {
          box.style.transition = `width ${length}ms ${SLOT.resizeEasing}`
          box.style.width = `${target}px`
        }, at),
      )
      end = Math.max(end, at + length)
    }
    end = Math.max(end, delay + SLOT.exitOffset + duration)
    if (old)
      timers.push(
        window.setTimeout(() => {
          old.style.transition = move
          old.style.transform = `translateY(${-lift}px) rotate(${-Number(tilt)}deg)`
        }, delay),
      )
    timers.push(
      window.setTimeout(() => {
        incoming.style.transition = move
        incoming.style.transform = 'translateY(0) rotate(0deg)'
      }, delay + SLOT.exitOffset),
    )
  }
  timers.push(window.setTimeout(() => setSlots(element, text), end + 80))
  return () => {
    for (const timer of timers) window.clearTimeout(timer)
    setSlots(element, text)
  }
}

/**
 * A figure whose characters flip to their new values when it changes, as Laper's statistics
 * and credits do; on first appearance it flips up from 0. Set still where motion is reduced (D4).
 */
export function RollingFigure({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const stop = useRef<(() => void) | null>(null)
  const shown = useRef<string | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: set up once, from the first text; the effect below rolls every change after it
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    const start = prefersReducedMotion() ? text : '0'
    setSlots(element, start)
    shown.current = start
    return () => {
      stop.current?.()
      stop.current = null
      shown.current = null
    }
  }, [])

  useEffect(() => {
    const element = ref.current
    if (!element || shown.current === text) return
    // A frame after it is set, as Laper's rolls from its placeholder.
    const frame = requestAnimationFrame(() => {
      stop.current?.()
      stop.current = null
      shown.current = text
      if (prefersReducedMotion()) setSlots(element, text)
      else stop.current = roll(element, text)
    })
    return () => cancelAnimationFrame(frame)
  }, [text])

  return (
    // Positioned, so the sr-only text is placed against the figure and not against the page.
    <span className="relative">
      <span className="sr-only">{text}</span>
      <span ref={ref} aria-hidden="true" className="slot-text" />
    </span>
  )
}
