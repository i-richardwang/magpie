// Install from the local registry with shadcn, then type-check, run the lock tests and build each app.
// The minimal consumers cover standalone helpers and a runtime Button. The full consumer runs
// on each style separately and with every style installed. All work happens in temporary copies.

import assert from 'node:assert/strict'
import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { $ } from 'bun'
import postcss from 'postcss'

import { SIDEBAR_SCRIPT } from '../registry/ui/contract/sidebar'
import { STYLE_SCRIPT } from '../registry/ui/contract/style'
import { THEME_SCRIPT } from '../registry/ui/contract/theme'
import { STYLES } from '../styles'
import { exportsOf } from './modules'
import { entryOf, importOf, ROLES, registryOf } from './places'
import { stylesheetImports } from './stylesheets'

const PUBLIC = resolve('public')
const SHADCN = resolve('node_modules/.bin/shadcn')

/** The style the fixture names, and the files besides components.json that name it. */
const WRITTEN_ON = 'laper'
const NAMES_STYLE = [
  { file: 'index.html', names: (style: string) => `data-style="${style}"` },
  { file: 'src/components/ui/index.ts', names: (style: string) => `'./${style}/` },
]

/** An app's components.json, as far as the fixture's is read and written here. */
interface Config {
  registries: Record<string, string>
}

/** Where public/r is served: where the fixture's components.json looks for its registry, on a port it names. */
const FIXTURE_CONFIG: Config = await Bun.file('fixture/components.json').json()
const NAMED = FIXTURE_CONFIG.registries[`@${registryOf(WRITTEN_ON)}`]
if (!NAMED || !URL.canParse(NAMED) || !new URL(NAMED).port) {
  throw new Error(`fixture/components.json names no @${registryOf(WRITTEN_ON)} registry on a port`)
}
const SERVED = new URL(NAMED)

/** Where a style's registry is served, as components.json names it. */
const servedAt = (style: string) => `${SERVED.origin}/r/${style}/{name}.json`

/** Puts `scripts` in the head of the app's document, to run before the page paints. */
async function headScripts(app: string, scripts: string[]) {
  const html = join(app, 'index.html')
  const page = await Bun.file(html).text()
  if (!page.includes('</head>')) throw new Error(`${html} has no </head> for its scripts`)
  const tags = scripts.map((script) => `  <script>${script}</script>\n  `).join('')
  await Bun.write(html, page.replace('</head>', `${tags}</head>`))
}

/** A clean consumer with the fixture's toolchain. Each scenario supplies its own sources. */
async function withFixture(label: string, check: (app: string) => Promise<void>) {
  const app = await mkdtemp(join(tmpdir(), `magpie-fixture-${label}-`))
  try {
    const configFiles = (await readdir('fixture', { withFileTypes: true })).filter((entry) => entry.isFile())
    await Promise.all(configFiles.map(({ name }) => cp(join('fixture', name), join(app, name))))
    await $`bun install --silent`.cwd(app)
    await check(app)
  } finally {
    await rm(app, { recursive: true, force: true })
  }
}

/** The shared pages and the examples specific to the style this app was written on. */
async function copyPages(app: string, style: string) {
  const own = resolve('fixture/src/own')
  await cp('fixture/src', join(app, 'src'), {
    recursive: true,
    filter: (path) => dirname(resolve(path)) !== own || basename(path) === `${style}.tsx`,
  })
}

/** Names the registries of `styles` in the app's components.json, in place of the one it was written with. */
async function installsFrom(app: string, styles: string[]) {
  const path = join(app, 'components.json')
  const config: Config = await Bun.file(path).json()
  delete config.registries[`@${registryOf(WRITTEN_ON)}`]
  for (const style of styles) config.registries[`@${registryOf(style)}`] = servedAt(style)
  await Bun.write(path, JSON.stringify(config, null, 2))
}

/** A copy of the fixture, switched to `style`. */
async function appOn(app: string, style: string) {
  await copyPages(app, style)
  await installsFrom(app, [style])
  for (const { file, names } of NAMES_STYLE) {
    const path = join(app, file)
    await Bun.write(path, (await Bun.file(path).text()).replaceAll(names(WRITTEN_ON), names(style)))
  }
  await headScripts(app, [SIDEBAR_SCRIPT, THEME_SCRIPT])
}

/** A copy of the fixture, as written, naming every style's registry. */
async function appWith(app: string, styles: string[]) {
  await copyPages(app, WRITTEN_ON)
  await installsFrom(app, styles)
  await choosesAsItRuns(app, styles)
  await headScripts(app, [STYLE_SCRIPT, SIDEBAR_SCRIPT, THEME_SCRIPT])
}

/**
 * Turns the app into one that lets its viewer choose its style: what its index takes from a
 * style's folder becomes a list for each style (`index.<style>.ts`), and the index loads the one
 * chosen under the names its pages import.
 */
