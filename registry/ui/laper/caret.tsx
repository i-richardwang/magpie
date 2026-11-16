import { useEffect } from 'react'

// Laper's caret (its `dme`, mounted once at the app's root): the browser's caret is hidden
// and a 2px bar in the field's text colour is drawn over it instead, blinking 500ms on and
// 500ms off, restarting on each move, and gliding to where it goes. Its four corners each
// follow on a spring, the one leading the move fastest, so the bar stretches a little as it
// travels. It is drawn in text, search, url and tel inputs (an email or password field keeps
// the browser's), never with prefers-reduced-motion, and not inside `data-caret="native"`.
// Ported from Laper's bundle, constants included; Laper's also draws it in textareas and
// rich text, which no primitive here is. Unlike Laper's, it follows a field that a CSS
// transition or animation carries (a popup's search, coming up as the popup opens) frame by
// frame (D30).

/** The bar's width (Laper's ed). */
const BAR_WIDTH = 2
/** Half a blink: 500ms shown, 500ms hidden (U0). */
const BLINK_S = 0.5
/** A spring below this distance has arrived (B0). */
const SETTLED = 0.001
/** A corner nearer than this to its target, in px, lets the bar stop moving (fS). */
const NEAR = 0.5
/** A field's box is unchanged within this (kM). */
const SAME = 0.01
/** How long a corner takes to arrive, in seconds: a move (hS), a short move along the line (pM), the leading corner (fM). */
const SETTLE_S = 0.125
const SETTLE_SHORT_S = 0.05
const SETTLE_LEAD_S = 0.02
/** A move longer than this starts from rest rather than carrying the spring's speed (mM). */
const CARRY_S = 0.075
/** How much of each corner's settle time it takes, by its rank behind the leading one (yM). */
const TRAIL = [1, 0.9, 0.5, 0.3]
/** A corner this aligned with the move leads it (vM). */
const LEADS = 0.5
/** A move along the line within this many bar widths is a short one (bM). */
const SHORT_WIDTHS = 8
/** The longest step one frame advances the springs, in seconds (wM). */
const MAX_STEP_S = 0.033
/** How far a corner may lag, in bar sizes (xM). */
const MAX_LAG = 100
/** A move this soon after something the user did is theirs, and glides rather than jumps. */
const INTENT_S = 0.5

const OPT_OUT = '[data-caret="native"]'
const TYPES = new Set(['text', 'search', 'url', 'tel'])

interface Point {
  x: number
  y: number
}
interface Box extends Point {
  width: number
  height: number
}
interface View {
  layout: string
  scrollX: number
  scrollY: number
}
interface Probe extends View {
  identity: string
  target: Box
  stamp: string
}

/** One axis of a corner: how far it still is from its target, closing critically damped over `length` seconds. */
class Spring {
  position = 0
  velocity = 0
  update(dt: number, length: number) {
    if (length <= dt || Math.abs(this.position) < SETTLED) {
      this.reset()
      return
    }
    if (dt === 0) return
    const rate = 4 / length
    const from = this.position
    const lead = from * rate + this.velocity
    const decay = Math.exp(-rate * dt)
    this.position = (from + lead * dt) * decay
    this.velocity = decay * (-from * rate - lead * dt * rate + lead)
    if (Math.abs(this.position) < SETTLED) this.reset()
  }
  reset() {
    this.position = 0
    this.velocity = 0
  }
}

const unit = (p: Point): Point => {
  const length = Math.hypot(p.x, p.y)
  return length !== 0 && Number.isFinite(length) ? { x: p.x / length, y: p.y / length } : { x: 0, y: 0 }
}
const same = (a: number, b: number) => Math.abs(a - b) <= SAME

