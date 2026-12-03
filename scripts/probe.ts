// What the geometry check reads inside a page of the workbench (geometry.ts): where the
// keyboard's focus is drawn and what cuts it off, and what makes the page wider than its window.
// `installProbe` is put in the page before the page's own scripts, so it imports nothing.

/** A side of a box. */
export type Side = 'left' | 'right' | 'top' | 'bottom'

/** A mark of focus cut off by what holds it. */
export interface Cut {
  /** Where the mark is drawn: on the control, on its `::before` or `::after`, or on what holds it. */
  drawnOn: string
  /** What cuts it off: an element that clips what it holds, or the window. */
  by: string
  /** How far past that edge it stands, in px, on each side it does. */
  past: Partial<Record<Side, number>>
}

/** Where the keyboard's focus has come to rest, and what is wrong with how it is drawn. */
export type Stop =
  | { done: true }
  | {
      done: false
      /** The control, as a reader of the report finds it: its role or tag, its name and the demo it is in. */
      control: string
      cuts: Cut[]
      /** Why the mark of focus could not be measured, where it could not. */
      unmeasured?: string | undefined
    }

/** What holds the page wider than its window. */
export interface Overflow {
  /** The box that scrolls or cuts off sideways. */
  box: string
  /** How much wider what it holds is than it, in px. */
  by: number
  /** Where that begins: the outermost elements that stand past its edge, and by how much. */
  from: string[]
}

export interface Probe {
  /**
   * Waits for the fonts what is drawn uses, and ends every animation and transition that ends, as
   * reduced motion would within a frame.
   */
  settle(): Promise<void>
  /**
   * Waits for the page to stop changing on its own: what its size observers set once told, and
   * what that renders. A page that is still changing after many rounds is said to be so.
   */
  quiet(): Promise<void>
  /**
   * Begins a walk from the top of the page, with nothing focused and no stop yet made, and notes
   * how every element is drawn then, so a mark of focus is told by what focus changes.
   */
  rest(): void
  /** Measures the mark round what has the focus; `done` once Tab has left the page or come round again. */
  stop(): Promise<Stop>
  /** The boxes round the page's demos that hold more than their width. */
  overflow(): Overflow[]
}

declare global {
  interface Window {
    geometry: Probe
  }
}