async function choosesAsItRuns(app: string, styles: string[]) {
  const index = join(app, 'src/components/ui/index.ts')
  const exports = await exportsOf(index)
  const prefix = `./${WRITTEN_ON}/`
  const drawn = exports.filter(({ from }) => from.startsWith(prefix))
  const reexport = (names: string[], from: string) => `export { ${names.join(', ')} } from '${from}'`
  if (drawn.length === 0) throw new Error(`${index} exports nothing from ./${WRITTEN_ON}/`)
  for (const style of styles) {
    const list = drawn.map(({ names, from }) => reexport(names, `./${style}/${from.slice(prefix.length)}`))
    await Bun.write(join(app, `src/components/ui/index.${style}.ts`), `${list.join('\n')}\n`)
  }
  await Bun.write(
    index,
    [
      '// What this app uses of Magpie, drawn by the style its viewer chose (index.<style>.ts).',
      '',
      "import { loadStyle } from './contract/style'",
      '',
      ...exports.filter(({ from }) => !from.startsWith(prefix)).map(({ names, from }) => reexport(names, from)),
      "export { chosenStyle, offeredStyles, setStyle } from './contract/style'",
      `export const { ${drawn.flatMap((each) => each.names).join(', ')} } = await loadStyle({`,
      ...styles.map((style) => `  ${style}: () => import('./index.${style}'),`),
      '})',
      '',
    ].join('\n'),
  )
}

/**
 * The app's stylesheet as the installs left it: the contract's roles imported once, before every
 * style's sheet, as a style's names declared before them would be cleared.
 */
async function importsRolesFirst(app: string, styles: string[]) {
  const from = join(app, 'src/styles.css')
  const imports = stylesheetImports(postcss.parse(await Bun.file(from).text(), { from }))
  const roles = importOf(ROLES)
  const magpie = new Set([roles, ...styles.map((style) => importOf(entryOf(style)))])
  const installed = imports.filter((path) => magpie.has(path))
  assert.equal(installed[0], roles, 'The shared roles must precede every style')
  assert.deepEqual(installed.toSorted(), [...magpie].sort(), 'Each Magpie sheet must be imported once')
}

async function verify(app: string) {
  await $`bun run typecheck`.cwd(app)
  await $`bun run test`.cwd(app)
  await $`bun run build --logLevel warn`.cwd(app)
}

/** Install a contract-only item in an app with no Magpie stylesheet directory. */
async function contractOnly(app: string) {
  await Bun.write(join(app, 'src/styles.css'), Bun.file('fixture/src/styles.css'))
  await Bun.write(
    join(app, 'src/main.tsx'),
    "import { setColorScheme } from './components/ui/contract/theme'\nsetColorScheme('system')\n",
  )
  await $`${SHADCN} add @${registryOf(WRITTEN_ON)}/contract-theme --yes`.cwd(app)
  if ((await readdir(join(app, 'src'))).includes('styles')) throw new Error('A contract-only install wrote stylesheets')
  await verify(app)
  console.log('contract-theme: installed alone, type-checked, held to its lock and built')
}

/** Check what the loader installs on its own and what its index exposes with one component. */
async function partialStyles(app: string, styles: string[]) {
  await installsFrom(app, styles)
  const ui = join(app, 'src/components/ui')
  const main = join(app, 'src/main.tsx')
  await Bun.write(join(app, 'src/styles.css'), Bun.file('fixture/src/styles.css'))
  await $`${SHADCN} add @${registryOf(WRITTEN_ON)}/contract-style --yes`.cwd(app)
  const files = (await readdir(join(ui, 'contract'))).sort()
  assert.deepEqual(
    files,
    ['components.ts', 'stored.ts', 'style.ts'],
    'The standalone loader only needs its contract and storage helper',
  )
  await Bun.write(
    main,
    "import { loadStyle } from './components/ui/contract/style'\nawait loadStyle({ base: async () => ({}) })\n",
  )
  await verify(app)
  for (const style of styles) await $`${SHADCN} add @${registryOf(style)}/button --yes`.cwd(app)
  await Bun.write(join(ui, 'index.ts'), `export { Button } from './${WRITTEN_ON}/button'\n`)
  await choosesAsItRuns(app, styles)
  await cp('fixture/partial', join(app, 'src'), { recursive: true })
  await importsRolesFirst(app, styles)
  await verify(app)
  console.log('contract-style: installed alone, then loaded a Button from either style with the shared props')
}

/** Install each complete style from its registry and check the CSS import order. */
async function install(app: string, styles: string[]) {
  for (const style of styles) await $`${SHADCN} add @${registryOf(style)}/all --yes`.cwd(app)
  await importsRolesFirst(app, styles)
  await verify(app)
}

const registry = Bun.serve({
  port: Number(SERVED.port),
  async fetch(request) {
    const file = Bun.file(join(PUBLIC, new URL(request.url).pathname))
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 })
  },
})

try {
  const styles = Object.keys(STYLES).sort()
  await withFixture('contract', contractOnly)
  await withFixture('partial', (app) => partialStyles(app, styles))
  for (const style of styles) {
    await withFixture(style, async (app) => {
      await appOn(app, style)
      await install(app, [style])
      console.log(`${style}: installed, type-checked, held to its lock and built`)
    })
  }
  await withFixture('all', async (app) => {
    await appWith(app, styles)
    await install(app, styles)
    console.log(
      `${styles.join(' and ')}: installed side by side, type-checked to choose as the app runs, held to their locks and built`,
    )
  })
} finally {
  await registry.stop()
}