/** A corner of the bar, `relative` to its centre in halves of its size. */
class Corner {
  current: Point = { x: 0, y: 0 }
  target: Point = { x: 0, y: 0 }
  h = new Spring()
  v = new Spring()
  length = 0
  constructor(readonly relative: Point) {}
  destination(box: Box): Point {
    return {
      x: box.x + box.width / 2 + this.relative.x * box.width,
      y: box.y + box.height / 2 + this.relative.y * box.height,
    }
  }
  /** How much this corner points the way the bar is going. */
  alignment(box: Box) {
    const to = this.destination(box)
    const way = unit({ x: to.x - this.current.x, y: to.y - this.current.y })
    const own = unit(this.relative)
    return way.x * own.x + way.y * own.y
  }
  snap(box: Box) {
    const to = this.destination(box)
    this.current = to
    this.target = to
    this.h.reset()
    this.v.reset()
  }
  retarget(box: Box, rank: number) {
    const to = this.destination(box)
    const dx = (to.x - this.target.x) / Math.max(box.width, Number.EPSILON)
    const dy = (to.y - this.target.y) / Math.max(box.height, Number.EPSILON)
    const way = unit({ x: dx, y: dy })
    const own = unit(this.relative)
    const along = way.x * own.x + way.y * own.y
    const base = Math.abs(dx) <= SHORT_WIDTHS && Math.abs(dy) <= SETTLED ? SETTLE_SHORT_S : SETTLE_S
    this.length = along > LEADS ? SETTLE_LEAD_S : base * TRAIL[rank]
    if (this.length > CARRY_S) {
      this.h.reset()
      this.v.reset()
    }
    this.target = to
    this.h.position = to.x - this.current.x
    this.v.position = to.y - this.current.y
  }
  update(dt: number, limit: number) {
    this.h.update(dt, this.length)
    this.v.update(dt, this.length)
    this.h.position = Math.min(limit, Math.max(-limit, this.h.position))
    this.v.position = Math.min(limit, Math.max(-limit, this.v.position))
    this.current = { x: this.target.x - this.h.position, y: this.target.y - this.v.position }
    return Math.abs(this.h.position) > NEAR || Math.abs(this.v.position) > NEAR
  }
  translate(dx: number, dy: number) {
    this.current = { x: this.current.x + dx, y: this.current.y + dy }
    this.target = { x: this.target.x + dx, y: this.target.y + dy }
  }
}

/** The bar's four corners in motion: it glides to a new place, and jumps where the field itself changed. */
class Motion {
  corners = [
    { x: -0.5, y: -0.5 },
    { x: 0.5, y: -0.5 },
    { x: 0.5, y: 0.5 },
    { x: -0.5, y: 0.5 },
  ].map((relative) => new Corner(relative))
  geometry: Box | null = null
  logical: number | null = null
  viewport: View | null = null
  lastFrame: number | null = null
  active = false

  /** Moves the bar to `box`: a glide when `logical` (the user's moves) has changed with it, a jump when only the field has. */
  update(logical: number, box: Box, view: View, now: number): Point[] | null {
    if (box.height <= 0) {
      this.reset()
      return null
    }
    let geometry = this.geometry
    const viewport = this.viewport
    if (!geometry || !viewport || viewport.layout !== view.layout) return this.snap(logical, box, view, now)
    const moved = this.logical !== logical
    if (viewport.scrollX !== view.scrollX || viewport.scrollY !== view.scrollY) {
      this.translate(viewport.scrollX - view.scrollX, viewport.scrollY - view.scrollY)
      geometry = this.geometry!
    }
    const changed = !(
      same(geometry.x, box.x) &&
      same(geometry.y, box.y) &&
      same(geometry.width, box.width) &&
      same(geometry.height, box.height)
    )
    if (!moved && changed) return this.snap(logical, box, view, now)
    this.logical = logical
    this.viewport = view
    this.geometry = box
    if (moved && changed) {
      const dt = this.active ? this.elapsed(now) : 0
      this.retarget(box)
      this.advance(dt)
      this.lastFrame = now
    } else if (this.active) {
      this.advance(this.elapsed(now))
      this.lastFrame = now
    }
    return this.points()
  }
  reset() {
    this.geometry = null
    this.logical = null
    this.viewport = null
    this.lastFrame = null
    this.active = false
    for (const corner of this.corners) {
      corner.h.reset()
      corner.v.reset()
    }
  }
  points() {
    return this.corners.map((corner) => corner.current)
  }
  snap(logical: number, box: Box, view: View, now: number) {
    for (const corner of this.corners) corner.snap(box)
    this.geometry = box
    this.logical = logical
    this.viewport = view
    this.lastFrame = now
    this.active = false
    return this.points()
  }
  translate(dx: number, dy: number) {
    for (const corner of this.corners) corner.translate(dx, dy)
    if (this.geometry) this.geometry = { ...this.geometry, x: this.geometry.x + dx, y: this.geometry.y + dy }
  }
  retarget(box: Box) {
    // Each corner is ranked by how much it leads the move, the leading one last.
    const order = this.corners
      .map((corner, index) => [index, corner.alignment(box)] as const)
      .sort((a, b) => a[1] - b[1])
    const ranks: number[] = []
    for (const [rank, [index]] of order.entries()) ranks[index] = rank
    for (const [index, corner] of this.corners.entries()) corner.retarget(box, ranks[index])
    this.active = this.corners.some((corner) => corner.h.position !== 0 || corner.v.position !== 0)
  }
  elapsed(now: number) {
    return this.lastFrame === null ? 0 : Math.min(Math.max(0, (now - this.lastFrame) / 1000), MAX_STEP_S)
  }
  advance(dt: number) {
    const box = this.geometry
    const limit = box ? Math.max(box.width, box.height) * MAX_LAG : 0
    let moving = false
    for (const corner of this.corners) moving = corner.update(dt, limit) || moving
    this.active = moving
    if (!moving && box) for (const corner of this.corners) corner.snap(box)
  }
}

