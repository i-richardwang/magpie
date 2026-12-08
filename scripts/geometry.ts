// Holds the workbench to its geometry in a real browser, Chromium through Playwright. Every page
// of every style, at a desktop's width and a phone's, light and dark, with reduced motion. As a
// page rests, no words may leave their box, no box stand out of what lays it out, no two
// neighbours be drawn over each other, and no row that scrolls be squashed instead (probe.ts);
// nor may pointing at a choice make it look chosen (looks.ts). On a phone's width a frame's
// sidebar is the menu its bar opens, which is opened and held to the same. In light, besides, the keyboard
// walks the page, and no mark of focus may be cut off by what holds it, nor the page be wider
// than its window (probe.ts), nor a component's own size be set where its caller's class could
// not beat it (yields.ts); then what a change of state must leave in place is measured
// (invariants.ts). What is laid out is the same in either scheme, so dark is not walked, and
// what it finds that light found too is told once.
//
// The workbench is built into a temporary folder and served from there, or, given `--at` and
// an address, taken from a server already running. Pages named after the options are the only
// ones measured: `bun scripts/geometry.ts --at http://localhost:5391 tabs segmented`.

import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import type { Browser, Page } from 'playwright'
import { chromium } from 'playwright'
import type { PreviewServer } from 'vite'
import { build, preview } from 'vite'

import { ENGLISH } from '../registry/ui/contract/labels'
import { STYLES } from '../styles'
import { INVARIANTS } from './invariants'
import { pointAtChoices } from './looks'
import type { Finding, Scheme } from './report'
import { collate, misplaced, sides } from './report'
import type { Viewport } from './workbench'
import { CONFIG, load, openPage, pagesOf, SCHEMES, settled, show, WINDOWS } from './workbench'
import { unyielding } from './yields'

/** Tab stops past which a page is taken to hold the keyboard in a loop it never leaves. */
const MOST_STOPS = 1000

/** Walks a page: whatever holds it wider than its window, then, by the keyboard, every mark of focus cut off. */
async function walk(page: Page) {
  const problems: string[] = []
  for (const overflow of await page.evaluate(() => window.geometry.overflow()))
    problems.push(`${overflow.box} holds ${overflow.by}px more than its width, from ${overflow.from.join('; ')}`)
  await page.evaluate(() => window.geometry.rest())
  let stops = 0
  for (; stops < MOST_STOPS; stops++) {
    await page.keyboard.press('Tab')
    const stop = await page.evaluate(() => window.geometry.stop())
    if (stop.done) break
    if (stop.unmeasured) problems.push(`${stop.control}: ${stop.unmeasured}`)
    for (const cut of stop.cuts) {
      const on = cut.drawnOn === 'it' ? '' : ` (drawn on ${cut.drawnOn})`
      problems.push(`${stop.control}: its mark of focus${on} is cut off by ${cut.by}, standing ${sides(cut.past)}`)
    }
  }
  if (stops === MOST_STOPS) problems.push(`Tab went round ${MOST_STOPS} stops and never left the page`)
  return { problems, stops }
}

/**
 * Opens each frame's menu on the page, a sidebar as a phone's width draws it, and measures what
 * it opens as the page is measured: what is laid out wrong, but what the page showed already
 * (`shown`), and pointing at its places. The workbench's own frame stands round every page alike,
 * so its menu is opened on the first page alone (`first`); a frame a page shows, on that page.
 */
async function inMenus(page: Page, tried: Set<string>, shown: ReadonlySet<string>, first: boolean) {
  const problems: string[] = []
  for (const opener of await page.locator(`button[aria-label="${ENGLISH.menu}"]:visible`).all()) {
    const frames = await opener.evaluate((element) => element.closest('main') === null)
    if (frames && !first) continue
    const which = frames ? "the workbench's menu" : "its frame's menu"
    await opener.click()
    await settled(page)
    try {
      for (const problem of misplaced(await page.evaluate(() => window.geometry.layout())))
        if (!shown.has(problem)) problems.push(`with ${which} open, ${problem}`)
      for (const problem of await pointAtChoices(page, tried)) problems.push(`in ${which}, ${problem}`)
    } finally {
      await page.keyboard.press('Escape')
      await settled(page)
    }
  }
  return problems
}

