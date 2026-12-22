// Shows what a change does to how the workbench is drawn, for a reader to look over before it
// is merged. The workbench of two versions of the repository is built and served, each page of
// each style is shot whole on both, at a desktop's width and a phone's, light and dark, with
// reduced motion and the clock at one instant, and a report is written of every page whose
// shots differ, each shot as it was, as it is and what changed, the page changed most first.
//
//   bun scripts/compare.ts                   main against the working tree
//   bun scripts/compare.ts v0.5.0            a ref against the working tree
//   bun scripts/compare.ts main my-branch    two refs
//
// `--page tabs --page segmented` shoots those pages only; `--out <folder>` writes the report
// there rather than to a new temporary folder. A ref is built from its files as git holds them,
// with the packages installed here, so one that needs others fails to build.

import { mkdir, mkdtemp, rm, symlink, unlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { $ } from 'bun'
import type { Browser, Page } from 'playwright'
import { chromium } from 'playwright'

import type { Changes } from './changes'
import { changesBetween } from './changes'
import { decodePng, encodePng } from './png'
import type { Scheme } from './report'
import type { Viewport } from './workbench'
import { CONFIG, openPage, pagesOf, SCHEMES, show, stylesOf, WINDOWS } from './workbench'

/** The instant every page's clock stands at, on both sides, so whatever tells the time is drawn the same. */
const AT = Date.UTC(2026, 5, 1, 9)

/** The tallest a window is grown to shoot a page whole: Chromium shoots nothing taller. */
const TALLEST = 16_000

/** What Chromium may keep of what it draws, in MB: past its own least, it leaves parts of a tall page undrawn in a shot. */
const ROOM_TO_DRAW = '--force-gpu-mem-available-mb=4096'

/**
 * The most pixels a shot may change by and be taken as drawn the same: now and then Chromium
 * draws the odd pixel at the edge of a glyph or a layer visibly otherwise from one run to the
 * next, one at a time, while what is changed is drawn over many.
 */
const STRAY = 4

/** A version of the repository, built and served. */
interface Side {
  /** The ref, and its commit, or the working tree. */
  name: string
  root: string
  origin: string
  styles: string[]
}

/** A page of a style shot in one window and scheme. */
interface Shot {
  style: string
  page: string
  viewport: Viewport
  scheme: Scheme
}

/** A shot that differs, or is on one side only, and where its pictures were written. */
interface Changed extends Shot {
  /** What changed, but its picture, which is written and let go; `null` for a shot on one side only. */
  changes: (Omit<Changes, 'picture'> & { height: number }) | null
  /** Which sides it is on; a shot on one side only is all changed. */
  on: 'both' | 'before' | 'after'
  files: { before?: string; after?: string; changes?: string }
}

const options = parseArgs({
  options: { out: { type: 'string' }, page: { type: 'string', multiple: true } },
  allowPositionals: true,
})
if (options.positionals.length > 2) {
  console.error('Name at most two refs: what was, and what is.')
  process.exit(1)
}
const [beforeRef = 'main', afterRef] = options.positionals
const only: readonly string[] = options.values.page ?? []

/** Undone when the comparison ends, or is stopped: the servers, the browser, the temporary folders. */
const undo: (() => Promise<unknown> | unknown)[] = []
async function cleanUp() {
  for (const step of undo.splice(0).reverse()) await step()
}
process.once('SIGINT', () => {
  cleanUp().finally(() => process.exit(130))
})

/** What a command writes, run to its end; if it fails, a failure of `what`, with what it said. */
async function outputOf(what: string, command: ReturnType<typeof $>) {
  const done = await command.quiet().nothrow()
  if (done.exitCode !== 0) throw new Error(`${what} failed:\n${done.stderr.toString().trim()}`)
  return done.stdout.toString().trim()
}

/** The files of `ref` as git holds them, in a folder of `work`, with the packages installed here. */
async function checkOut(ref: string, work: string) {
  const commit = await outputOf(`Finding ${ref}`, $`git rev-parse --short --verify ${`${ref}^{commit}`}`)
  const root = await mkdtemp(join(work, 'source-'))
  await outputOf(`Taking the files of ${ref}`, $`git archive ${commit} | tar -x -C ${root}`)
  const modules = join(root, 'node_modules')
  await symlink(resolve('node_modules'), modules, 'dir')
  undo.push(() => unlink(modules))
  return { name: `${ref} (${commit})`, root }
}

/**
 * The workbench at `root` built into a folder of `work` and served from it, as the dev server
 * serves it: an address it has no file for is answered with index.html, which draws the style
 * the address names.
 */
async function serve(root: string, work: string) {
  const built = await mkdtemp(join(work, 'built-'))
  const vite = join(root, 'node_modules/vite/bin/vite.js')
  await outputOf(
    `Building the workbench in ${root}`,
    $`${process.execPath} ${vite} build --config ${CONFIG} --outDir ${built} --emptyOutDir --logLevel error`.cwd(root),
  )
  const server = Bun.serve({
    hostname: '127.0.0.1',
    port: 0,
    async fetch(request) {
      const path = decodeURIComponent(new URL(request.url).pathname)
      const file = Bun.file(join(built, path))
      if (path !== '/' && (await file.exists())) return new Response(file)
      if (path === '/' || path.endsWith('.html')) return new Response(Bun.file(join(built, 'index.html')))
      return new Response(null, { status: 404 })
    },
  })
  undo.push(() => server.stop(true))
  return { origin: server.url.origin, styles: await stylesOf(root) }
}

/**
 * A page shot whole: shown in its window, then the window grown until what scrolls the page
 * (the box in the page's main part that holds the most, shown or scrolled past, of those that
 * scroll up and down; the document itself, which a full shot takes whole, where none does)
 * holds all of it, so the shot is of the page and not of the window. A long table on the page
 * scrolls too, and shows more at once than the page does. Growing the window is given up on as
 * soon as it brings no more of the page in.
 */
async function shoot(page: Page, side: Side, shot: Shot) {
  await page.setViewportSize(shot.viewport)
  await show(page, `${side.origin}/${shot.style}.html`, shot.page)
  let height = shot.viewport.height
  let hidden = Infinity
  for (;;) {
    const more = await page.evaluate(() => {
      const scrollers = [...document.querySelectorAll('main, main *')].filter((element) =>
        ['auto', 'scroll'].includes(getComputedStyle(element).overflowY),
      )
      const holds = (element: Element) => element.clientWidth * element.scrollHeight
      const scroller = scrollers.reduce<Element | null>(
        (most, each) => (!most || holds(each) > holds(most) ? each : most),
        null,
      )
      return scroller ? scroller.scrollHeight - scroller.clientHeight : 0
    })
    if (more <= 0 || more >= hidden || height >= TALLEST) break
    hidden = more
    height = Math.min(TALLEST, height + more)
    await page.setViewportSize({ width: shot.viewport.width, height })
    await page.evaluate(() => window.geometry.settle())
    await page.evaluate(() => window.geometry.quiet())
  }
  // Shot as it shows, but for what turns for ever: Playwright's own stilling would also undo what a scroll drives.
  await page.evaluate(() => window.geometry.still())
  return page.screenshot({ fullPage: true, animations: 'allow', caret: 'hide' })
}

/** Shoots every page of a style in one window and scheme on both sides, and keeps the shots that differ. */
async function compareIn(
  browser: Browser,
  sides: readonly [Side, Side],
  out: string,
  shot: Omit<Shot, 'page'>,
): Promise<{ shots: number; changed: Changed[]; failed: string[] }> {
  const pages = await Promise.all(
    sides.map((side) =>
      side.styles.includes(shot.style) ? openPage(browser, side.origin, { ...shot, time: AT }) : null,
    ),
  )
  const listed: string[][] = await Promise.all(
    sides.map(async (side) => (side.styles.includes(shot.style) ? pagesOf(shot.style, side.root) : [])),
  )
  const every = [...new Set(listed.flat())].sort().filter((page) => only.length === 0 || only.includes(page))
  const changed: Changed[] = []
  const failed: string[] = []
  let shots = 0
  try {
    for (const id of every) {
      const each = { ...shot, page: id }
      const name = `${shot.style}-${id}-${shot.viewport.width}-${shot.scheme}`
      const write = async (kind: string, png: Uint8Array) => {
        const file = `shots/${name}-${kind}.png`
        await writeFile(join(out, file), png)
        return file
      }
      try {
        const [was, is] = await Promise.all(
          sides.map((side, at) =>
            listed[at]!.includes(id) && pages[at] ? shoot(pages[at], side, each) : Promise.resolve(null),
          ),
        )
        shots++
        if (was && is) {
          if (was.equals(is)) continue
          const { picture, ...changes } = changesBetween(decodePng(was), decodePng(is))
          if (changes.changed <= STRAY) continue
          const files = {
            before: await write('before', was),
            after: await write('after', is),
            changes: await write('changes', encodePng(picture)),
          }
          changed.push({ ...each, changes: { ...changes, height: picture.height }, on: 'both', files })
        } else if (was)
          changed.push({ ...each, changes: null, on: 'before', files: { before: await write('before', was) } })
        else if (is) changed.push({ ...each, changes: null, on: 'after', files: { after: await write('after', is) } })
      } catch (error) {
        failed.push(`${name}: ${(error as Error).message.split('\n')[0]}`)
      }
    }
  } finally {
    await Promise.all(pages.map((page) => page?.context().close()))
  }
  return { shots, changed, failed }
}

/** `text` safe to stand in HTML. */
const escaped = (text: string) =>
  text.replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]!)

