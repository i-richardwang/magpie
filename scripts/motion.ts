// Holds the workbench to how it moves, in Chrome itself with the GPU drawing it, through
// Playwright, as a person sees it: with motion, the page's clock running on its own. Every page
// of every style is pressed where pressing changes what it shows: what discloses, a tab, a
// radio, a switch, a checkbox, a summary, what toggles, a few of each, and, on the pages where a
// plain button opens or shows something, its buttons. The frame's sidebar is folded and opened
// again at several widths of the window, as what steps on a box's width snaps mid-motion only
// where the motion carries the box across the step. Every element drawn is watched for as long
// as a motion lasts, a frame at a time, and may not go back on itself, nor leap, nor the page
// stall (paths.ts). What a pressed page shows is put back after (Escape, or the page loaded
// again) before the next press.
//
// Frames are read once drawn, so a layout made and undone within one frame is not taken for one
// drawn, each with the clock it was drawn at, and a frame read twice is read once. What stands
// in a demo is placed from the demo's corner, as the demo is the window it is shown in: the
// workbench's own frame, folding round it, moves the demo, not what is in it. What moves in a
// loop that never ends (a spinner, a sweep) is passed over with all it holds, as it starts again
// by design; so is what is drawn turned, whose box grows and shrinks round it though it does not
// move; and what is not seen while it moves, faded to nothing, hidden, or cut off whole by what
// holds it, is taken as not drawn then. A box that draws nothing of its own, only laying out
// what it holds, is not judged: what it holds is. The time the watch spends reading a frame is
// its own, not counted to the page. Chrome's own headless shell, Playwright's by default, skips
// frames and draws leaps that are not there, so the check needs Chrome installed.
//
// The workbench is built into a temporary folder and served from there, or, given `--at` and
// an address, taken from a server already running. Pages named after the options are the only
// ones pressed, the sidebar folded on the first of them: `bun scripts/motion.ts --at
// http://localhost:5391 tabs drawer`.

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import type { Browser, Locator, Page } from 'playwright'
import { chromium } from 'playwright'
import type { PreviewServer } from 'vite'
import { build, preview } from 'vite'

import { ENGLISH } from '../registry/ui/contract/labels'
import { STYLES } from '../styles'
import type { Box, Fault, Stall } from './paths'
import { faultsOf, stallsOf } from './paths'
import type { Finding } from './report'
import { collate } from './report'
import type { Viewport } from './workbench'
import { CONFIG, pagesOf } from './workbench'

/** An element that moved while watched: what it is, and where it was drawn as each frame was read, `null` where it was not. */
interface Moved {
  element: string
  boxes: (Box | null)[]
}

/** What a watch saw: the clock each frame was read at, how long each reading took, in ms, and every element that moved. */
interface Watched {
  clocks: number[]
  spent: number[]
  moved: Moved[]
}

/** What holds an element and cuts off what runs past it, across, down or both. */
interface Holder {
  holder: Element
  across: boolean
  down: boolean
}

/** A control a page is pressed by: the selector that finds it, its place among what that finds, and its name in the report. */
interface Control {
  selector: string
  index: number
  name: string
}

/** What the check reads inside a page of the workbench (`installWatch`). */
interface Watch {
  /** Resolves once nothing in the page has changed, nor moved but in a loop, for two frames, or after a few seconds of waiting. */
  rest(): Promise<void>
  /** Notes the page as it is, for `same`. */
  mark(): void
  /** Whether the page is as `mark` noted it. */
  same(): boolean
  /** The controls each selector of `kinds` finds, so many of each, drawn and not disabled, nor already chosen. */
  controls(kinds: readonly string[], most: number): Control[]
  /** Begins reading every element drawn after each frame. */
  watch(): void
  /** Ends the watch, with what it saw. */
  done(): Watched
}

declare global {
  interface Window {
    motion: Watch
  }
}

/**
 * Put in every page before its own scripts, so it imports nothing. Every page is loaded as on a
 * first visit, with nothing kept from the last (a sidebar left folded).
 */
