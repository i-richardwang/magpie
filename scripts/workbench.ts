// The workbench as the browser checks see it (geometry.ts, compare.ts): its styles and pages, a
// window on it drawn the same each time, and a page of it shown and settled.

import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import type { Browser, Page } from 'playwright'

import { installProbe } from './probe'
import type { Scheme } from './report'

/** The size of a window, in CSS pixels. */
export interface Viewport {
  width: number
  height: number
}

/** The windows every page is looked at in: a desktop's and a phone's. */
export const WINDOWS: readonly Viewport[] = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]

/** The colour schemes every page is drawn in, as the system asks for them. */
export const SCHEMES: readonly Scheme[] = ['light', 'dark']

export const CONFIG = 'workbench/vite.config.ts'

/** The `.tsx` files of a folder, hidden ones passed over, by name, in order; none where there is no such folder. */
async function named(folder: string) {
  const files = await readdir(folder).catch((error: NodeJS.ErrnoException) => {
    if (error.code === 'ENOENT') return []
    throw error
  })
  return files
    .filter((file) => file.endsWith('.tsx') && !file.startsWith('.'))
    .map((file) => file.slice(0, -'.tsx'.length))
    .sort()
}

/** The styles of the repository at `root`: a module of each in `styles/`, beside the index that lists them. */
export async function stylesOf(root: string) {
  const files = await readdir(join(root, 'styles'))
  return files
    .filter((file) => file.endsWith('.ts') && file !== 'index.ts')
    .map((file) => file.slice(0, -'.ts'.length))
    .sort()
}

/** The pages a style lists, by address: the contract's, then its own (as workbench/src/app.tsx finds them). */
export async function pagesOf(style: string, root = '.') {
  return [
    ...(await named(join(root, 'workbench/src/demos'))),
    ...(await named(join(root, `workbench/src/own/${style}`))),
  ]
}

/**
 * A window on the workbench at `origin`, with reduced motion, in a scheme, the probe in every
 * page it loads (probe.ts), and its clock standing still at `time` but as it is run on, so
 * every page is drawn the same each time it is shown. Nothing comes from past the workbench.
 * Closing the page's context closes it.
 */
export async function openPage(
  browser: Browser,
  origin: string,
  { viewport, scheme, time }: { viewport: Viewport; scheme: Scheme; time: number },
) {
  const context = await browser.newContext({ viewport, reducedMotion: 'reduce', colorScheme: scheme })
  await context.route(
    (url) => url.origin !== origin,
    (route) => route.abort(),
  )
  await context.addInitScript(installProbe)
  const page = await context.newPage()
  await page.clock.install({ time })
  await page.clock.pauseAt(time + 1000)
  return page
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
export async function settled(page: Page) {
  await page.evaluate(() => window.geometry.quiet())
  await page.clock.runFor(SETTLED_AFTER)
  await page.evaluate(() => window.geometry.settle())
  await page.evaluate(() => window.geometry.quiet())
}

/** A page of the workbench freshly loaded, as an invariant changes it from how it first shows. */
export async function load(page: Page, url: string) {
  await page.goto('about:blank')
  await page.goto(url)
  await page.locator('main h1').first().waitFor()
  await settled(page)
}

/** Matches `text` and nothing more. */
const exactly = (text: string) => new RegExp(`^${text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`)

/**
 * A page of the workbench to walk, reached as its sidebar reaches it, by the address's hash in the
 * style's document already open, so the app is not loaded again for each page; the first loads it.
 * The page is shown once its title, which no other page has, stands in place of the last one's.
 */
export async function show(page: Page, address: string, id: string) {
  if (!page.url().startsWith(`${address}#`)) return load(page, `${address}#/${id}`)
  const title = page.locator('main h1').first()
  const last = (await title.textContent()) ?? ''
  await page.evaluate((hash) => {
    location.hash = hash
  }, `#/${id}`)
  await title.filter({ hasNotText: exactly(last) }).waitFor()
  await settled(page)
}