const percent = (part: number, whole: number) => {
  const value = (100 * part) / whole
  return `${value < 0.1 ? value.toFixed(2) : value.toFixed(1)}%`
}

/** How much of a shot changed: the part of its pixels that did. */
const weightOf = (shot: Changed) => (shot.changes ? shot.changes.changed / shot.changes.of : 1)

/** The widest a shot is for its three pictures to stand side by side, each as wide as it was shot. */
const SIDE_BY_SIDE = 480

const nameOf = (shot: Shot) => `${shot.viewport.width}px, ${shot.scheme}`

/**
 * A shot that changed: as it was, as it is and what changed, each scrolled to where it changed.
 * Shots of a phone's width stand side by side, scrolling together; a desktop's are too wide
 * for that, so one picture is shown at a time, switched between where the reader is.
 */
function changedShot(shot: Changed) {
  const { changes, files } = shot
  if (!changes?.area || !files.before || !files.after || !files.changes) return ''
  const where = `${percent(changes.changed, changes.of)} of it changed, from ${changes.area.top}px down to ${changes.area.bottom}px`
  const heading = `<h3>${nameOf(shot)} <span>${where}</span></h3>`
  const top = changes.area.top / changes.height
  const pictures = [
    { label: 'What changed', file: files.changes },
    { label: 'Before', file: files.before },
    { label: 'After', file: files.after },
  ]
  if (shot.viewport.width <= SIDE_BY_SIDE)
    return `<section class="shot together" data-top="${top}">${heading}<div class="pictures">${pictures
      .map(
        ({ label, file }) =>
          `<figure><figcaption>${label}</figcaption><div class="scroll"><a href="${file}"><img src="${file}" alt="${label}" width="${shot.viewport.width}" loading="lazy"></a></div></figure>`,
      )
      .join('')}</div></section>`
  const switches = pictures
    .map(
      ({ label, file }, at) => `<button type="button" data-file="${file}" aria-pressed="${at === 0}">${label}</button>`,
    )
    .join('')
  return `<section class="shot switched" data-top="${top}">${heading}<div class="switches">${switches}<a class="full" href="${files.changes}">Open at full size</a></div><div class="scroll"><img src="${files.changes}" alt="What changed" loading="lazy"></div></section>`
}