function installWatch() {
  if (location.protocol.startsWith('http')) localStorage.clear()

  /** A change of less than this, in px, is a rounding of layout, not a move. */
  const MOVED = 0.5
  /** A demo of a page, its title over it: what stands in it is placed from its corner, and named by it. */
  const DEMO_SECTION = 'section:has(> h2)'
  /** The longest `rest` waits for a page that goes on changing, in ms. */
  const MOST_WAIT = 3000
  /** A control that pressing would not change: disabled, or already the one chosen. */
  const UNPRESSABLE =
    ':disabled, [aria-disabled="true"], [data-disabled], [aria-selected="true"], [aria-checked="true"], :checked'

  const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))

  /** An element in the report: its tag, role and first classes, its words, and the demo it stands in or part of the page. */
  function name(element: Element) {
    const role = element.getAttribute('role')
    const classes = typeof element.className === 'string' ? element.className.split(' ').filter(Boolean) : []
    const what = [`${element.tagName.toLowerCase()}${role ? `[role=${role}]` : ''}`, ...classes.slice(0, 2)].join('.')
    const words = (element.getAttribute('aria-label') ?? element.textContent ?? '').replace(/\s+/g, ' ').trim()
    const said = words ? ` "${words.length > 30 ? `${words.slice(0, 30)}…` : words}"` : ''
    const demo = element.closest(DEMO_SECTION)?.querySelector(':scope > h2')?.textContent
    const region = element.closest('main, aside, nav, header, [role=dialog], [role=alertdialog]')
    const place = demo
      ? ` in "${demo}"`
      : region
        ? ` in the ${region.getAttribute('role') ?? region.tagName.toLowerCase()}`
        : ''
    return `${what}${said}${place}`
  }

  /** The elements an animation that never ends draws, with all they hold. */
  function looping() {
    const roots = document
      .getAnimations()
      .filter((animation) => animation.effect?.getComputedTiming().iterations === Number.POSITIVE_INFINITY)
      .map((animation) => (animation.effect as KeyframeEffect).target)
    return new Set(roots.flatMap((root) => (root ? [root, ...root.querySelectorAll('*')] : [])))
  }

  /** Whether a finite animation is running. */
  const moving = () =>
    document
      .getAnimations()
      .some(
        (animation) =>
          animation.playState === 'running' &&
          Number.isFinite(animation.effect?.getComputedTiming().endTime ?? Number.POSITIVE_INFINITY),
      )

  /** Whether a colour is see-through: transparent, or with none of its alpha. */
  const clear = (color: string) =>
    color === '' || color === 'transparent' || /^rgba\([^)]*,\s*0\)$/.test(color) || /\/\s*0\)$/.test(color)

  /**
   * Whether an element draws anything of its own: words, a picture or a control, a fill, an edge,
   * a shadow, or what comes before or after it. A box that only lays out what it holds is not seen
   * to move; what it holds is.
   */
  function paints(element: Element) {
    if (element instanceof SVGElement || element.matches('img, canvas, video, iframe, input, textarea, select, hr'))
      return true
    if ([...element.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()))
      return true
    if (
      ['::before', '::after'].some((pseudo) => {
        const drawn = getComputedStyle(element, pseudo)
        return drawn.content !== 'none' && drawn.visibility === 'visible'
      })
    )
      return true
    const style = getComputedStyle(element)
    const edged = ['top', 'right', 'bottom', 'left'].some(
      (side) =>
        Number.parseFloat(style.getPropertyValue(`border-${side}-width`)) > 0 &&
        !clear(style.getPropertyValue(`border-${side}-color`)),
    )
    return (
      !clear(style.backgroundColor) ||
      style.backgroundImage !== 'none' ||
      edged ||
      style.boxShadow !== 'none' ||
      (style.outlineStyle !== 'none' && Number.parseFloat(style.outlineWidth) > 0)
    )
  }

  /** Whether an element is drawn turned, or in what is: its box is then the box round it turned, which grows and shrinks though nothing moves. */
  function turned(element: Element | null, known: Map<Element, boolean>): boolean {
    if (!element) return false
    const seen = known.get(element)
    if (seen !== undefined) return seen
    const style = getComputedStyle(element)
    const { b, c } = new DOMMatrixReadOnly(style.transform)
    const is =
      (style.rotate !== 'none' && Number.parseFloat(style.rotate) !== 0) ||
      Math.abs(b) > 1e-6 ||
      Math.abs(c) > 1e-6 ||
      turned(element.parentElement, known)
    known.set(element, is)
    return is
  }

  /**
   * What holds an element and cuts off what runs past it, across, down or both: what is placed
   * absolutely is cut off only by what it is placed in and what holds that, and what is fixed to
   * the window by nothing.
   */
  function holdersOf(element: Element) {
    const holders: Holder[] = []
    let position = getComputedStyle(element).position
    for (let holder = element.parentElement; holder && position !== 'fixed'; holder = holder.parentElement) {
      const style = getComputedStyle(holder)
      if (position === 'absolute' && style.position === 'static' && style.transform === 'none') continue
      position = style.position
      const [across, down] = [style.overflowX !== 'visible', style.overflowY !== 'visible']
      if (across || down) holders.push({ holder, across, down })
    }
    return holders
  }

  /** Whether `holders` cut all of a box drawn at `rect` off, as a column folded to nothing does what it holds. */
  function cutOff({ x, y, width, height }: DOMRect, holders: readonly Holder[], rects: Map<Element, DOMRect>) {
    let [left, top, right, bottom] = [x, y, x + width, y + height]
    for (const { holder, across, down } of holders) {
      const edge = rectOf(holder, rects)
      if (across) [left, right] = [Math.max(left, edge.left), Math.min(right, edge.right)]
      if (down) [top, bottom] = [Math.max(top, edge.top), Math.min(bottom, edge.bottom)]
      if (right - left < Math.min(width, 1) || bottom - top < Math.min(height, 1)) return true
    }
    return false
  }

  /** Where `element` is drawn, read once a frame into `rects`. */
  function rectOf(element: Element, rects: Map<Element, DOMRect>) {
    let rect = rects.get(element)
    if (!rect) {
      rect = element.getBoundingClientRect()
      rects.set(element, rect)
    }
    return rect
  }

  let marked = ''
  let watching = false
  let clocks: number[] = []
  let spent: number[] = []
  let tracked = new Map<Element, (Box | null)[]>()
  /** The demo each element stands in, or `null`. */
  let demos = new Map<Element, Element | null>()
  /** What was drawn turned while it moved, which is passed over. */
  let turning = new Set<Element>()
  /** What can cut off each element that has moved. */
  let held = new Map<Element, Holder[]>()

  /** Where an element drawn at `rect` stands, from the corner of the demo it stands in. */
  function placed(element: Element, { x, y, width, height }: DOMRect, rects: Map<Element, DOMRect>): Box {
    let demo = demos.get(element)
    if (demo === undefined) {
      demo = element.parentElement?.closest(DEMO_SECTION) ?? null
      demos.set(element, demo)
    }
    if (!demo) return [x, y, width, height]
    const corner = rectOf(demo, rects)
    return [x - corner.x, y - corner.y, width, height]
  }

  /**
   * Reads where every element is drawn, as the frame last drawn shows it, and how long the reading
   * took, which is the watch's and not the page's. Only what moved is asked whether it is turned,
   * and what holds it once, as it first moves, as asking every element each frame would itself
   * drop frames.
   */
  function read() {
    if (!watching) return
    const began = performance.now()
    const at = clocks.length
    clocks.push(Number(document.timeline.currentTime))
    const passed = looping()
    const rects = new Map<Element, DOMRect>()
    const known = new Map<Element, boolean>()
    for (const element of document.body.querySelectorAll('*')) {
      let boxes = tracked.get(element)
      if (!boxes) {
        boxes = Array<Box | null>(at).fill(null)
        tracked.set(element, boxes)
      }
      const rect = rectOf(element, rects)
      const drawn =
        !passed.has(element) &&
        (rect.width > 0 || rect.height > 0) &&
        element.checkVisibility({ opacityProperty: true, visibilityProperty: true })
      let box: Box | null = drawn ? placed(element, rect, rects) : null
      const last = boxes.at(-1)
      if (box && last && box.some((value, axis) => value !== last[axis])) {
        let holders = held.get(element)
        if (!holders) {
          holders = holdersOf(element)
          held.set(element, holders)
        }
        if (!turning.has(element) && turned(element, known)) turning.add(element)
        if (cutOff(rect, holders, rects)) box = null
      }
      boxes.push(box)
    }
    for (const boxes of tracked.values()) if (boxes.length === at) boxes.push(null)
    spent.push(performance.now() - began)
  }

  /** Reads each frame once it is drawn: the frame's own callbacks run, then a task after it. */
  function each() {
    if (!watching) return
    requestAnimationFrame(each)
    setTimeout(read, 0)
  }

  window.motion = {
    async rest() {
      await document.fonts.ready
      let changed = true
      const changes = new MutationObserver(() => {
        changed = true
      })
      changes.observe(document, { subtree: true, childList: true, attributes: true, characterData: true })
      const until = performance.now() + MOST_WAIT
      try {
        while (performance.now() < until) {
          changed = false
          await frame()
          await frame()
          if (!changed && !moving()) return
        }
      } finally {
        changes.disconnect()
      }
    },

    mark() {
      marked = document.documentElement.outerHTML
    },

    same() {
      return document.documentElement.outerHTML === marked
    },

    controls(kinds, most) {
      const found: Control[] = []
      for (const selector of kinds) {
        const all = [...document.querySelectorAll(selector)]
        const usable = all.filter((control) => {
          const { width, height } = control.getBoundingClientRect()
          return (
            width > 0 &&
            height > 0 &&
            control.checkVisibility({ visibilityProperty: true }) &&
            !control.closest('[aria-hidden="true"], [inert]') &&
            !control.matches(UNPRESSABLE)
          )
        })
        for (const control of usable.slice(0, most))
          found.push({ selector, index: all.indexOf(control), name: name(control) })
      }
      return found
    },

    watch() {
      clocks = []
      spent = []
      tracked = new Map()
      demos = new Map()
      turning = new Set()
      held = new Map()
      watching = true
      each()
    },

    done() {
      watching = false
      const moved: Moved[] = []
      for (const [element, boxes] of tracked) {
        const first = boxes.find((box) => box !== null)
        if (!first || !held.has(element) || turning.has(element) || !paints(element)) continue
        const moves = boxes.some((box) => box?.some((value, axis) => Math.abs(value - first[axis]!) > MOVED))
        if (moves) moved.push({ element: name(element), boxes })
      }
      return { clocks, spent, moved }
    },
  }
}