/** What sets where an input's text falls. */
const TEXT_STYLE = [
  'direction',
  'boxSizing',
  'paddingTop',
  'paddingRight',
  'paddingBottom',
  'paddingLeft',
  'fontStyle',
  'fontVariant',
  'fontWeight',
  'fontStretch',
  'fontSize',
  'fontFamily',
  'fontFeatureSettings',
  'fontVariationSettings',
  'fontKerning',
  'lineHeight',
  'letterSpacing',
  'wordSpacing',
  'textAlign',
  'textTransform',
  'textIndent',
  'tabSize',
  'textRendering',
] as const

/** Rounded to the device's pixels. */
const pixel = (value: number) => {
  const ratio = window.devicePixelRatio || 1
  return Math.round(value * ratio) / ratio
}

/**
 * Where a field is in the window: its box there, how much that is scaled from its own pixels,
 * and, in its own pixels, the padding box its text is set in.
 */
interface Placement {
  rect: DOMRect
  scale: Point
  inside: Box
}

/**
 * Where the field is, or null while it takes no room in the window. The padding box is its
 * outer box less the borders its style computes. An input's client and scroll sizes are never
 * read: browsers disagree on whether they include its padding.
 */
function place(field: HTMLInputElement, style: CSSStyleDeclaration): Placement | null {
  const width = field.offsetWidth
  const height = field.offsetHeight
  const rect = field.getBoundingClientRect()
  if (!width || !height || !rect.width || !rect.height) return null
  const left = Number.parseFloat(style.borderLeftWidth)
  const top = Number.parseFloat(style.borderTopWidth)
  return {
    rect,
    scale: { x: rect.width / width, y: rect.height / height },
    inside: {
      x: left,
      y: top,
      width: width - left - Number.parseFloat(style.borderRightWidth),
      height: height - top - Number.parseFloat(style.borderBottomWidth),
    },
  }
}

/**
 * A hidden copy of an input's text, set as it is, to measure where a position in it falls. A
 * plain block, its sizes are alike in every browser, so its own are read rather than the input's.
 */
