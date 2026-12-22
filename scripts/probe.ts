// What the geometry check reads inside a page of the workbench (geometry.ts): where the
// keyboard's focus is drawn and what cuts it off, and what makes the page wider than its window.
// `installProbe` is put in the page before the page's own scripts, so it imports nothing.

/** A side of a box. */
export type Side = 'left' | 'right' | 'top' | 'bottom'

/** A corner of a box. */
export type Corner = 'top left corner' | 'top right corner' | 'bottom left corner' | 'bottom right corner'

/** A mark of focus cut off by what holds it. */
export interface Cut {
  /** Where the mark is drawn: on the control, on its `::before` or `::after`, or on what holds it. */
  drawnOn: string
  /** What cuts it off: an element that clips what it holds, or the window. */
  by: string
  /** How far past that edge it stands, in px, on each side it does, and at each rounded corner that cuts it. */
  past: Partial<Record<Side | Corner, number>>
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

/**
 * Words that leave the box their lines are laid out in: drawn past its edge, cut off by it or by
 * what holds it, or cut short by an ellipsis with nothing to show them whole.
 */
interface Spill {
  /** The box the words are laid out in. */
  box: string
  /** The words, as far as a reader needs them to find them. */
  words: string
  how: 'past' | 'cut' | 'ellipsis'
  /** What cuts them off, where they are cut. */
  by?: string | undefined
  /** How far past its edge they stand, in px, on each side they do. */
  past: Partial<Record<Side, number>>
}

/** A box laid out in another that is too small for it, so it stands past its edge. */
interface Overrun {
  /** The box too small for what it lays out. */
  box: string
  /** What draws what it lays out that stands past it, by its tag and classes, and the words it shows. */
  drawn: string
  words: string
  past: Partial<Record<Side, number>>
}

/** Two boxes laid side by side in a row or a grid, what is drawn of one over what is drawn of the other. */
interface Overlap {
  row: string
  first: string
  second: string
  /** The size of the overlap past where the boxes themselves are placed over each other, in px. */
  width: number
  height: number
}

/** An item of a row that scrolls sideways, squashed narrower than what it holds rather than scrolled to. */
interface Squash {
  scroller: string
  item: string
  /** How wide it is, and how wide what it holds needs it to be, in px. */
  width: number
  needs: number
  /** How far the row scrolls, in px; 0 where it does not. */
  scrolls: number
}

/** Whatever is laid out wrong on a page as it rests. */
export interface Layout {
  spills: Spill[]
  overruns: Overrun[]
  overlaps: Overlap[]
  squashes: Squash[]
}

/** A group of choices one of which is chosen (tabs, a segmented track, a toolbar's toggles, a nav's links), and another of it to point at. */
interface Choice {
  chosen: string
  other: string
  /** What draws the group and the two, by their tags, roles and classes: the same wherever such a group stands. */
  kind: string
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
   * Holds every animation that never ends at its start, so two shots of one page match, and
   * leaves what a scroll drives, a row's fades, as its scroll sets it.
   */
  still(): void
  /**
   * Begins a walk from the top of the page, with nothing focused and no stop yet made, and notes
   * how every element is drawn then, so a mark of focus is told by what focus changes.
   */
  rest(): void
  /** Measures the mark round what has the focus; `done` once Tab has left the page or come round again. */
  stop(): Promise<Stop>
  /** The boxes round the page's demos that hold more than their width. */
  overflow(): Overflow[]
  /** What is laid out wrong as the page rests: words out of their box, a box out of what holds it, neighbours drawn over each other, a row squashed instead of scrolled. */
  layout(): Layout
  /** Every group on the page one of which is chosen, with another of it; each pair is kept, by its place in the list, for `pair`. */
  choices(): Choice[]
  /** The chosen one of a group `choices` found, and the other. */
  pair(index: number): Element[]
}

declare global {
  interface Window {
    geometry: Probe
  }
}

export function installProbe() {
  const SIDES = ['left', 'right', 'top', 'bottom'] as const
  type Box = Record<Side, number>
  /** The corners, by the sides each joins and the name its properties go by. */
  const CORNERS = [
    { corner: 'top left corner', x: 'left', y: 'top', property: 'top-left' },
    { corner: 'top right corner', x: 'right', y: 'top', property: 'top-right' },
    { corner: 'bottom left corner', x: 'left', y: 'bottom', property: 'bottom-left' },
    { corner: 'bottom right corner', x: 'right', y: 'bottom', property: 'bottom-right' },
  ] as const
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
    if (!region.matches('nav')) return ` in the ${region.tagName.toLowerCase()}`
    // A page's links to its sub-pages are named after it, and are the same on each page of a group.
    const label = region.getAttribute('aria-label')
    return label === document.querySelector('main h1')?.textContent
      ? " in the page's sub-page links"
      : ` in the ${label} links`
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
    const style = getComputedStyle(element)
    const left = rect.left + element.clientLeft
    const top = rect.top + element.clientTop
    // The browser gives what is inside in whole pixels: the end is the edge's own where that is what was rounded.
    const end = (rounded: number, edge: number) => (Math.abs(rounded - edge) < 1 ? edge : rounded)
    return {
      left,
      top,
      right: end(left + element.clientWidth, rect.right - Number.parseFloat(style.borderRightWidth)),
      bottom: end(top + element.clientHeight, rect.bottom - Number.parseFloat(style.borderBottomWidth)),
    }
  }