/**
 * How long each motion is watched after what starts it, in ms: longer than any motion it judges
 * lasts. The colour lens, which turns in for longer, is drawn turned, and passed over.
 */
const WATCH = 700

/**
 * The window pages are pressed in, wide enough that a demo is as wide with the workbench's sidebar
 * folded as open: the workbench's folds with a demo's own, and a demo is the window it is shown in,
 * which does not change its width as its sidebar folds.
 */
const DESKTOP: Viewport = { width: 1600, height: 900 }

/**
 * The widths the sidebar is folded and opened at: one where every style but wren draws it beside
 * the page (from 768px), one just past wren's 992px, and two desktops'.
 */
const FOLD_WIDTHS = [820, 997, 1280, 1440]

/** A demo of a page, its title over it, whose controls are pressed; not the workbench's own round it. */
const DEMO = 'main section:has(> h2)'

/** How many controls of each kind a page is pressed by. */
const MOST_EACH = 4

/** What changes state when pressed: what discloses, a tab, a radio, a switch, a checkbox, a summary, what toggles. */
const STATEFUL = [
  '[aria-expanded]',
  '[role=tab]',
  '[role=radio], input[type=radio]',
  '[role=switch]',
  '[role=checkbox], input[type=checkbox]',
  'summary',
  '[aria-pressed]',
]

