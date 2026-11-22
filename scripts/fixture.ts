// Installs what Magpie builds into an app that has none of it yet (fixture/), as an app does:
// with the shadcn CLI Magpie is built with, from public/r served where the fixture's
// components.json looks for it. Then the app is checked with it: it type-checks under an app's
// settings and its registered router, Magpie's lock holds what was written, and it builds. Its
// document's head gains the scripts that restore the sidebar and the colour scheme as the viewer
// left them before the page paints, as an app's own markup holds them.
//
// This is done once for each style. The fixture is written on one of them (WRITTEN_ON), and
// for another is switched as an app switches: the registry it installs from, the style its root
// names and the style its own index names, and nothing of its pages, which keep to the
// contract. What it has for one style alone (src/own/<style>.tsx) goes only with that style.
// Then once more with every style installed side by side, as an app that lets its viewer choose
// holds them: their files land apart, the contract's once, and their sheets build together; its
// index becomes a list for each style, loading the one chosen, its head names the style chosen
// too, and its pages are as they were.
//
// Each app is a copy in a temporary folder, removed afterwards.

import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { $ } from 'bun'

import { SIDEBAR_SCRIPT } from '../registry/ui/contract/sidebar'
import { STYLE_SCRIPT } from '../registry/ui/contract/style'
import { THEME_SCRIPT } from '../registry/ui/contract/theme'
import { STYLES } from '../styles'
import { entryOf, importOf, ROLES, registryOf } from './places'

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

/** A copy of the fixture, keeping what it has for `style` alone. */
async function copyFor(style: string, label: string) {
  const app = await mkdtemp(join(tmpdir(), `magpie-fixture-${label}-`))
  await cp('fixture', app, { recursive: true })
  for (const own of await readdir(join(app, 'src/own'))) {
    if (own !== `${style}.tsx`) await rm(join(app, 'src/own', own))
  }
  return app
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
async function appOn(style: string) {
  const app = await copyFor(style, style)
  await installsFrom(app, [style])
  for (const { file, names } of NAMES_STYLE) {
    const path = join(app, file)
    await Bun.write(path, (await Bun.file(path).text()).replaceAll(names(WRITTEN_ON), names(style)))
  }
  await headScripts(app, [SIDEBAR_SCRIPT, THEME_SCRIPT])
  return app
}

/** A copy of the fixture, as written, naming every style's registry. */
async function appWith(styles: string[]) {
  const app = await copyFor(WRITTEN_ON, 'all')
  await installsFrom(app, styles)
  await choosesAsItRuns(app, styles)
  await headScripts(app, [STYLE_SCRIPT, SIDEBAR_SCRIPT, THEME_SCRIPT])
  return app
}

/** What an index exports from one of its modules: the names, and the module. */
const EXPORT = /^export \{([^}]+)\} from '([^']+)'$/

/** The exports of an app's index, which holds nothing else but comments. */
async function exportsOf(index: string) {
  const lines = (await Bun.file(index).text()).split('\n').filter((line) => line !== '' && !line.startsWith('//'))
  return lines.map((statement) => {
    const [, names, from] = EXPORT.exec(statement) ?? []
    if (!names || !from) throw new Error(`${index}: \`${statement}\` is not an export of named items`)
    return {
      statement,
      names: names.split(',').map((name) => name.trim()),
      drawn: from.startsWith(`./${WRITTEN_ON}/`),
    }
  })
}

/**
 * Turns the app into one that lets its viewer choose its style: what its index takes from a
 * style's folder becomes a list for each style (`index.<style>.ts`), and the index loads the one
 * chosen under the names its pages import.
 */
async function choosesAsItRuns(app: string, styles: string[]) {
  const index = join(app, 'src/components/ui/index.ts')
  const exports = await exportsOf(index)
  const drawn = exports.filter((each) => each.drawn)
  if (drawn.length === 0) throw new Error(`${index} exports nothing from ./${WRITTEN_ON}/`)
  for (const style of styles) {
    const list = drawn.map((each) => each.statement.replace(`'./${WRITTEN_ON}/`, `'./${style}/`))
    await Bun.write(join(app, `src/components/ui/index.${style}.ts`), `${list.join('\n')}\n`)
  }
  await Bun.write(
    index,
    [
      '// What this app uses of Magpie, drawn by the style its viewer chose (index.<style>.ts).',
      '',
      "import { loadStyle } from './contract/style'",
      '',
      ...exports.filter((each) => !each.drawn).map((each) => each.statement),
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
  const sheet = await Bun.file(join(app, 'src/styles.css')).text()
  const imports = [...sheet.matchAll(/^@import\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]!)
  const roles = imports.indexOf(importOf(ROLES))
  const once = imports.lastIndexOf(importOf(ROLES)) === roles
  if (roles === -1 || !once || styles.some((style) => imports.indexOf(importOf(entryOf(style))) < roles))
    throw new Error(`src/styles.css imports ${imports.join(', ')}: the roles come once, before every style's sheet`)
}

/** Installs each of `styles` into `app` and checks it: its stylesheet's imports, the types, the locks and the build. */
async function install(app: string, styles: string[]) {
  await $`bun install --silent`.cwd(app)
  for (const style of styles) await $`${SHADCN} add @${registryOf(style)}/all --yes`.cwd(app)
  await importsRolesFirst(app, styles)
  await $`bun run typecheck`.cwd(app)
  await $`bun run test`.cwd(app)
  await $`bun run build --logLevel warn`.cwd(app)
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
  for (const style of styles) {
    const app = await appOn(style)
    try {
      await install(app, [style])
      console.log(`${style}: installed, type-checked, held to its lock and built`)
    } finally {
      await rm(app, { recursive: true, force: true })
    }
  }
  const app = await appWith(styles)
  try {
    await install(app, styles)
    console.log(
      `${styles.join(' and ')}: installed side by side, type-checked to choose as the app runs, held to their locks and built`,
    )
  } finally {
    await rm(app, { recursive: true, force: true })
  }
} finally {
  await registry.stop()
}
