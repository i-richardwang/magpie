// Installs what Magpie builds into an app that has none of it yet (fixture/), as an app does:
// with the shadcn CLI Magpie is built with, from public/r served where the fixture's
// components.json looks for it. Then the app is checked with it: it type-checks under an app's
// settings and its registered router, Magpie's lock holds what was written, and it builds.
//
// This is done once for each style. The fixture is written on one of them (WRITTEN_ON), and
// for another is switched as an app switches: the registry it installs from, the style its root
// names and the style its own index names, and nothing of its pages, which keep to the
// contract. What it has for one style alone (src/own/<style>.tsx) goes only with that style.
// Then once more with every style installed side by side, as an app that lets its viewer choose
// holds them: their files land apart, the contract's once, and their sheets build together; its
// index becomes a list for each style, loading the one chosen, and its pages are as they were.
//
// Each app is a copy in a temporary folder, removed afterwards.

import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { $ } from 'bun'

import { STYLE_SCRIPT } from '../registry/ui/contract/style'

/** Where the fixture's components.json looks for the registry. */
const PORT = 4873
const PUBLIC = resolve('public')
const SHADCN = resolve('node_modules/.bin/shadcn')

/** The style the fixture names, in the files that name one. */
const WRITTEN_ON = 'laper'
const NAMES_STYLE = [
  { file: 'components.json', names: (style: string) => `magpie-${style}` },
  { file: 'components.json', names: (style: string) => `/r/${style}/` },
  { file: 'index.html', names: (style: string) => `data-style="${style}"` },
  { file: 'src/components/ui/index.ts', names: (style: string) => `'./${style}/` },
]

/** The line an install adds to the app's stylesheet for the contract's role names. */
const ROLES_IMPORT = './styles/contract/roles.css'

/** Where a style's registry is served, as components.json names it. */
const registryOf = (style: string) => `http://localhost:${PORT}/r/${style}/{name}.json`

/** A copy of the fixture, keeping what it has for `style` alone. */
async function copyFor(style: string, label: string) {
  const app = await mkdtemp(join(tmpdir(), `magpie-fixture-${label}-`))
  await cp('fixture', app, { recursive: true })
  for (const own of await readdir(join(app, 'src/own'))) {
    if (own !== `${style}.tsx`) await rm(join(app, 'src/own', own))
  }
  return app
}

/** A copy of the fixture, switched to `style`. */
async function appOn(style: string) {
  const app = await copyFor(style, style)
  for (const { file, names } of NAMES_STYLE) {
    const path = join(app, file)
    await Bun.write(path, (await Bun.file(path).text()).replaceAll(names(WRITTEN_ON), names(style)))
  }
  return app
}

/** A copy of the fixture, as written, naming every style's registry beside its own. */
async function appWith(styles: string[]) {
  const app = await copyFor(WRITTEN_ON, 'all')
  const path = join(app, 'components.json')
  const config: { registries: Record<string, string> } = await Bun.file(path).json()
  for (const style of styles) config.registries[`@magpie-${style}`] = registryOf(style)
  await Bun.write(path, JSON.stringify(config, null, 2))
  await choosesAsItRuns(app, styles)
  return app
}

/** What an index exports from one of its modules: the names, and the module. */
const EXPORT = /^export \{([^}]+)\} from '([^']+)'$/gm

/**
 * Turns the app into one that lets its viewer choose its style: what its index takes from a
 * style's folder becomes a list for each style (`index.<style>.ts`), the index loads the one
 * chosen under the names its pages import, and its document's head names the choice on the root
 * before the page paints, as the app's own markup would.
 */
async function choosesAsItRuns(app: string, styles: string[]) {
  const index = join(app, 'src/components/ui/index.ts')
  const exports = [...(await Bun.file(index).text()).matchAll(EXPORT)].map(([statement, names, from]) => ({
    statement,
    names: names!.split(',').map((name) => name.trim()),
    drawn: from!.startsWith(`./${WRITTEN_ON}/`),
  }))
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
  const html = join(app, 'index.html')
  const page = await Bun.file(html).text()
  if (!page.includes('</head>')) throw new Error(`${html} has no </head> for the style's script`)
  await Bun.write(html, page.replace('</head>', `<script>${STYLE_SCRIPT}</script></head>`))
}

/**
 * The app's stylesheet as the installs left it: the contract's roles imported once, before every
 * style's sheet, as a style's names declared before them would be cleared.
 */
async function importsRolesFirst(app: string, styles: string[]) {
  const sheet = await Bun.file(join(app, 'src/styles.css')).text()
  const imports = [...sheet.matchAll(/^@import\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]!)
  const roles = imports.indexOf(ROLES_IMPORT)
  const once = imports.lastIndexOf(ROLES_IMPORT) === roles
  if (roles === -1 || !once || styles.some((style) => imports.indexOf(`./styles/${style}/index.css`) < roles))
    throw new Error(`src/styles.css imports ${imports.join(', ')}: the roles come once, before every style's sheet`)
}

/** Installs each of `styles` into `app` and checks it: its stylesheet's imports, the types, the locks and the build. */
async function install(app: string, styles: string[]) {
  await $`bun install --silent`.cwd(app)
  for (const style of styles) await $`${SHADCN} add @magpie-${style}/all --yes`.cwd(app)
  await importsRolesFirst(app, styles)
  await $`bun run typecheck`.cwd(app)
  await $`bun run test`.cwd(app)
  await $`bun run build --logLevel warn`.cwd(app)
}

const registry = Bun.serve({
  port: PORT,
  async fetch(request) {
    const file = Bun.file(join(PUBLIC, new URL(request.url).pathname))
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 })
  },
})

try {
  const styles = (await readdir(join(PUBLIC, 'r'))).sort()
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