export function installProbe() {
  const SIDES = ['left', 'right', 'top', 'bottom'] as const
  type Box = Record<Side, number>
  /** Less than this is a rounding of layout, not a cut or a move. */
  const TOLERANCE = 0.5

  const PARTS = [null, '::before', '::after'] as const

  /** Rounds of drawing past which a page that goes on changing is taken never to stop. */
  const MOST_ROUNDS = 20

  /** Resolves at the browser's next drawing of the page, once the size observers already watching it are told. */
  const drawn = () =>
    new Promise<void>((resolve) => {
      const observer = new ResizeObserver(() => {
        observer.disconnect()
        resolve()
      })
      observer.observe(document.documentElement)
    })

  /** Resolves once the tasks already queued have run, as a framework queues its render. */
  const queuedRun = () =>
    new Promise<void>((resolve) => {
      const { port1, port2 } = new MessageChannel()
      port1.onmessage = () => resolve()
      port2.postMessage(null)
    })

  /** How a part is drawn in the ways focus marks it: a ring round it (an outline, a shadow), and its fill and edge. */
  const marksOf = (style: CSSStyleDeclaration) => ({
    ring: `${style.outlineStyle === 'none' ? 'none' : `${style.outlineWidth} ${style.outlineOffset} ${style.outlineColor}`} | ${style.boxShadow}`,
    fill: `${style.backgroundColor} ${style.backgroundImage} ${style.borderColor}`,
  })
  /** How each part of every element is marked with nothing focused. */
  const atRest = new WeakMap<Element, ReturnType<typeof marksOf>[]>()

  /** The controls this walk has stopped on. */
  let seen = new WeakSet<Element>()

  /** The demo an element stands in, by its title, or the part of the page it is in. */
  function placeOf(element: Element) {
    const demo = element.closest('section:has(> h2)')?.querySelector(':scope > h2')?.textContent
    if (demo) return ` in "${demo}"`
    const region = element.closest('nav[aria-label], header, aside')
    if (!region) return ''
    return region.matches('nav')
      ? ` in the ${region.getAttribute('aria-label')} links`
      : ` in the ${region.tagName.toLowerCase()}`
  }

  /** A control in the report: its role or tag, the name a reader knows it by, and where it stands. */
  function describe(control: Element) {
    const labelledBy = control.getAttribute('aria-labelledby')
    const name = (
      control.getAttribute('aria-label') ??
      (labelledBy
        ? labelledBy
            .split(' ')
            .map((id) => document.getElementById(id)?.textContent ?? '')
            .join(' ')
        : null) ??
      ((control as HTMLInputElement).labels?.[0]?.textContent || null) ??
      (control.textContent || null) ??
      control.getAttribute('placeholder') ??
      ''
    )
      .replace(/\s+/g, ' ')
      .trim()
    const role = control.getAttribute('role')
    const what = `${control.tagName.toLowerCase()}${role ? `[role=${role}]` : ''}`
    const named = name ? ` "${name.length > 40 ? `${name.slice(0, 40)}…` : name}"` : ''
    return `${what}${named}${placeOf(control)}`
  }

  /** A box in the report: its tag and first classes, and where it stands. */
  function describeBox(box: Element) {
    const classes = typeof box.className === 'string' ? box.className.split(' ').filter(Boolean).slice(0, 2) : []
    return `${[box.tagName.toLowerCase(), ...classes].join('.')}${placeOf(box)}`
  }

  /** Inputs whose text is typed, where a caret stands. */
  const TYPED = new Set(['text', 'search', 'email', 'url', 'tel', 'password', 'number'])

  /** Whether an element takes typing, and so shows a caret while it has the focus. */
  const takesTyping = (element: Element) =>
    (element instanceof HTMLElement && element.isContentEditable) ||
    element instanceof HTMLTextAreaElement ||
    (element instanceof HTMLInputElement && TYPED.has(element.type))

  /** The alpha of a computed colour, as getComputedStyle writes one. */
  function alpha(color: string) {
    if (color === 'transparent') return 0
    const slash = color.match(/\/\s*([\d.]+)(%?)\s*\)$/)
    if (slash) return Number(slash[1]) / (slash[2] ? 100 : 1)
    const rgba = color.match(/^rgba\((?:[^,]+,){3}\s*([\d.]+)\)$/)
    return rgba ? Number(rgba[1]) : 1
  }

  /**
   * How far a part's ring stands out of its box on each side: its outline, by its width and its
   * offset, and each shadow drawn outward, by as far as it is solid, its spread from where it is
   * put; its blur fades out past that. A ring in a colour that cannot be seen is none.
   */
  function reachOf(style: CSSStyleDeclaration): Box | null {
    const reach: Box = { left: -Infinity, right: -Infinity, top: -Infinity, bottom: -Infinity }
    let drawn = false
    const width = Number.parseFloat(style.outlineWidth)
    if (style.outlineStyle !== 'none' && width > 0 && alpha(style.outlineColor) > 0) {
      const out = width + Number.parseFloat(style.outlineOffset)
      for (const side of SIDES) reach[side] = out
      drawn = true
    }
    if (style.boxShadow !== 'none') {
      for (const layer of style.boxShadow.split(/,(?![^(]*\))/)) {
        if (/\binset\b/.test(layer)) continue
        const color = layer.match(/[a-z-]+\([^)]*\)|\btransparent\b/)?.[0] ?? ''
        if (alpha(color) === 0) continue
        const [x = 0, y = 0, , spread = 0] = (layer.replace(/\([^)]*\)/g, '').match(/-?[\d.]+px/g) ?? []).map(
          Number.parseFloat,
        )
        reach.left = Math.max(reach.left, spread - x)
        reach.right = Math.max(reach.right, spread + x)
        reach.top = Math.max(reach.top, spread - y)
        reach.bottom = Math.max(reach.bottom, spread + y)
        drawn = true
      }
    }
    return drawn ? reach : null
  }

  /** Whether an element's box holds those positioned against it: `absolute`, or `fixed` too. */
  function holds(style: CSSStyleDeclaration, fixed: boolean) {
    return (
      (!fixed && style.position !== 'static') ||
      style.transform !== 'none' ||
      style.translate !== 'none' ||
      style.rotate !== 'none' ||
      style.scale !== 'none' ||
      style.perspective !== 'none' ||
      style.filter !== 'none' ||
      style.backdropFilter !== 'none' ||
      style.containerType !== 'normal' ||
      /\b(layout|paint|strict|content)\b/.test(style.contain) ||
      /\b(transform|translate|rotate|scale|perspective|filter)\b/.test(style.willChange)
    )
  }

  /** An element's padding box, inside its edges and scrollbars, where it is in the window. */
  function paddingBox(element: Element): Box {
    const rect = element.getBoundingClientRect()
    const left = rect.left + element.clientLeft
    const top = rect.top + element.clientTop
    return { left, top, right: left + element.clientWidth, bottom: top + element.clientHeight }
  }

  /** Where an element cuts off what it holds along one axis, and whether it scrolls along it. */
  interface Span {
    start: number
    end: number
    scrolls: boolean
  }

  /**
   * Where an element cuts off what it holds, on each axis it does. One that clips (`overflow:
   * clip`, paint containment) cuts it off at its edge, or as far out as its overflow-clip-margin.
   * One that scrolls (`hidden`, `auto`, `scroll`) cuts it off at the ends of what it scrolls
   * through, as what lies short of them is brought into view by scrolling it; a mark past them is
   * never seen, as a mark of focus does not widen what there is to scroll.
   */
  function clipOf(element: Element): { x: Span | null; y: Span | null } {
    const style = getComputedStyle(element)
    if (style.display === 'contents' || style.display === 'inline') return { x: null, y: null }
    const paint = /\b(paint|strict|content)\b/.test(style.contain)
    const box = paddingBox(element)
    const margin = Number.parseFloat(style.overflowClipMargin.match(/-?[\d.]+px/)?.[0] ?? '0')
    const inset = (padding: string) =>
      style.overflowClipMargin.includes('content-box') ? Number.parseFloat(padding) : 0
    const edge = (start: number, end: number, padStart: string, padEnd: string): Span => ({
      start: start - margin + inset(padStart),
      end: end + margin - inset(padEnd),
      scrolls: false,
    })
    const x =
      style.overflowX === 'clip' || (paint && style.overflowX === 'visible')
        ? edge(box.left, box.right, style.paddingLeft, style.paddingRight)
        : style.overflowX === 'visible'
          ? null
          : style.direction === 'rtl'
            ? {
                start: box.right - element.scrollLeft - element.scrollWidth,
                end: box.right - element.scrollLeft,
                scrolls: true,
              }
            : {
                start: box.left - element.scrollLeft,
                end: box.left - element.scrollLeft + element.scrollWidth,
                scrolls: true,
              }
    const y =
      style.overflowY === 'clip' || (paint && style.overflowY === 'visible')
        ? edge(box.top, box.bottom, style.paddingTop, style.paddingBottom)
        : style.overflowY === 'visible'
          ? null
          : {
              start: box.top - element.scrollTop,
              end: box.top - element.scrollTop + element.scrollHeight,
              scrolls: true,
            }
    return { x, y }
  }

  /**
   * What cuts off a mark round `box`: each element above it that clips and holds it, walking up
   * the boxes that hold it, so a box positioned against one past a clipping element is not cut by
   * that element; then the window. Past one that scrolls, an axis is the scroller's alone: what is
   * seen of the mark along it is what the scroller shows, scrolled wherever it is.
   */
  function cutsOf(drawnOn: string, box: Box, reach: Box, position: string, above: Element | null): Cut[] {
    const ring = {
      left: box.left - reach.left,
      right: box.right + reach.right,
      top: box.top - reach.top,
      bottom: box.bottom + reach.bottom,
    }
    const cuts: Cut[] = []
    const open = { x: true, y: true }
    const check = (by: string, x: Span | null, y: Span | null) => {
      const amounts: Partial<Record<Side, number>> = {}
      if (x && open.x) {
        amounts.left = x.start - ring.left
        amounts.right = ring.right - x.end
        open.x = !x.scrolls
      }
      if (y && open.y) {
        amounts.top = y.start - ring.top
        amounts.bottom = ring.bottom - y.end
        open.y = !y.scrolls
      }
      const past: Partial<Record<Side, number>> = {}
      for (const side of SIDES) {
        const amount = amounts[side] ?? 0
        if (amount > TOLERANCE) past[side] = Math.round(amount * 10) / 10
      }
      if (Object.keys(past).length > 0) cuts.push({ drawnOn, by, past })
    }
    let held = position
    for (let element = above; element; element = element.parentElement) {
      const style = getComputedStyle(element)
      if ((held === 'absolute' || held === 'fixed') && !holds(style, held === 'fixed')) continue
      const clip = clipOf(element)
      if (clip.x || clip.y) check(describeBox(element), clip.x, clip.y)
      held = style.position
    }
    // What is fixed to the window stays in it; what is not scrolls with the page.
    const root = document.scrollingElement ?? document.documentElement
    const fixed = held === 'fixed'
    check(
      'the window',
      fixed
        ? { start: 0, end: root.clientWidth, scrolls: false }
        : { start: -root.scrollLeft, end: root.scrollWidth - root.scrollLeft, scrolls: true },
      fixed
        ? { start: 0, end: root.clientHeight, scrolls: false }
        : { start: -root.scrollTop, end: root.scrollHeight - root.scrollTop, scrolls: true },
    )
    return cuts
  }

  /** The padding box of the element that holds a box positioned `absolute` or `fixed` at `from`. */
  function holderBox(from: Element, fixed: boolean): Box {
    for (let element: Element | null = from; element; element = element.parentElement) {
      if (holds(getComputedStyle(element), fixed)) return paddingBox(element)
    }
    return { left: 0, top: 0, right: window.innerWidth, bottom: window.innerHeight }
  }

  /** Where a positioned `::before` or `::after` lies, from its insets in the box that holds it. */
  function pseudoBox(element: Element, style: CSSStyleDeclaration): Box {
    const holder = holderBox(element, style.position === 'fixed')
    const px = (value: string) => Number.parseFloat(value)
    const span = (start: string, end: string, size: string, from: number, to: number, margin: string) =>
      start !== 'auto' && end !== 'auto'
        ? [from + px(start), to - px(end)]
        : start !== 'auto'
          ? [from + px(start) + px(margin), from + px(start) + px(margin) + px(size)]
          : [to - px(end) - px(size), to - px(end)]
    const [left = 0, right = 0] = span(
      style.left,
      style.right,
      style.width,
      holder.left,
      holder.right,
      style.marginLeft,
    )
    const [top = 0, bottom = 0] = span(
      style.top,
      style.bottom,
      style.height,
      holder.top,
      holder.bottom,
      style.marginTop,
    )
    return { left, right, top, bottom }
  }

  /** A mark of focus: where it is drawn, its box, how far it stands out of it, and what holds it. */
  interface Mark {
    drawnOn: string
    box: Box
    reach: Box
    position: string
    above: Element | null
  }

  /**
   * Every place the focus draws a mark: a ring round the control, its `::before` or `::after`, or
   * what holds it (a field's frame, lit while its input has the focus), each where it differs from
   * how it is drawn with nothing focused. Where focus draws no ring, what it fills or edges is its
   * mark (a table's row, lit): its box, which then must not be cut off.
   */
  function marksRound(control: Element) {
    const rings: Mark[] = []
    const fills: Mark[] = []
    const unmeasured: string[] = []
    for (let element: Element | null = control; element; element = element.parentElement) {
      const rest = atRest.get(element)
      for (const [index, part] of PARTS.entries()) {
        const style = getComputedStyle(element, part)
        if (part && style.content === 'none') continue
        const now = marksOf(style)
        const was = rest?.[index]
        const reach = was?.ring === now.ring ? null : reachOf(style)
        const lit = was !== undefined && was.fill !== now.fill
        if (!reach && !lit) continue
        const drawnOn = `${element === control ? 'it' : describeBox(element)}${part ?? ''}`
        const placed = style.position === 'absolute' || style.position === 'fixed'
        if (part && !placed) {
          if (reach)
            unmeasured.push(`its ring is drawn on ${drawnOn}, which lies in the flow, where its box cannot be read`)
          continue
        }
        const mark = {
          drawnOn,
          box: part ? pseudoBox(element, style) : element.getBoundingClientRect(),
          reach: reach ?? { left: 0, right: 0, top: 0, bottom: 0 },
          position: style.position,
          above: part ? element : element.parentElement,
        }
        ;(reach ? rings : fills).push(mark)
      }
    }
    return { found: rings.length > 0 ? rings : fills, unmeasured }
  }

  window.geometry = {
    async settle() {
      // Laying the page out asks for the fonts it uses, which are then awaited.
      document.body.getBoundingClientRect()
      await document.fonts.ready
      for (const animation of document.getAnimations()) {
        if (animation.playState === 'finished') continue
        if (Number.isFinite(animation.effect?.getComputedTiming().endTime ?? Infinity)) animation.finish()
      }
    },

    async quiet() {
      const changes = new MutationObserver(() => {})
      changes.observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
      try {
        for (let round = 0; round < MOST_ROUNDS; round++) {
          await drawn()
          await queuedRun()
          if (changes.takeRecords().length === 0) return
        }
        throw new Error(`the page was still changing after ${MOST_ROUNDS} drawings`)
      } finally {
        changes.disconnect()
      }
    },

    rest() {
      // Focus goes to a stand-in at the top of the page and leaves with it: nothing has the focus,
      // and Tab goes on from there, as on a page just loaded.
      const start = document.createElement('span')
      start.tabIndex = -1
      document.body.prepend(start)
      start.focus({ preventScroll: true })
      start.remove()
      seen = new WeakSet()
      for (const element of document.querySelectorAll('*'))
        atRest.set(
          element,
          PARTS.map((part) => marksOf(getComputedStyle(element, part))),
        )
    },

    async stop() {
      const control = document.activeElement
      if (!control || control === document.body || seen.has(control)) return { done: true }
      seen.add(control)
      await window.geometry.settle()
      const { found, unmeasured } = marksRound(control)
      const cuts = found.flatMap((mark) => cutsOf(mark.drawnOn, mark.box, mark.reach, mark.position, mark.above))
      // What takes typing shows its focus by its caret where nothing else is drawn, as a browser has it.
      const unmarked = found.length === 0 && unmeasured.length === 0 && !takesTyping(control)
      return {
        done: false,
        control: describe(control),
        cuts,
        unmeasured: unmarked ? 'no mark of focus is drawn round it' : unmeasured[0],
      }
    },

    overflow() {
      const root = document.scrollingElement ?? document.documentElement
      const boxes = new Set<Element>([root])
      // The page's own boxes: those round its demos, not what a demo holds (a page drawn in a frame).
      for (const demo of document.querySelectorAll('main section:has(> h2)')) {
        if (demo.parentElement?.closest('section:has(> h2)')) continue
        for (let element: Element | null = demo; element; element = element.parentElement)
          if (clipOf(element).x) boxes.add(element)
      }
      const found: Overflow[] = []
      for (const box of boxes) {
        const by = box.scrollWidth - box.clientWidth
        if (by <= 0) continue
        const edge = box === root ? root.clientWidth : paddingBox(box).right
        // How far past the edge an element reaches: its box, or what it holds that spills out of it (its words).
        const past = (element: Element) => {
          const rect = element.getBoundingClientRect()
          return Math.max(rect.right, rect.left + element.clientLeft + element.scrollWidth) - edge
        }
        const from: string[] = []
        // Down to where it begins: an element past the edge none of whose own reaches as far.
        const begin = (element: Element) => {
          for (const child of element.children) {
            if (from.length >= 3 || clipOf(child).x) continue
            const amount = past(child)
            if (amount <= TOLERANCE) continue
            const deeper = [...child.children].some((inner) => !clipOf(inner).x && past(inner) >= amount - TOLERANCE)
            if (deeper) begin(child)
            else {
              const spills = child.getBoundingClientRect().right - edge < amount - TOLERANCE
              from.push(
                `${describeBox(child)}${spills ? ', what it holds spilling out of it,' : ''} by ${Math.round(amount * 10) / 10}px`,
              )
            }
          }
        }
        begin(box)
        found.push({ box: describeBox(box), by, from })
      }
      return found
    },
  }
}