class Mirror {
  mirror = document.createElement('div')
  before = document.createTextNode('')
  marker = document.createElement('span')
  constructor(readonly field: HTMLInputElement) {
    Object.assign(this.mirror.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      display: 'flex',
      alignItems: 'center',
      visibility: 'hidden',
      pointerEvents: 'none',
      overflow: 'hidden',
      whiteSpace: 'pre',
    })
    this.mirror.setAttribute('aria-hidden', 'true')
    const line = document.createElement('div')
    Object.assign(line.style, { flex: 'none', minWidth: '100%' })
    line.appendChild(this.before)
    line.appendChild(this.marker)
    this.mirror.appendChild(line)
    document.body.appendChild(this.mirror)
  }
  /** Where the caret at `offset` falls in the field set by `style`, whose padding box is `inside`. */
  measure(style: CSSStyleDeclaration, offset: number, inside: Box): Box {
    const field = this.field
    const mirror = this.mirror.style
    for (const key of TEXT_STYLE) mirror[key] = style[key]
    mirror.width = `${inside.width}px`
    mirror.height = `${inside.height}px`
    mirror.boxSizing = 'border-box'
    this.before.data = field.value.slice(0, offset)
    this.marker.textContent = field.value.slice(offset) || '​'
    const box = this.mirror.getBoundingClientRect()
    const at = this.marker.getClientRects()[0] ?? this.marker.getBoundingClientRect()
    const x = Math.min(at.left - box.left, this.mirror.scrollWidth - BAR_WIDTH)
    return {
      x: pixel(Math.max(0, x) + inside.x),
      y: pixel(at.top - box.top + inside.y),
      width: BAR_WIDTH,
      height: pixel(at.height),
    }
  }
  dispose() {
    this.mirror.remove()
  }
}

/** An element's animations that come to an end: an endless one (a spinner's) never carries a field anywhere. */
const finiteAnimations = (el: Element) =>
  el.getAnimations().filter((animation) => {
    const timing = animation.effect?.getTiming()
    return timing?.duration !== Infinity && timing?.iterations !== Infinity
  })

/** Whether an element's overflow cuts off what reaches past it. */
const clips = (style: CSSStyleDeclaration) => style.overflowX !== 'visible' || style.overflowY !== 'visible'

/** The caret drawn for one focused field, until it loses focus. */
class Caret {
  motion = new Motion()
  clip = document.createElement('div')
  bar = document.createElement('div')
  mirror: Mirror
  style: CSSStyleDeclaration
  restore: string
  /** The field's ancestors that cut off what reaches past them, which the bar is cut to as well as the field. */
  clippers: HTMLElement[] = []
  /** The running animations of what holds the field, which move it without an event the bar hears. */
  carriers = new Set<Animation>()
  resize: ResizeObserver
  frame = 0
  timer = 0
  intentAt = -Infinity
  logical = 0
  identity = ''
  textKey = ''
  local: Box | null = null
  movedAt = 0
  stamp = ''
  clipKey = ''

  constructor(
    readonly field: HTMLInputElement,
    color: string,
  ) {
    this.style = getComputedStyle(field)
    this.restore = field.style.caretColor
    field.style.caretColor = 'transparent'
    this.mirror = new Mirror(field)
    for (
      let el = field.parentElement;
      el && el !== document.body && el !== document.documentElement;
      el = el.parentElement
    ) {
      if (clips(getComputedStyle(el))) this.clippers.push(el)
    }
    Object.assign(this.clip.style, {
      position: 'fixed',
      left: '0',
      top: '0',
      width: '0',
      height: '0',
      overflow: 'hidden',
      pointerEvents: 'none',
      zIndex: 'var(--layer-caret)',
      contain: 'layout style',
    })
    Object.assign(this.bar.style, { position: 'absolute', inset: '0', background: color, visibility: 'hidden' })
    this.clip.setAttribute('aria-hidden', 'true')
    this.clip.appendChild(this.bar)
    document.body.appendChild(this.clip)
    this.resize = new ResizeObserver(this.wake)
    this.resize.observe(field)
    // Focus can arrive while what holds the field is already moving.
    for (let el: Element | null = field; el; el = el.parentElement) this.carry(el)
    this.wake()
  }

  wake = () => {
    if (this.frame) return
    window.clearTimeout(this.timer)
    this.timer = 0
    this.frame = requestAnimationFrame(this.tick)
  }

  /** Something the user did: a move within INTENT_S of it glides rather than jumps. */
  intend = () => {
    this.intentAt = performance.now()
  }

  /**
   * Follows `holder`'s animations where it holds the field, the bar drawn every frame until
   * they end. A cancelled one ends as a finished one does; one replacing it is carried anew.
   */
  carry(holder: Element) {
    if (!holder.contains(this.field)) return
    const fresh = finiteAnimations(holder).filter((animation) => !this.carriers.has(animation))
    for (const animation of fresh) {
      this.carriers.add(animation)
      const end = () => {
        if (this.carriers.delete(animation)) this.wake()
      }
      animation.finished.then(end, end)
    }
    if (fresh.length > 0) this.wake()
  }