/** A page on one side only: its shots, small, each opening at full size. */
function aloneShots(all: Changed[]) {
  return `<div class="alone">${all
    .map((shot) => {
      const file = shot.files.after ?? shot.files.before
      return `<figure><figcaption>${nameOf(shot)}</figcaption><a href="${file}"><img src="${file}" alt="${nameOf(shot)}" loading="lazy"></a></figure>`
    })
    .join('')}</div>`
}

/** `all` by page, each page's shots in the order given. */
function byPage(all: Changed[]) {
  const pages = new Map<string, Changed[]>()
  for (const shot of all) {
    const key = `${shot.style} #/${shot.page}`
    pages.set(key, [...(pages.get(key) ?? []), shot])
  }
  return [...pages].map(([name, shots]) => ({ name, shots, id: name.replace(/[^a-z0-9]+/gi, '-') }))
}

/**
 * The report: every page with a shot that changed, the page changed most first, then the pages
 * new on one side, and what could not be shot.
 */
function reportOf(sides: readonly [Side, Side], changed: Changed[], shots: number, failed: string[]) {
  const shotsOfPage = WINDOWS.length * SCHEMES.length
  const pages = byPage(changed.filter((shot) => shot.on === 'both'))
    .map((page) => ({ ...page, weight: page.shots.reduce((sum, shot) => sum + weightOf(shot), 0) / shotsOfPage }))
    .sort((a, b) => b.weight - a.weight)
  const added = byPage(changed.filter((shot) => shot.on === 'after'))
  const gone = byPage(changed.filter((shot) => shot.on === 'before'))
  const link = (page: { name: string; id: string }, note: string) =>
    `<li><a href="#${page.id}">${escaped(page.name)}</a> <span>${note}</span></li>`
  const contents = [
    pages.length > 0
      ? `<h2>Changed</h2><ol>${pages
          .map((page) =>
            link(page, `${page.shots.length} of ${shotsOfPage} shots, ${percent(page.weight, 1)} of its pixels`),
          )
          .join('')}</ol>`
      : '',
    added.length > 0 ? `<h2>New</h2><ul>${added.map((page) => link(page, 'not there before')).join('')}</ul>` : '',
    gone.length > 0 ? `<h2>Gone</h2><ul>${gone.map((page) => link(page, 'not there now')).join('')}</ul>` : '',
  ].join('')
  const sections = [
    ...pages.map(
      (page) =>
        `<section class="page" id="${page.id}"><h2>${escaped(page.name)}</h2>${page.shots
          .sort((a, b) => weightOf(b) - weightOf(a))
          .map(changedShot)
          .join('')}</section>`,
    ),
    ...added.map(
      (page) =>
        `<section class="page" id="${page.id}"><h2>${escaped(page.name)} <span>new</span></h2>${aloneShots(page.shots)}</section>`,
    ),
    ...gone.map(
      (page) =>
        `<section class="page" id="${page.id}"><h2>${escaped(page.name)} <span>gone</span></h2>${aloneShots(page.shots)}</section>`,
    ),
  ].join('\n')
  const failures = failed.length
    ? `<h2>Not shot</h2><ul class="failed">${failed.map((each) => `<li>${escaped(each)}</li>`).join('')}</ul>`
    : ''
  const counted = changed.length
    ? `${changed.length} of ${shots} shots changed, on ${pages.length + added.length + gone.length} pages.`
    : `None of ${shots} shots changed.`
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Workbench changes</title>
<style>
:root { color-scheme: light dark; --ink: #1c1c1c; --soft: #6b6b6b; --line: #e2e2e2; --ground: #ffffff; --well: #f4f4f4; --on: #1c1c1c; --on-ink: #ffffff; }
@media (prefers-color-scheme: dark) { :root { --ink: #e8e8e8; --soft: #9a9a9a; --line: #333333; --ground: #161616; --well: #202020; --on: #e8e8e8; --on-ink: #161616; } }
body { margin: 0; padding: 24px 16px 64px; font: 14px/1.5 system-ui, sans-serif; color: var(--ink); background: var(--ground); }
main { max-width: 1480px; margin: 0 auto; }
h1 { font-size: 20px; margin: 0 0 4px; overflow-wrap: anywhere; }
h2 { font-size: 16px; margin: 32px 0 8px; }
.page > h2 { padding-top: 24px; border-top: 1px solid var(--line); overflow-wrap: anywhere; }
h3 { font-size: 14px; margin: 20px 0 8px; }
h2 span, h3 span, li span, .summary { color: var(--soft); font-weight: 400; }
ol, ul { padding-left: 24px; margin: 0; }
a { color: inherit; }
.scroll { max-height: 75vh; overflow: auto; border: 1px solid var(--line); border-radius: 6px; background: var(--well); }
.scroll img { display: block; max-width: 100%; height: auto; }
.pictures { display: grid; grid-template-columns: repeat(3, minmax(0, max-content)); gap: 12px; }
figure { margin: 0; min-width: 0; }
figcaption { color: var(--soft); font-size: 12px; margin-bottom: 4px; }
.switches { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; margin-bottom: 8px; }
.switches button { font: inherit; color: inherit; background: var(--well); border: 1px solid var(--line); border-radius: 6px; padding: 2px 10px; cursor: pointer; }
.switches button[aria-pressed="true"] { background: var(--on); color: var(--on-ink); border-color: var(--on); }
.full { margin-left: auto; color: var(--soft); }
.alone { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 12px; }
.alone img { display: block; width: 100%; max-height: 360px; object-fit: cover; object-position: top; border: 1px solid var(--line); border-radius: 6px; }
@media (max-width: 720px) { .pictures { grid-template-columns: minmax(0, 1fr); } }
</style>
</head>
<body>
<main>
<h1>${escaped(`${sides[0].name} against ${sides[1].name}`)}</h1>
<p class="summary">${counted} Each page is shot whole at ${WINDOWS.map((each) => `${each.width}px`).join(' and ')} wide, light and dark. What changed draws the page faintly and every pixel that changed in magenta.</p>
${failures}
${contents}
${sections}
</main>
<script>
const toChange = (shot) => {
  for (const each of shot.querySelectorAll('.scroll')) each.scrollTop = Math.max(0, Number(shot.dataset.top) * each.scrollHeight - 40)
}
for (const shot of document.querySelectorAll('.together')) {
  const scrollers = [...shot.querySelectorAll('.scroll')]
  for (const image of shot.querySelectorAll('img')) image.addEventListener('load', () => toChange(shot))
  let following = false
  for (const each of scrollers)
    each.addEventListener('scroll', () => {
      if (following) return
      following = true
      for (const other of scrollers) if (other !== each) other.scrollTop = each.scrollTop
      requestAnimationFrame(() => { following = false })
    })
}
for (const shot of document.querySelectorAll('.switched')) {
  const image = shot.querySelector('img')
  const full = shot.querySelector('.full')
  image.addEventListener('load', () => toChange(shot), { once: true })
  for (const button of shot.querySelectorAll('button'))
    button.addEventListener('click', () => {
      for (const each of shot.querySelectorAll('button')) each.setAttribute('aria-pressed', String(each === button))
      image.src = full.href = button.dataset.file
      image.alt = button.textContent
    })
}
</script>
</body>
</html>
`
}

const started = performance.now()
const work = await mkdtemp(join(tmpdir(), 'magpie-compare-'))
undo.push(() => rm(work, { recursive: true, force: true }))
try {
  const sources = await Promise.all([
    checkOut(beforeRef, work),
    afterRef ? checkOut(afterRef, work) : { name: 'the working tree', root: resolve('.') },
  ])
  console.log(`Building ${sources[0].name} and ${sources[1].name}`)
  const sides = (await Promise.all(
    sources.map(async (source) => ({ ...source, ...(await serve(source.root, work)) })),
  )) as [Side, Side]
  const out = options.values.out ? resolve(options.values.out) : await mkdtemp(join(tmpdir(), 'magpie-changes-'))
  await mkdir(join(out, 'shots'), { recursive: true })
  const browser = await chromium.launch({ args: [ROOM_TO_DRAW] })
  undo.push(() => browser.close())
  const styles = [...new Set(sides.flatMap((side) => side.styles))].sort()
  const runs = await Promise.all(
    styles.flatMap((style) =>
      WINDOWS.flatMap((viewport) =>
        SCHEMES.map((scheme) => compareIn(browser, sides, out, { style, viewport, scheme })),
      ),
    ),
  )
  const changed = runs.flatMap((run) => run.changed)
  const shots = runs.reduce((sum, run) => sum + run.shots, 0)
  const failed = runs.flatMap((run) => run.failed)
  const report = join(out, 'index.html')
  await writeFile(report, reportOf(sides, changed, shots, failed))
  const pages = new Set(changed.map((shot) => `${shot.style} ${shot.page}`)).size
  const seconds = ((performance.now() - started) / 1000).toFixed(1)
  console.log(`${shots} shots compared in ${seconds}s: ${changed.length} changed, on ${pages} pages`)
  if (failed.length > 0) {
    console.error(`Not shot:\n${failed.join('\n')}`)
    process.exitCode = 1
  }
  console.log(report)
} catch (error) {
  console.error((error as Error).message)
  process.exitCode = 1
} finally {
  await cleanUp()
}