/** Measures every page a style lists, and in light every invariant, in one window and one scheme. */
async function measure(
  browser: Browser,
  origin: string,
  style: string,
  viewport: Viewport,
  scheme: Scheme,
  only: readonly string[],
) {
  const page = await openPage(browser, origin, { viewport, scheme, time: Date.now() })
  const where = `${style} at ${viewport.width}px`
  const findings: Finding[] = []
  const report = (at: string, problem: string) => findings.push({ where, scheme, page: at, problem })
  page.on('pageerror', (error: Error) => report(page.url(), `the page threw ${error.message}`))
  const pages = (await pagesOf(style)).filter((id) => only.length === 0 || only.includes(id))
  // A group of choices drawn as one already pointed at is not pointed at again: the workbench's
  // own frame draws the same ones round every page.
  const tried = new Set<string>()
  let stops = 0
  try {
    for (const [index, id] of pages.entries()) {
      const at = `#/${id}`
      try {
        await show(page, `${origin}/${style}.html`, id)
        const shown = misplaced(await page.evaluate(() => window.geometry.layout()))
        for (const problem of shown) report(at, problem)
        for (const problem of await pointAtChoices(page, tried)) report(at, problem)
        for (const problem of await inMenus(page, tried, new Set(shown), index === 0)) report(at, problem)
        if (scheme === 'dark') continue
        for (const problem of await unyielding(page)) report(at, problem)
        const walked = await walk(page)
        stops += walked.stops
        for (const problem of walked.problems) report(at, problem)
      } catch (error) {
        report(at, `could not be walked, ${(error as Error).message.split('\n')[0]}`)
      }
    }
    for (const invariant of scheme === 'light' ? INVARIANTS : []) {
      for (const demo of invariant.demos) {
        if (!pages.includes(demo.page) || (demo.styles && !demo.styles.includes(style))) continue
        const at = `#/${demo.page} "${demo.title}"`
        try {
          await load(page, `${origin}/${style}.html#/${demo.page}`)
          const section = page.locator(`xpath=//main//section[h2[normalize-space()="${demo.title}"]]`)
          for (const problem of await invariant.check(section, page)) report(at, `${invariant.name}; ${problem}`)
        } catch (error) {
          report(at, `${invariant.name}; could not be measured, ${(error as Error).message.split('\n')[0]}`)
        }
      }
    }
  } finally {
    await page.context().close()
  }
  return { findings, pages: pages.length, stops }
}

const options = parseArgs({ options: { at: { type: 'string' } }, allowPositionals: true })

const started = performance.now()
const built = options.values.at ? undefined : await mkdtemp(join(tmpdir(), 'magpie-geometry-'))
let server: PreviewServer | undefined
let browser: Browser | undefined
try {
  if (built) {
    await build({ configFile: CONFIG, logLevel: 'error', build: { outDir: built, emptyOutDir: true } })
    server = await preview({ configFile: CONFIG, logLevel: 'error', build: { outDir: built } })
  }
  const origin = new URL(options.values.at ?? server?.resolvedUrls?.local[0] ?? '').origin
  browser = await chromium.launch()
  const runs = await Promise.all(
    Object.keys(STYLES).flatMap((style) =>
      WINDOWS.flatMap((viewport) =>
        SCHEMES.map((scheme) => measure(browser!, origin, style, viewport, scheme, options.positionals)),
      ),
    ),
  )
  const report = collate(runs.flatMap((run) => run.findings))
  const pages = runs.reduce((sum, run) => sum + run.pages, 0)
  const stops = runs.reduce((sum, run) => sum + run.stops, 0)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(
    `${pages} pages measured, ${stops} stops of the keyboard, ${INVARIANTS.length} invariants, in ${seconds}s`,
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