/** A button with no state of its own, which opens or shows something on these pages alone. */
const PLAIN = 'button:not([aria-expanded], [aria-pressed], [role])'
const SHOWING = new Set([
  'dialog',
  'drawer',
  'sheet',
  'command',
  'toast',
  'confirm-button',
  'split-page',
  'card',
  'pane-list',
  'copy',
  'toolbar',
  'empty',
])

/** A fault one of the elements a watch saw moving was found in. */
interface Found<Kind extends Fault['how']> {
  in: Moved
  fault: Extract<Fault, { how: Kind }>
}

/**
 * A line telling of `what` and the elements found at fault one way, `one` and `many` saying how
 * of one and of several, naming the worst by `size` and telling how it moved; none where none was.
 */
function told<Kind extends Fault['how']>(
  what: string,
  found: readonly Found<Kind>[],
  [one, many]: [string, string],
  size: (fault: Found<Kind>['fault']) => number,
  how: (fault: Found<Kind>['fault']) => string,
) {
  if (found.length === 0) return []
  const worst = found.reduce((a, b) => (size(b.fault) > size(a.fault) ? b : a))
  const count = new Set(found.map((each) => each.in)).size
  const who = count === 1 ? `${worst.in.element} ${one}` : `${count} elements ${many}, the most ${worst.in.element}`
  return [`${what}, ${who}: ${how(worst.fault)}`]
}