  /** Where an element cuts off what it holds along one axis, and whether it has more to scroll through along it. */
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
   * never seen, as a mark of focus does not widen what there is to scroll. One with nothing more
   * to scroll through cuts it off where it stands, as one that clips does.
   */
  function clipOf(element: Element): { x: Span | null; y: Span | null } {
    const style = getComputedStyle(element)
    if (style.display === 'contents' || style.display === 'inline') return { x: null, y: null }
    const paint = /\b(paint|strict|content)\b/.test(style.contain)
    const box = paddingBox(element)
    const scrolls = { x: element.scrollWidth > element.clientWidth, y: element.scrollHeight > element.clientHeight }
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
                scrolls: scrolls.x,
              }
            : {
                start: box.left - element.scrollLeft,
                end: box.left - element.scrollLeft + element.scrollWidth,
                scrolls: scrolls.x,
              }
    const y =
      style.overflowY === 'clip' || (paint && style.overflowY === 'visible')
        ? edge(box.top, box.bottom, style.paddingTop, style.paddingBottom)
        : style.overflowY === 'visible'
          ? null
          : {
              start: box.top - element.scrollTop,
              end: box.top - element.scrollTop + element.scrollHeight,
              scrolls: scrolls.y,
            }
    return { x, y }
  }

  /**
   * A rounded corner's curve: how far it runs along the box's top or foot (`x`) and along its
   * side (`y`), and the power it is drawn by: 2 for a round one, 4 for a squircle.
   */
  interface Curve {
    x: number
    y: number
    power: number
  }

  /**
   * The curve of each corner of a box `drawn` round one `border` big, whose style rounds it: a
   * ring's, wider by as far as it stands out, or what a box cuts off to, tighter by its edges. A
   * square corner stays square however far out the ring round it stands.
   */
  function curvesOf(style: CSSStyleDeclaration, border: Box, drawn: Box): Record<Corner, Curve> {
    const size = { x: border.right - border.left, y: border.bottom - border.top }
    const radii = CORNERS.map(({ property }) => {
      const [x = '0px', y = x] = style.getPropertyValue(`border-${property}-radius`).split(' ')
      const length = (radius: string, of: number) =>
        radius.endsWith('%') ? (Number.parseFloat(radius) / 100) * of : Number.parseFloat(radius)
      return { x: length(x, size.x), y: length(y, size.y) }
    })
    // Two corners longer together than the side they share shrink, and the rest with them.
    const [topLeft, topRight, bottomLeft, bottomRight] = radii as [Curve, Curve, Curve, Curve]
    const fits = Math.min(
      1,
      size.x / (topLeft.x + topRight.x),
      size.x / (bottomLeft.x + bottomRight.x),
      size.y / (topLeft.y + bottomLeft.y),
      size.y / (topRight.y + bottomRight.y),
    )
    return Object.fromEntries(
      CORNERS.map(({ corner, x, y, property }, index) => {
        const radius = radii[index]!
        const square = radius.x === 0 || radius.y === 0
        const out = (side: Side) =>
          side === 'left' || side === 'top' ? border[side] - drawn[side] : drawn[side] - border[side]
        const shape = style.getPropertyValue(`corner-${property}-shape`).match(/superellipse\((.+)\)/)?.[1] ?? '1'
        const curve = {
          x: square ? 0 : Math.max(0, radius.x * fits + out(x)),
          y: square ? 0 : Math.max(0, radius.y * fits + out(y)),
          power: 2 ** Number(shape.replace('infinity', 'Infinity')),
        }
        return [corner, curve]
      }),
    ) as Record<Corner, Curve>
  }

  /** How many points of a mark's curve are held against the corner that may cut it. */
  const CURVE_POINTS = 16

  /**
   * How far a mark's corner stands past the rounded corner of what cuts it off: the farthest its
   * curve leaves the other's, in the square the other is drawn in. Out of that square the box's
   * straight edges cut it, which are measured by themselves.
   */
  function pastCorner(mark: Box, curve: Curve, clip: Box, cutting: Curve, { x, y }: (typeof CORNERS)[number]) {
    if (cutting.x === 0 || cutting.y === 0) return 0
    // From the corner inwards, along either side.
    const inwards = (side: Side) =>
      side === 'left' || side === 'top' ? mark[side] - clip[side] : clip[side] - mark[side]
    const start = { x: inwards(x), y: inwards(y) }
    let past = 0
    for (let point = 0; point <= CURVE_POINTS; point++) {
      const angle = (point / CURVE_POINTS) * (Math.PI / 2)
      const along = start.x + curve.x * (1 - Math.cos(angle) ** (2 / curve.power))
      const down = start.y + curve.y * (1 - Math.sin(angle) ** (2 / curve.power))
      if (along < -TOLERANCE || down < -TOLERANCE || along >= cutting.x || down >= cutting.y) continue
      const [across, up] = [cutting.x - along, cutting.y - down]
      const out = ((across / cutting.x) ** cutting.power + (up / cutting.y) ** cutting.power) ** (1 / cutting.power)
      if (out > 1) past = Math.max(past, Math.hypot(across, up) * (1 - 1 / out))
    }
    return past
  }

  /**
   * What cuts off a mark: each element above it that clips and holds it, walking up the boxes that
   * hold it, so a box positioned against one past a clipping element is not cut by that element;
   * then the window. Past one that scrolls, an axis is the scroller's alone: what is seen of the
   * mark along it is what the scroller shows, scrolled wherever it is. What cuts it off at its
   * edges cuts a ring at its rounded corners too, as it stands where the focus came to rest.
   */
  function cutsOf({ drawnOn, style: drawn, box, reach, position, above }: Mark): Cut[] {
    const ring = reach
      ? {
          left: box.left - reach.left,
          right: box.right + reach.right,
          top: box.top - reach.top,
          bottom: box.bottom + reach.bottom,
        }
      : box
    const curves = reach && curvesOf(drawn, box, ring)
    const cuts: Cut[] = []
    const open = { x: true, y: true }
    const check = (by: string, x: Span | null, y: Span | null, element?: Element) => {
      const past: Partial<Record<Side | Corner, number>> = {}
      const add = (where: Side | Corner, amount: number) => {
        if (amount > TOLERANCE) past[where] = Math.round(amount * 10) / 10
      }
      if (curves && element && x && y && open.x && open.y) {
        const shown = paddingBox(element)
        const clip = {
          left: x.scrolls ? shown.left : x.start,
          right: x.scrolls ? shown.right : x.end,
          top: y.scrolls ? shown.top : y.start,
          bottom: y.scrolls ? shown.bottom : y.end,
        }
        const cutting = curvesOf(getComputedStyle(element), element.getBoundingClientRect(), clip)
        for (const each of CORNERS)
          add(each.corner, pastCorner(ring, curves[each.corner], clip, cutting[each.corner], each))
      }
      if (x && open.x) {
        add('left', x.start - ring.left)
        add('right', ring.right - x.end)
        open.x = !x.scrolls
      }
      if (y && open.y) {
        add('top', y.start - ring.top)
        add('bottom', ring.bottom - y.end)
        open.y = !y.scrolls
      }
      if (Object.keys(past).length > 0) cuts.push({ drawnOn, by, past })
    }
    let held = position
    for (let element = above; element; element = element.parentElement) {
      const style = getComputedStyle(element)
      if ((held === 'absolute' || held === 'fixed') && !holds(style, held === 'fixed')) continue
      const clip = clipOf(element)
      if (clip.x || clip.y) check(describeBox(element), clip.x, clip.y, element)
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

  /**
   * A mark of focus: where it is drawn, its box, how far a ring stands out of it, and what holds
   * it. One that fills or edges its box has no ring: it is whole in the shape of what cuts it.
   */
  interface Mark {
    drawnOn: string
    style: CSSStyleDeclaration
    box: Box
    reach: Box | null
    position: string
    above: Element | null
  }

  /**
   * Every place the focus draws a mark: a ring round the control, its `::before` or `::after`, or
   * what holds it (a field's frame, lit while its input has the focus), each where it differs from
   * how it is drawn with nothing focused. Where focus draws no ring, what it fills or edges is its
   * mark (a table's row, lit): its box, which then must not be cut off. A ring the browser draws
   * for want of the style's is a fault whatever its box.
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
        // An input clipped away behind what draws it (a slider's) is not seen, nor is its ring.
        if (reach && style.outlineStyle === 'auto' && style.clipPath === 'none')
          unmeasured.push("its ring is the browser's own, not the style's")
        const drawnOn = `${element === control ? 'it' : describeBox(element)}${part ?? ''}`
        const placed = style.position === 'absolute' || style.position === 'fixed'
        if (part && !placed) {
          if (reach)
            unmeasured.push(`its ring is drawn on ${drawnOn}, which lies in the flow, where its box cannot be read`)
          continue
        }
        const mark = {
          drawnOn,
          style,
          box: part ? pseudoBox(element, style) : element.getBoundingClientRect(),
          reach,
          position: style.position,
          above: part ? element : element.parentElement,
        }
        ;(reach ? rings : fills).push(mark)
      }
    }
    return { found: rings.length > 0 ? rings : fills, unmeasured }
  }

  /** Less than this is a hairline, which rounding and the smoothing of edges leave: no spill, no overlap. */
  const HAIRLINE = 1

  /** Rows of more items than this are long lists, whose items are not each held against every other. */
  const MOST_ITEMS = 200

  /** Elements whose insides are drawn by what they are, not laid out of boxes: an image, a field, a meter. */
  const REPLACED = new Set(['IMG', 'VIDEO', 'CANVAS', 'IFRAME', 'INPUT', 'TEXTAREA', 'SELECT', 'PROGRESS', 'METER'])

  /** What holds words that are not drawn as words of the page: a drawing's, a script's, a list a select opens. */
  const UNDRAWN = 'svg, script, style, noscript, template, textarea, select'

  const sizeOf = (rect: DOMRect | Box) => ({ width: rect.right - rect.left, height: rect.bottom - rect.top })

  const boxOf = (element: Element): Box => {
    const { left, right, top, bottom } = element.getBoundingClientRect()
    return { left, right, top, bottom }
  }

  const union = (a: Box | null, b: Box | null): Box | null =>
    !a
      ? b
      : !b
        ? a
        : {
            left: Math.min(a.left, b.left),
            right: Math.max(a.right, b.right),
            top: Math.min(a.top, b.top),
            bottom: Math.max(a.bottom, b.bottom),
          }

  const intersection = (a: Box, b: Box): Box | null => {
    const box = {
      left: Math.max(a.left, b.left),
      right: Math.min(a.right, b.right),
      top: Math.max(a.top, b.top),
      bottom: Math.min(a.bottom, b.bottom),
    }
    return box.right > box.left && box.bottom > box.top ? box : null
  }

  const rounded = (amount: number) => Math.round(amount * 10) / 10

  /** The sides of `box` that `inner` stands past by more than a hairline, and how far. */
  function pastOf(inner: Box, box: Box) {
    const amounts = {
      left: box.left - inner.left,
      right: inner.right - box.right,
      top: box.top - inner.top,
      bottom: inner.bottom - box.bottom,
    }
    const past: Partial<Record<Side, number>> = {}
    for (const side of SIDES) if (amounts[side] > HAIRLINE) past[side] = rounded(amounts[side])
    return past
  }

  /** The farthest of each side in `all`. */
  function farthest(all: Partial<Record<Side, number>>[]) {
    const past: Partial<Record<Side, number>> = {}
    for (const each of all)
      for (const side of SIDES) if (each[side] !== undefined) past[side] = Math.max(past[side] ?? 0, each[side])
    return past
  }

  const isEmpty = (past: Partial<Record<Side, number>>) => Object.keys(past).length === 0

  /** An element's content box, inside its edges and padding, where it is in the window. */
  function contentBox(element: Element): Box {
    const style = getComputedStyle(element)
    const box = paddingBox(element)
    return {
      left: box.left + Number.parseFloat(style.paddingLeft),
      right: box.right - Number.parseFloat(style.paddingRight),
      top: box.top + Number.parseFloat(style.paddingTop),
      bottom: box.bottom - Number.parseFloat(style.paddingBottom),
    }
  }

  /**
   * Whether nothing of an element is seen: it, or what holds it, is not shown or wholly
   * see-through, or is a box of a pixel or less that cuts off what it holds (a label for screen
   * readers alone). Kept in `known` for the measuring of a page as it rests.
   */
  function unseen(element: Element, known: Map<Element, boolean>): boolean {
    const was = known.get(element)
    if (was !== undefined) return was
    const style = getComputedStyle(element)
    const tiny =
      style.display !== 'inline' &&
      style.display !== 'contents' &&
      (style.overflowX !== 'visible' || style.overflowY !== 'visible') &&
      (element.clientWidth <= 1 || element.clientHeight <= 1)
    const own = style.display === 'none' || Number(style.opacity) === 0 || style.clipPath === 'inset(50%)' || tiny
    const is = own || (element.parentElement ? unseen(element.parentElement, known) : false)
    known.set(element, is)
    return is
  }

  /** What an element lays out in its flow: its children but those placed out of it, and those of a child that is no box. */
  function inFlow(element: Element): Element[] {
    return [...element.children].flatMap((child) => {
      const style = getComputedStyle(child)
      if (style.display === 'contents') return inFlow(child)
      if (style.display === 'none' || style.position === 'absolute' || style.position === 'fixed') return []
      return [child]
    })
  }

  /** Whether an element is drawn moved from where it is laid out, by a transform of its own. */
  const moved = (style: CSSStyleDeclaration) =>
    style.transform !== 'none' || style.translate !== 'none' || style.rotate !== 'none' || style.scale !== 'none'

  /**
   * What an element shows of what it holds, along each axis it cuts it off: as far as its edges
   * where it clips or hides what overflows, as no one can scroll it there, or through all it
   * scrolls where it scrolls. (`clipOf` reads one that hides what overflows as scrolling, as
   * focus scrolls it to what it reaches.)
   */
  function viewOf(element: Element): { x: Span | null; y: Span | null } {
    const clip = clipOf(element)
    const style = getComputedStyle(element)
    const box = paddingBox(element)
    const scrolls = (overflow: string) => overflow === 'auto' || overflow === 'scroll'
    return {
      x: clip.x?.scrolls && !scrolls(style.overflowX) ? { start: box.left, end: box.right, scrolls: false } : clip.x,
      y: clip.y?.scrolls && !scrolls(style.overflowY) ? { start: box.top, end: box.bottom, scrolls: false } : clip.y,
    }
  }

  /**
   * How far `boxes` stand past the ends of `span` along an axis, or `null` where every one lies
   * past them, hidden: wholly, or but for a hairline, which shows nothing of it.
   */
  function pastSpan(boxes: Box[], span: Span, axis: 'x' | 'y') {
    const [start, end] = axis === 'x' ? (['left', 'right'] as const) : (['top', 'bottom'] as const)
    if (boxes.every((box) => box[end] < span.start + HAIRLINE || box[start] > span.end - HAIRLINE)) return null
    const past: Partial<Record<Side, number>> = {}
    const before = Math.max(...boxes.map((box) => span.start - box[start]))
    const after = Math.max(...boxes.map((box) => box[end] - span.end))
    if (before > HAIRLINE) past[start] = rounded(before)
    if (after > HAIRLINE) past[end] = rounded(after)
    return past
  }

  /** Whether a box cuts its words short on purpose along an axis, with an ellipsis: on its line, or after its last line. */
  const truncates = (style: CSSStyleDeclaration, axis: 'x' | 'y') =>
    axis === 'x'
      ? style.textOverflow !== 'clip' && style.overflowX !== 'visible'
      : style.webkitLineClamp !== 'none' && style.overflowY !== 'visible'

  /** Whether the words a box cuts short are shown whole elsewhere: a Truncate's tooltip, or a title. */
  const shownWhole = (element: Element) => element.closest('[data-truncate], [title]') !== null

  /** Whether a text is drawn in a colour that can be seen. */
  const inked = (style: CSSStyleDeclaration) =>
    alpha(style.webkitTextFillColor || style.color) > 0 || style.backgroundClip === 'text'

  /** The boxes of the characters of `text` from `start` to `end`, a box to each line they stand on. */
  function rectsOf(text: Text, start: number, end: number) {
    const range = document.createRange()
    range.setStart(text, start)
    range.setEnd(text, end)
    return [...range.getClientRects()].filter((rect) => rect.width > 0 && rect.height > 0)
  }

  /**
   * Where the glyphs of a text stand, a box to each line: as wide as its words, and as tall as the
   * font's em, centred where the line's box stands taller by the font's ascent and descent. A
   * text on several lines has a box to each word instead, as the spaces where its lines break may
   * hang past its box, drawing nothing.
   */
  function glyphsOf(text: Text, style: CSSStyleDeclaration): Box[] {
    const first = text.data.search(/\S/)
    if (first < 0) return []
    let rects = rectsOf(text, first, text.data.trimEnd().length)
    if (rects.length > 1)
      rects = [...text.data.matchAll(/\S+/g)].flatMap((word) => rectsOf(text, word.index, word.index + word[0].length))
    const em = Number.parseFloat(style.fontSize)
    return rects.map((rect) => {
      const height = Math.min(rect.height, em)
      const top = rect.top + (rect.height - height) / 2
      return { left: rect.left, right: rect.right, top, bottom: top + height }
    })
  }

  /** The box a text's lines are laid out in: the nearest element round it that is a box, not a run of a line. */
  function holderOf(text: Text) {
    for (let element = text.parentElement; element; element = element.parentElement) {
      const display = getComputedStyle(element).display
      if (display !== 'inline' && display !== 'contents') return element
    }
    return null
  }

  /** What is seen of `boxes` through `box`, cut off at its edges along `axis`; none where it shows nothing of them. */
  function seenThrough(boxes: Box[], box: Box, axis: 'x' | 'y') {
    const [start, end] = axis === 'x' ? (['left', 'right'] as const) : (['top', 'bottom'] as const)
    return boxes
      .map((each) => ({ ...each, [start]: Math.max(each[start], box[start]), [end]: Math.min(each[end], box[end]) }))
      .filter((each) => each[end] > each[start])
  }

  /**
   * How words leave their box, if they do: past its edge where it lets them show, or cut off by
   * it or by what holds it, as a box past a pixel or so would cut them; but for a box that scrolls
   * to them, and one that cuts them short with an ellipsis while what holds them shows them
   * whole. Words wholly cut off are hidden, not spilt, as a closed panel or a reel's other faces.
   * Past each box that cuts them off as it should, only what it shows of them is held against
   * what holds it.
   */
  function spillOf(glyphs: Box[], holder: Element): Omit<Spill, 'box' | 'words'> | 'hidden' | null {
    let seen = glyphs
    /** What `box` does to the words seen so far along `axis`: hides them, cuts them off, or shows what it shows. */
    const through = (box: Element, style: CSSStyleDeclaration, span: Span, axis: 'x' | 'y') => {
      const past = pastSpan(seen, span, axis)
      if (!past) return 'hidden'
      if (!isEmpty(past) && !span.scrolls) {
        if (!truncates(style, axis)) return { how: 'cut' as const, by: describeBox(box), past }
        if (!shownWhole(box)) return { how: 'ellipsis' as const, past }
      }
      seen = seenThrough(seen, paddingBox(box), axis)
      return seen.length === 0 ? 'hidden' : null
    }
    const style = getComputedStyle(holder)
    const own = viewOf(holder)
    const outside = pastOf(glyphs.reduce<Box | null>(union, null)!, boxOf(holder))
    for (const axis of ['x', 'y'] as const) {
      const span = own[axis]
      const found = span && through(holder, style, span, axis)
      if (found) return found
    }
    const shows = Object.fromEntries(
      Object.entries(outside).filter(([side]) => !own[side === 'left' || side === 'right' ? 'x' : 'y']),
    )
    if (!isEmpty(shows)) return { how: 'past', past: shows }
    // Then what holds the box: those that cut off what they hold, each where what it holds is positioned against it.
    let held = style.position
    for (let element = holder.parentElement; element; element = element.parentElement) {
      const above = getComputedStyle(element)
      if ((held === 'absolute' || held === 'fixed') && !holds(above, held === 'fixed')) continue
      held = above.position
      const view = viewOf(element)
      for (const axis of ['x', 'y'] as const) {
        const span = view[axis]
        const found = span && through(element, above, span, axis)
        if (found) return found
      }
    }
    return null
  }

  /** The words of the page that leave their box, a finding to each box. */
  function spills(known: Map<Element, boolean>): Spill[] {
    const found = new Map<Element, Spill>()
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node as Text
      const parent = text.parentElement
      if (!parent || !/\S/.test(text.data) || parent.closest(UNDRAWN) || unseen(parent, known)) continue
      const style = getComputedStyle(parent)
      if (style.visibility !== 'visible' || !inked(style)) continue
      const holder = holderOf(text)
      const glyphs = glyphsOf(text, style)
      if (!holder || glyphs.length === 0) continue
      const spill = spillOf(glyphs, holder)
      if (!spill || spill === 'hidden') continue
      const words = text.data.replace(/\s+/g, ' ').trim()
      const was = found.get(holder)
      if (!was) found.set(holder, { box: describeBox(holder), words, ...spill })
      else {
        was.words = `${was.words} ${words}`
        was.past = farthest([was.past, spill.past])
      }
    }
    return [...found.values()].map((spill) => ({
      ...spill,
      words: spill.words.length > 60 ? `${spill.words.slice(0, 60)}…` : spill.words,
    }))
  }

  /**
   * Every box laid out in another that stands past it: its margin box out of the other's content
   * box across, so a box drawn out past its holder by a negative margin is where it is meant to
   * be; and its box out of it down the page, where margins pass through what holds them. A box
   * that cuts off or scrolls what overflows it is meant to hold more, as is one that aligns what
   * it holds `unsafe`, which says that it may stand out of it; a box moved from where it is laid
   * out (transformed, offset, stuck, floated) is drawn where it is put, and a drawing's insides
   * are its own.
   */
  function overruns(known: Map<Element, boolean>): Overrun[] {
    const found: Overrun[] = []
    for (const box of document.body.querySelectorAll('*')) {
      if (box instanceof SVGElement || REPLACED.has(box.tagName) || unseen(box, known)) continue
      const style = getComputedStyle(box)
      if (style.display === 'inline' || style.display === 'contents') continue
      const view = viewOf(box)
      if ((view.x && view.y) || `${style.alignItems} ${style.justifyContent} ${style.justifyItems}`.includes('unsafe'))
        continue
      const inner = contentBox(box)
      for (const child of inFlow(box)) {
        const placed = getComputedStyle(child)
        if (
          `${placed.alignSelf} ${placed.justifySelf}`.includes('unsafe') ||
          placed.display === 'inline' ||
          placed.float !== 'none' ||
          placed.position === 'sticky' ||
          moved(placed) ||
          (placed.position === 'relative' &&
            (Number.parseFloat(placed.left) !== 0 || Number.parseFloat(placed.top) !== 0)) ||
          unseen(child, known)
        )
          continue
        const rect = child.getBoundingClientRect()
        if (rect.width === 0 && rect.height === 0) continue
        const margin = (side: string) => Number.parseFloat(placed.getPropertyValue(`margin-${side}`)) || 0
        const laid = {
          left: view.x ? inner.left : rect.left - margin('left'),
          right: view.x ? inner.right : rect.right + margin('right'),
          top: view.y ? inner.top : rect.top - Math.min(0, margin('top')),
          bottom: view.y ? inner.bottom : rect.bottom + Math.min(0, margin('bottom')),
        }
        const past = pastOf(laid, inner)
        if (!isEmpty(past)) found.push({ box: describeBox(box), drawn: drawnAs(child), words: shortWords(child), past })
      }
    }
    return found
  }

  /** Whether an element paints a box of its own: a fill, an edge, or what it is (an image, a field, a drawing). */
  function paints(element: Element, style: CSSStyleDeclaration) {
    if (style.visibility !== 'visible') return false
    if (element instanceof SVGSVGElement || REPLACED.has(element.tagName)) return true
    if (alpha(style.backgroundColor) > 0 || style.backgroundImage !== 'none') return true
    return SIDES.some(
      (side) =>
        Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        style.getPropertyValue(`border-${side}-style`) !== 'none' &&
        alpha(style.getPropertyValue(`border-${side}-color`)) > 0,
    )
  }

  /**
   * Where what an element draws lies, kept in `inks`: its own box where it paints one, and its
   * words and what it holds, but what it cuts off and what is fixed to the window; `null` where
   * it draws nothing.
   */
  function inkOf(element: Element, inks: Map<Element, Box | null>, known: Map<Element, boolean>): Box | null {
    const was = inks.get(element)
    if (was !== undefined) return was
    let ink: Box | null = null
    const style = getComputedStyle(element)
    if (!unseen(element, known) && style.position !== 'fixed') {
      if (paints(element, style)) ink = boxOf(element)
      if (!(element instanceof SVGElement) && !REPLACED.has(element.tagName)) {
        for (const node of element.childNodes) {
          if (node instanceof Element) ink = union(ink, inkOf(node, inks, known))
          else if (node instanceof Text && style.visibility === 'visible' && inked(style))
            ink = glyphsOf(node, style).reduce<Box | null>(union, ink)
        }
      }
      const cut = style.overflowX !== 'visible' || style.overflowY !== 'visible'
      if (ink && cut) {
        const box = paddingBox(element)
        ink = intersection(ink, {
          left: style.overflowX === 'visible' ? ink.left : box.left,
          right: style.overflowX === 'visible' ? ink.right : box.right,
          top: style.overflowY === 'visible' ? ink.top : box.top,
          bottom: style.overflowY === 'visible' ? ink.bottom : box.bottom,
        })
      }
    }
    inks.set(element, ink)
    return ink
  }

  /**
   * Every two items of a row or a grid whose drawings overlap past where their boxes do. Where
   * boxes are laid over each other it is meant (a negative margin stacking avatars, a grid's
   * cell holding two, a transform), so only what is drawn out of a box onto its neighbour counts.
   */
  function overlaps(known: Map<Element, boolean>): Overlap[] {
    const found: Overlap[] = []
    const inks = new Map<Element, Box | null>()
    for (const row of document.body.querySelectorAll('*')) {
      if (row instanceof SVGElement || unseen(row, known)) continue
      if (!/flex|grid/.test(getComputedStyle(row).display)) continue
      const items = inFlow(row).filter((item) => !unseen(item, known))
      if (items.length < 2 || items.length > MOST_ITEMS) continue
      const boxes = items.map(boxOf)
      const drawn = items.map((item) => inkOf(item, inks, known))
      for (let first = 0; first < items.length; first++) {
        for (let second = first + 1; second < items.length; second++) {
          const a = drawn[first]
          const b = drawn[second]
          const both = a && b && intersection(a, b)
          if (!both) continue
          const laid = intersection(boxes[first]!, boxes[second]!)
          const over = sizeOf(both)
          const meant = laid ? sizeOf(laid) : { width: 0, height: 0 }
          if (over.width <= HAIRLINE || over.height <= HAIRLINE) continue
          if (over.width - meant.width <= HAIRLINE && over.height - meant.height <= HAIRLINE) continue
          found.push({
            row: describeBox(row),
            first: describeItem(items[first]!, false),
            second: describeItem(items[second]!, false),
            width: rounded(over.width),
            height: rounded(over.height),
          })
        }
      }
    }
    return found
  }

  /** How wide an element is at the least, laid out alone at the width of what it holds; what caps its width still caps it. */
  function minContent(element: HTMLElement | SVGElement) {
    const before = element.getAttribute('style')
    element.style.setProperty('width', 'min-content', 'important')
    element.style.setProperty('flex', 'none', 'important')
    const { width } = element.getBoundingClientRect()
    if (before === null) element.removeAttribute('style')
    else element.setAttribute('style', before)
    return width
  }

  /**
   * Every item of a row that scrolls sideways squashed narrower than what it holds, when the
   * row should scroll to it instead. The row is the scroller, or what it holds alone, down to
   * what lays several items side by side.
   */
  function squashes(known: Map<Element, boolean>): Squash[] {
    const found: Squash[] = []
    for (const scroller of document.body.querySelectorAll('*')) {
      const style = getComputedStyle(scroller)
      if ((style.overflowX !== 'auto' && style.overflowX !== 'scroll') || unseen(scroller, known)) continue
      let row = scroller
      let items = inFlow(row)
      while (items.length === 1) {
        row = items[0]!
        items = inFlow(row)
      }
      const laid = getComputedStyle(row)
      const across = laid.display.includes('grid') || (laid.display.includes('flex') && laid.flexDirection === 'row')
      if (!across || items.length < 2) continue
      for (const item of items) {
        if (!(item instanceof HTMLElement || item instanceof SVGElement) || unseen(item, known)) continue
        if (moved(getComputedStyle(item))) continue
        const width = item.getBoundingClientRect().width
        const needs = minContent(item)
        if (needs - width > HAIRLINE)
          found.push({
            scroller: describeBox(scroller),
            item: describeItem(item, false),
            width: rounded(width),
            needs: rounded(needs),
            scrolls: Math.max(0, scroller.scrollWidth - scroller.clientWidth),
          })
      }
    }
    return found
  }

  /** The words of an element a reader sees: not those hidden, nor those for screen readers alone. */
  function wordsOf(element: Element) {
    const known = new Map<Element, boolean>()
    const words: string[] = []
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const parent = node.parentElement
      if (!parent || parent.closest(UNDRAWN) || unseen(parent, known)) continue
      if (getComputedStyle(parent).visibility === 'visible') words.push(node.textContent ?? '')
    }
    return words.join(' ').replace(/\s+/g, ' ').trim()
  }

  /** An element in the report that is not a control: its tag and first classes, its words, and, unless it is told with what holds it, where it stands. */
  function describeItem(element: Element, placed = true) {
    const words = shortWords(element)
    return `${drawnAs(element)}${words ? ` "${words}"` : ''}${placed ? placeOf(element) : ''}`
  }

  /** What draws an element, as far as a reader needs it to find it: its tag and its first classes. */
  function drawnAs(element: Element) {
    const classes =
      typeof element.className === 'string' ? element.className.split(' ').filter(Boolean).slice(0, 2) : []
    return [element.tagName.toLowerCase(), ...classes].join('.')
  }

  /** The words an element shows, as many as name it. */
  function shortWords(element: Element) {
    const words = wordsOf(element)
    return words.length > 30 ? `${words.slice(0, 30)}…` : words
  }

  /** What marks one of a group chosen: selected, checked, pressed, or the current one of a nav's links. */
  const CHOSEN =
    '[aria-selected="true"], [aria-checked="true"], [aria-pressed="true"], [aria-current]:not([aria-current="false"]), [data-checked]'

  /** What holds a group of choices: tabs, a track of options, a toolbar, a list, a nav. */
  const GROUP =
    '[role=tablist], [role=radiogroup], [role=toolbar], [role=group], [role=menubar], [role=listbox], [role=grid], [role=tree], nav'

  /** What a person chooses with: a link, a button, a field, or what takes a control's role or the keyboard's focus. */
  const CONTROL =
    'a[href], button, input, select, [role=tab], [role=radio], [role=option], [role=menuitemradio], [role=checkbox], [role=switch], [role=link], [role=button], [role=treeitem], [role=gridcell], [tabindex]'

  /** An element by what draws it: its tag, its role and its classes. */
  const makeOf = (element: Element) =>
    `${element.tagName.toLowerCase()}${element.hasAttribute('role') ? `[role=${element.getAttribute('role')}]` : ''}.${[...element.classList].sort().join('.')}`

  /** The groups `choices` found last, each its chosen one and another, for `pair`. */
  let pairs: Element[][] = []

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

    still() {
      for (const animation of document.getAnimations()) {
        if (!(animation.timeline instanceof DocumentTimeline)) continue
        if (Number.isFinite(animation.effect?.getComputedTiming().endTime ?? Infinity)) continue
        animation.pause()
        animation.currentTime = 0
      }
    },

    async quiet() {
      let changed = false
      const changes = new MutationObserver(() => {
        changed = true
      })
      changes.observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
      try {
        for (let round = 0; round < MOST_ROUNDS; round++) {
          changed = false
          await drawn()
          await queuedRun()
          if (!changed && changes.takeRecords().length === 0) return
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
      const cuts = found.flatMap(cutsOf)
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

    layout() {
      const known = new Map<Element, boolean>()
      // Squashes last: each item is measured laid out alone, and put back, which the others must not see.
      return {
        spills: spills(known),
        overruns: overruns(known),
        overlaps: overlaps(known),
        squashes: squashes(known),
      }
    },

    choices() {
      const known = new Map<Element, boolean>()
      const groups = new Set<Element>()
      pairs = []
      const found: Choice[] = []
      for (const chosen of document.querySelectorAll(CHOSEN)) {
        const group = chosen.parentElement?.closest(GROUP) ?? chosen.parentElement
        if (!group || groups.has(group) || !chosen.matches(CONTROL) || unseen(chosen, known)) continue
        const { width, height } = chosen.getBoundingClientRect()
        if (width < 4 || height < 4) continue
        const role = chosen.getAttribute('role')
        const others = [...group.querySelectorAll(role ? `[role="${role}"]` : chosen.tagName)].filter(
          (other) =>
            other.matches(CONTROL) &&
            !other.matches(CHOSEN) &&
            !other.matches(':disabled, [aria-disabled="true"], [data-disabled]') &&
            (role !== null || !other.hasAttribute('role')) &&
            [...other.classList].some((name) => chosen.classList.contains(name)) &&
            (other.parentElement?.closest(GROUP) ?? other.parentElement) === group &&
            !other.contains(chosen) &&
            !chosen.contains(other) &&
            !unseen(other, known),
        )
        const other =
          others.find((each) => chosen.compareDocumentPosition(each) & Node.DOCUMENT_POSITION_FOLLOWING) ??
          others.at(-1)
        if (!other) continue
        groups.add(group)
        pairs.push([chosen, other])
        found.push({
          chosen: describeItem(chosen),
          other: describeItem(other),
          kind: `${makeOf(group)} > ${makeOf(chosen)} | ${makeOf(other)}`,
        })
      }
      return found
    },

    pair(index) {
      return pairs[index] ?? []
    },
  }
}
