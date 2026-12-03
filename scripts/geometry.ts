// Holds the workbench to its geometry in a real browser, Chromium through Playwright. Every page
// of every style, at a desktop's width and a phone's, with reduced motion: the keyboard walks
// the page, and no mark of focus may be cut off by what holds it, nor the page be wider than its
// window (probe.ts); then what a change of state must leave in place is measured (invariants.ts).
// The workbench is built into a temporary folder and served from there.

import { mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Browser, Page } from 'playwright'
import { chromium } from 'playwright'
import type { PreviewServer } from 'vite'
import { build, preview } from 'vite'

import { STYLES } from '../styles'
import { INVARIANTS } from './invariants'
import { installProbe } from './probe'

/** The windows every page is measured in: a desktop's and a phone's. */
const WINDOWS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]

const CONFIG = 'workbench/vite.config.ts'

/** Tab stops past which a page is taken to hold the keyboard in a loop it never leaves. */
const MOST_STOPS = 1000

/** The pages a style lists, by address: the contract's, then its own (as workbench/src/app.tsx finds them, hidden files passed over). */
async function pagesOf(style: string) {
  const named = async (folder: string) =>
    (await readdir(folder))
      .filter((file) => file.endsWith('.tsx') && !file.startsWith('.'))
      .map((file) => file.slice(0, -'.tsx'.length))
  return [...(await named('workbench/src/demos')), ...(await named(`workbench/src/own/${style}`))]
}

/**
 * Long enough, in the page's own time, for every demo's own wait to have run its course: a
 * load, a save, a search answered. The page's clock stands still but for this, so what a page
 * shows does not hang on how fast it is walked.
 */
const SETTLED_AFTER = 10_000

/**
 * Lets a page just shown settle: what it does on its own first, so every wait it starts has
 * started, then its demos' waits over, its fonts in, nothing moving, and nothing changing.
 */
async function settled(page: Page) {
  await page.evaluate(() => window.geometry.quiet())
  await page.clock.runFor(SETTLED_AFTER)
  await page.evaluate(() => window.geometry.settle())
  await page.evaluate(() => window.geometry.quiet())
}

/** A page of the workbench freshly loaded, as an invariant changes it from how it first shows. */
async function load(page: Page, url: string) {
  await page.goto('about:blank')
  await page.goto(url)
  await page.locator('main h1').first().waitFor()
  await settled(page)
}

/**
 * A page of the workbench to walk, reached as its sidebar reaches it, by the address's hash in the
 * style's document already open, so the app is not loaded again for each page; the first loads it.
 * The page is shown once its title, which no other page has, stands in place of the last one's.
 */
async function show(page: Page, address: string, id: string) {
  if (!page.url().startsWith(`${address}#`)) return load(page, `${address}#/${id}`)
  const title = page.locator('main h1').first()
  const last = (await title.textContent()) ?? ''
  await page.evaluate((hash) => {
    location.hash = hash
  }, `#/${id}`)
  await title.filter({ hasNotText: exactly(last) }).waitFor()
  await settled(page)
}

/** Matches `text` and nothing more. */
const exactly = (text: string) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)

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
      const past = Object.entries(cut.past)
        .map(([side, by]) => `${by}px past its ${side}`)
        .join(', ')
      const on = cut.drawnOn === 'it' ? '' : ` (drawn on ${cut.drawnOn})`
      problems.push(`${stop.control}: its mark of focus${on} is cut off by ${cut.by}, standing ${past}`)
    }
  }
  if (stops === MOST_STOPS) problems.push(`Tab went round ${MOST_STOPS} stops and never left the page`)
  return { problems, stops }
}

/** Measures every page a style lists, and every invariant, in one window. */
async function measure(browser: Browser, origin: string, style: string, viewport: (typeof WINDOWS)[number]) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce' })
  // Nothing comes from past the workbench, so every page is drawn the same, off the network.
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  )
  await context.addInitScript(installProbe)
  const page = await context.newPage()
  await page.clock.install()
  await page.clock.pauseAt(Date.now() + 1000)
  const where = `${style} at ${viewport.width}px`
  const report: string[] = []
  const fault = (error: Error) => report.push(`${where}, ${page.url()}: the page threw ${error.message}`)
  page.on('pageerror', fault)
  const pages = await pagesOf(style)
  let stops = 0
  try {
    for (const id of pages) {
      const at = `${where}, #/${id}`
      try {
        await show(page, `${origin}/${style}.html`, id)
        const walked = await walk(page)
        stops += walked.stops
        report.push(...walked.problems.map((problem) => `${at}: ${problem}`))
      } catch (error) {
        report.push(`${at}: could not be walked, ${(error as Error).message.split('\n')[0]}`)
      }
    }
    for (const invariant of INVARIANTS) {
      for (const demo of invariant.demos) {
        if (!pages.includes(demo.page) || (demo.styles && !demo.styles.includes(style))) continue
        const at = `${where}, #/${demo.page} "${demo.title}": ${invariant.name}`
        try {
          await load(page, `${origin}/${style}.html#/${demo.page}`)
          const section = page.locator(`xpath=//main//section[h2[normalize-space()="${demo.title}"]]`)
          report.push(...(await invariant.check(section, page)).map((problem) => `${at}; ${problem}`))
        } catch (error) {
          report.push(`${at}; could not be measured, ${(error as Error).message.split('\n')[0]}`)
        }
      }
    }
  } finally {
    await context.close()
  }
  return { report, pages: pages.length, stops }
}

const started = performance.now()
const built = await mkdtemp(join(tmpdir(), 'magpie-geometry-'))
let server: PreviewServer | undefined
let browser: Browser | undefined
try {
  await build({ configFile: CONFIG, logLevel: 'error', build: { outDir: built, emptyOutDir: true } })
  server = await preview({ configFile: CONFIG, logLevel: 'error', build: { outDir: built } })
  const origin = new URL(server.resolvedUrls?.local[0] ?? '').origin
  browser = await chromium.launch()
  const runs = await Promise.all(
    Object.keys(STYLES).flatMap((style) => WINDOWS.map((viewport) => measure(browser!, origin, style, viewport))),
  )
  const report = runs.flatMap((run) => run.report)
  const pages = runs.reduce((sum, run) => sum + run.pages, 0)
  const stops = runs.reduce((sum, run) => sum + run.stops, 0)
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(`${pages} pages walked, ${stops} stops of the keyboard, ${INVARIANTS.length} invariants, in ${seconds}s`)
  if (report.length > 0) {
    console.error(report.join('\n'))
    process.exitCode = 1
  }
} finally {
  await browser?.close()
  await server?.close()
  await rm(built, { recursive: true, force: true })
}