/** What a watch of `what` saw wrong, a line to each kind: what went back on itself, what leapt, and the stalls. */
function judged(what: string, { clocks, spent, moved }: Watched) {
  const found = moved.flatMap((each) => faultsOf(clocks, each.boxes).map((fault) => ({ in: each, fault })))
  const backs = found.filter((each): each is Found<'back'> => each.fault.how === 'back')
  const leaps = found.filter((each): each is Found<'leap'> => each.fault.how === 'leap')
  const stalls = stallsOf(clocks, spent)
  const longest = stalls.reduce<Stall | null>((a, b) => (a && a.lasting >= b.lasting ? a : b), null)
  return [
    ...told(
      what,
      backs,
      ['goes back on itself', 'go back on themselves'],
      (fault) => fault.over,
      (fault) => `its ${fault.axis} ${fault.through.join(' → ')}px, ${fault.over}px further than it moves`,
    ),
    ...told(
      what,
      leaps,
      ['leaps', 'leap'],
      (fault) => fault.by,
      (fault) =>
        `its ${fault.axis} ${fault.by}px in a frame of ${fault.in}ms, ${fault.times} times as fast as the next`,
    ),
    ...(longest
      ? [
          `${what}, no frame is drawn for ${longest.lasting}ms, ${longest.after}ms in${stalls.length > 1 ? `, the longest of ${stalls.length}` : ''}`,
        ]
      : []),
  ]
}

/** Watches the page while `start` starts a motion, for as long as a motion lasts, and tells what it saw wrong. */
async function watched(page: Page, what: string, start: () => Promise<void>) {
  await page.evaluate(() => window.motion.rest())
  await page.evaluate(() => window.motion.watch())
  await start()
  await page.waitForTimeout(WATCH)
  return judged(what, await page.evaluate(() => window.motion.done()))
}

/** Presses where the pointer stands. */
async function press(page: Page) {
  await page.mouse.down()
  await page.mouse.up()
}

/**
 * Points at a control, waiting for what pointing at it starts to settle, so its watch begins with
 * the press. A style may show a control only while the pointer is in the sidebar that holds it (a
 * button that folds it), so the pointer goes there first.
 */
async function pointAt(page: Page, control: Locator) {
  await control.scrollIntoViewIfNeeded()
  const sidebar = control.locator('xpath=ancestor::*[self::nav or self::aside][1]')
  if ((await sidebar.count()) > 0) await sidebar.hover({ position: { x: 4, y: 4 }, force: true })
  await control.hover()
  await page.evaluate(() => window.motion.rest())
}

/** Moves the pointer off every control, to the window's bottom right corner. */
async function pointAway(page: Page) {
  const { width, height } = page.viewportSize() ?? DESKTOP
  await page.mouse.move(width - 1, height - 1)
}

/** A page of the workbench loaded afresh, at rest. */
async function load(page: Page, url: string) {
  await page.goto('about:blank')
  await page.goto(url)
  await page.locator('main h1').first().waitFor()
  await page.evaluate(() => window.motion.rest())
}

/** Presses each control of a page that changes what it shows, putting the page back after each, and tells what moved wrong. */
async function pressAll(page: Page, url: string, id: string) {
  await load(page, url)
  const kinds = (SHOWING.has(id) ? [...STATEFUL, PLAIN] : STATEFUL).map((kind) => `${DEMO} :is(${kind})`)
  const controls = await page.evaluate(([kinds, most]) => window.motion.controls(kinds, most), [
    kinds,
    MOST_EACH,
  ] as const)
  const problems: string[] = []
  for (const control of controls) {
    try {
      await page.evaluate(() => window.motion.mark())
      await pointAt(page, page.locator(control.selector).nth(control.index))
      problems.push(...(await watched(page, `pressing ${control.name}`, () => press(page))))
      await page.keyboard.press('Escape')
      await pointAway(page)
      await page.evaluate(() => window.motion.rest())
      if (!(await page.evaluate(() => window.motion.same()))) await load(page, url)
    } catch (error) {
      problems.push(`${control.name} could not be pressed, ${(error as Error).message.split('\n')[0]}`)
      await load(page, url)
    }
  }
  return { problems, presses: controls.length }
}

/** The frame's button that folds its sidebar, or, `folded`, opens it; not a sidebar a page shows. */
const foldButton = (page: Page, folded: boolean) =>
  page.locator(
    `button[aria-expanded="${!folded}"][aria-label="${folded ? ENGLISH.expandSidebar : ENGLISH.collapseSidebar}"]:not(main *)`,
  )