  tick = (now: number) => {
    this.frame = 0
    const field = this.field
    if (document.activeElement !== field || !field.isConnected) return void follow(document.activeElement)
    if (!document.hasFocus()) return this.hide()
    const placement = place(field, this.style)
    if (!placement) return this.hide()
    const probe = this.probe(placement.inside)
    if (!probe) return this.hide()
    if (probe.identity !== this.identity) {
      if (this.identity && now - this.intentAt < 1000 * INTENT_S) this.logical++
      this.identity = probe.identity
    }
    const points = this.motion.update(this.logical, probe.target, probe, now)
    if (!points) return this.hide()
    if (probe.stamp !== this.stamp || this.motion.active) {
      this.stamp = probe.stamp
      this.movedAt = now
    }
    if (this.draw(points, placement, now) || this.carriers.size > 0) this.schedule(now)
  }

  dispose() {
    cancelAnimationFrame(this.frame)
    window.clearTimeout(this.timer)
    this.carriers.clear() // an animation ending after this wakes nothing
    this.resize.disconnect()
    this.clip.remove()
    this.mirror.dispose()
    this.field.style.caretColor = this.restore
  }

  /** Where the caret is in the field's text, whose padding box is `inside`, or null while text is selected. */
  probe(inside: Box): Probe | null {
    const field = this.field
    const start = field.selectionStart
    const end = field.selectionEnd
    if (start === null || end === null || start !== end) return null
    const style = this.style
    const layout = [
      inside.x,
      inside.y,
      inside.width,
      inside.height,
      style.fontFamily,
      style.fontSize,
      style.fontWeight,
      style.lineHeight,
      style.letterSpacing,
      style.textAlign,
      style.paddingLeft,
      style.paddingTop,
      style.direction,
    ].join('|')
    const key = `${layout}\0${start}\0${field.value}`
    if (key !== this.textKey || !this.local) {
      this.textKey = key
      this.local = this.mirror.measure(style, start, inside)
    }
    return {
      identity: String(start),
      target: { ...this.local, x: this.local.x - field.scrollLeft, y: this.local.y - field.scrollTop },
      layout,
      scrollX: field.scrollLeft,
      scrollY: field.scrollTop,
      stamp: key,
    }
  }

  /** Draws the bar inside the field's padding box and whatever clips the field; says whether it is in view. */
  draw(points: Point[], { rect, scale, inside }: Placement, now: number) {
    let left = 0
    let top = 0
    let right = window.innerWidth
    let bottom = window.innerHeight
    const within = (r: { left: number; top: number; right: number; bottom: number }) => {
      left = Math.max(left, r.left)
      top = Math.max(top, r.top)
      right = Math.min(right, r.right)
      bottom = Math.min(bottom, r.bottom)
    }
    within({
      left: rect.left + inside.x * scale.x,
      top: rect.top + inside.y * scale.y,
      right: rect.left + (inside.x + inside.width) * scale.x,
      bottom: rect.top + (inside.y + inside.height) * scale.y,
    })
    for (const clipper of this.clippers) within(clipper.getBoundingClientRect())
    if (right <= left || bottom <= top) {
      this.bar.style.visibility = 'hidden'
      return false
    }
    const key = `${left}|${top}|${right}|${bottom}`
    if (key !== this.clipKey) {
      this.clipKey = key
      Object.assign(this.clip.style, {
        left: `${left}px`,
        top: `${top}px`,
        width: `${right - left}px`,
        height: `${bottom - top}px`,
      })
    }
    this.bar.style.clipPath = `polygon(${points.map((p) => `${rect.left + p.x * scale.x - left}px ${rect.top + p.y * scale.y - top}px`).join(', ')})`
    const beat = Math.floor((now - this.movedAt) / (1000 * BLINK_S))
    this.bar.style.visibility = this.motion.active || beat % 2 === 0 ? 'visible' : 'hidden'
    return true
  }