/** Folds the frame's sidebar and opens it again at each width, and tells what moved wrong. */
async function foldAll(page: Page, url: string) {
  const problems: { width: number; problem: string }[] = []
  for (const width of FOLD_WIDTHS) {
    await page.setViewportSize({ width, height: DESKTOP.height })
    await load(page, url)
    for (const [folded, what] of [
      [false, 'folding the sidebar'],
      [true, 'opening the sidebar'],
    ] as const) {
      const button = foldButton(page, folded)
      // A window too narrow for the style to draw the sidebar beside the page draws no button to fold it.
      if (!folded && !(await button.isVisible())) break
      try {
        await pointAt(page, button)
        for (const problem of await watched(page, what, () => press(page))) problems.push({ width, problem })
        await pointAway(page)
      } catch (error) {
        problems.push({ width, problem: `${what} could not be done, ${(error as Error).message.split('\n')[0]}` })
        break
      }
    }
  }
  await page.setViewportSize(DESKTOP)
  return problems
}

/** Presses every page a style lists, and folds its sidebar, in a window of its own. */
async function measure(browser: Browser, origin: string, style: string, only: readonly string[]) {
  const context = await browser.newContext({ viewport: DESKTOP })
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  )
  await context.addInitScript(installWatch)
  const page = await context.newPage()
  const findings: Finding[] = []
  const report = (width: number, at: string, problem: string) =>
    findings.push({ where: `${style} at ${width}px`, scheme: 'light', page: at, problem })
  page.on('pageerror', (error: Error) => report(DESKTOP.width, page.url(), `the page threw ${error.message}`))
  const pages = (await pagesOf(style)).filter((id) => only.length === 0 || only.includes(id))
  let presses = 0
  try {
    for (const id of pages) {
      const at = `#/${id}`
      try {
        const pressed = await pressAll(page, `${origin}/${style}.html${at}`, id)
        presses += pressed.presses
        for (const problem of pressed.problems) report(DESKTOP.width, at, problem)
      } catch (error) {
        report(DESKTOP.width, at, `could not be walked, ${(error as Error).message.split('\n')[0]}`)
      }
    }
    const [first] = pages
    if (first) {
      try {
        for (const { width, problem } of await foldAll(page, `${origin}/${style}.html#/${first}`))
          report(width, `#/${first}`, problem)
      } catch (error) {
        report(
          DESKTOP.width,
          `#/${first}`,
          `its sidebar could not be folded, ${(error as Error).message.split('\n')[0]}`,
        )
      }
    }
  } finally {
    await context.close()
  }
  return { findings, pages: pages.length, presses }
}

/** Chrome itself, drawing with the GPU, as a person's browser does. */
async function launch() {
  try {
    return await chromium.launch({
      headless: true,
      channel: 'chrome',
      args: ['--enable-gpu', '--use-angle=metal', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'],
    })
  } catch (error) {
    throw new Error(
      `The motion check runs in Chrome itself, which could not be started: install Google Chrome. ${(error as Error).message.split('\n')[0]}`,
    )
  }
}

const options = parseArgs({ options: { at: { type: 'string' } }, allowPositionals: true })

const started = performance.now()
const built = options.values.at ? undefined : await mkdtemp(join(tmpdir(), 'magpie-motion-'))
let server: PreviewServer | undefined
let browser: Browser | undefined
try {
  if (built) {
    await build({ configFile: CONFIG, logLevel: 'error', build: { outDir: built, emptyOutDir: true } })
    server = await preview({ configFile: CONFIG, logLevel: 'error', build: { outDir: built } })
  }
  const origin = new URL(options.values.at ?? server?.resolvedUrls?.local[0] ?? '').origin
  browser = await launch()
  const runs = await Promise.all(
    Object.keys(STYLES).map((style) => measure(browser!, origin, style, options.positionals)),
  )
  const report = collate(runs.flatMap((run) => run.findings))
  const pages = runs.reduce((sum, run) => sum + run.pages, 0)
  const presses = runs.reduce((sum, run) => sum + run.presses, 0)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(
    `${pages} pages pressed ${presses} times, the sidebar folded and opened at each of ${FOLD_WIDTHS.length} widths where a style draws it beside the page, in ${seconds}s`,
  )
  if (report.length > 0) {
    console.error(report.join('\n'))
    process.exitCode = 1
  }
} finally {
  await browser?.close()
  await server?.close()
  if (built) await rm(built, { recursive: true, force: true })
}