  /** The next frame while the bar glides or the field is carried; otherwise the next turn of the blink. */
  schedule(now: number) {
    if (this.motion.active || this.carriers.size > 0) {
      this.frame = requestAnimationFrame(this.tick)
      return
    }
    const half = 1000 * BLINK_S
    const next = this.movedAt + (Math.floor((now - this.movedAt) / half) + 1) * half
    this.timer = window.setTimeout(this.wake, Math.max(16, next - now))
  }

  hide() {
    this.bar.style.visibility = 'hidden'
    this.motion.reset()
    this.identity = ''
    this.stamp = ''
    window.clearTimeout(this.timer)
    this.timer = 0
  }
}

let current: Caret | null = null
let reduced: MediaQueryList | null = null

function drop() {
  current?.dispose()
  current = null
}

/** Whether the element is a field the caret is drawn in. */
function takes(el: Element | null): el is HTMLInputElement {
  return el instanceof HTMLInputElement && TYPES.has(el.type) && !el.readOnly && !el.disabled && !el.closest(OPT_OUT)
}

/** The field's caret colour, or its text's; none where it is see-through. */
function colorOf(el: HTMLInputElement) {
  const style = getComputedStyle(el)
  const color = style.caretColor && style.caretColor !== 'auto' ? style.caretColor : style.color
  if (
    !color ||
    color === 'transparent' ||
    /\/\s*0(\.0+)?\s*\)$/.test(color) ||
    /^rgba\(.*,\s*0(\.0+)?\s*\)$/.test(color)
  )
    return null
  return color
}

/** Draws the caret for the element with focus, if it takes one, dropping the last. */
function follow(el: Element | null) {
  if (current && current.field === el) return
  drop()
  if (!takes(el) || reduced?.matches) return
  const color = colorOf(el)
  if (color) current = new Caret(el, color)
}

const wake = () => current?.wake()
const intend = () => {
  current?.intend()
  current?.wake()
}
const carry = (event: Event) => {
  if (event.target instanceof Element) current?.carry(event.target)
}
const focusIn = (event: FocusEvent) => follow(event.target as Element | null)
const focusOut = () => queueMicrotask(() => follow(document.activeElement))
const motionChanged = () => {
  drop()
  follow(document.activeElement)
}
/** What the user does, after which a move glides. */
const INTENT = [
  'keydown',
  'pointerdown',
  'beforeinput',
  'input',
  'compositionstart',
  'compositionupdate',
  'paste',
  'cut',
  'drop',
]
/** What may move the caret without being a move of the user's. */
const NUDGE = ['selectionchange', 'select', 'keyup', 'pointerup', 'compositionend', 'visibilitychange']
/** Where something starts animating, which may carry the field with it. */
const CARRY = ['transitionrun', 'animationstart']

/** The caret, mounted once at the root of the app; it draws nothing of its own in the tree. */
export function CaretLayer() {
  useEffect(() => {
    reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const passive = { capture: true, passive: true }
    document.addEventListener('focusin', focusIn, true)
    document.addEventListener('focusout', focusOut, true)
    for (const type of INTENT) document.addEventListener(type, intend, passive)
    for (const type of NUDGE) document.addEventListener(type, wake, passive)
    for (const type of CARRY) document.addEventListener(type, carry, passive)
    document.addEventListener('scroll', wake, passive)
    window.addEventListener('resize', wake, { passive: true })
    window.addEventListener('focus', wake)
    window.addEventListener('blur', wake)
    reduced.addEventListener('change', motionChanged)
    follow(document.activeElement)
    return () => {
      document.removeEventListener('focusin', focusIn, true)
      document.removeEventListener('focusout', focusOut, true)
      for (const type of INTENT) document.removeEventListener(type, intend, passive)
      for (const type of NUDGE) document.removeEventListener(type, wake, passive)
      for (const type of CARRY) document.removeEventListener(type, carry, passive)
      document.removeEventListener('scroll', wake, passive)
      window.removeEventListener('resize', wake)
      window.removeEventListener('focus', wake)
      window.removeEventListener('blur', wake)
      reduced?.removeEventListener('change', motionChanged)
      reduced = null
      drop()
    }
  }, [])
  return null
}
