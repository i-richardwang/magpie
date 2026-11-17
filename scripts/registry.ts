import { $, CryptoHasher, Glob } from 'bun'

import { STYLES } from '../styles'

// Builds what apps install, from the sources, so an item's files and dependencies are what its
// code says and never a list kept by hand.
//
// registry/ is laid out as it lands under an app's src/ (PLACES): ui/contract, what every
// style promises an app, ui/<style>, a style's primitives, and styles/<style>, its
// stylesheets. A style is a registry of its own, public/r/<style>, so an app names its style
// once, in the address it installs from, and the items carry no style in their names: each
// file of a style's primitives is an item named after it, each file of the contract an item
// named `contract-` and its name, the style's stylesheets are one item (`styles`), and `all`
// brings all of it. An item depends on every file it imports and every package it imports, and
// one that draws (a .tsx) on the stylesheets.
//
// Every file lands in the app as it is written here: shadcn rewrites a `registry:ui` file on
// its way in, down to dropping the comment that opens it, but writes a `registry:file` as it
// comes. So what an app holds can be held to what was built: a style's lock, which every item
// brings, is the SHA-256 of each file by its place, and the test with it fails on a file that
// differs.

const NAMESPACE = '@magpie'
const CONTRACT = 'contract'
/** Where the registries are built, a folder to each style. */
const OUTPUT = 'public/r'

/** Where each folder of registry/ lands under the app's src/. */
const PLACES: Record<string, string> = { ui: 'components/ui', styles: 'styles', lock: 'components/ui' }
/** The test that holds an app's files to the locks of the styles it installed. */
const LOCK_TEST = 'lock/magpie.test.ts'
/** A style's lock, written here. */
const lockOf = (style: string) => `ui/${style}/magpie-lock.ts`
/** A style's stylesheets start from one, which imports its typefaces and the others in the order they apply. */
const entryOf = (style: string) => `styles/${style}/index.css`

/**
 * The contract's role tokens (docs/contract.md): the names an app's own pages style with,
 * which every style's sheets define, so that a page is drawn by any of them.
 */
const ROLE_TOKENS = [
  ...[
    'canvas',
    'page',
    'line',
    'line-soft',
    'ink',
    'ink-2',
    'ink-3',
    'ink-danger',
    'brand',
    'brand-ink',
    'info',
    'success',
    'warning',
    'danger',
  ].map((role) => `--color-${role}`),
  ...['micro', 'caption', 'body', 'title', 'heading', 'headline', 'figure', 'hero'].map((step) => `--text-${step}`),
  ...['xs', 'sm', 'md', 'lg'].map((step) => `--radius-${step}`),
  '--font-sans',
  '--font-mono',
]

/** The package every app that installs a primitive already has. */
const ASSUMED = 'react'

/** Magpie's version, and the packages it is built and tested with, as package.json names them. */
const { version, devDependencies }: { version: string; devDependencies: Record<string, string> } =
  await Bun.file('package.json').json()

/**
 * Packages an app installs at the very version the primitives were built and tested on, the
 * one package.json names: Base UI's parts and the reasons its events give change between
 * releases, and the primitives are written against them.
 */
const PINNED = ['@base-ui/react']

/**
 * A package as an app installs it: a pinned one at its version, and any other package.json
 * names within the major the primitives are tested on, so that a release which breaks what
 * they call is not installed with them.
 */
function versioned(name: string) {
  const tested = devDependencies[name]
  if (!tested) return name
  return PINNED.includes(name) ? `${name}@${tested}` : `${name}@^${/\d+/.exec(tested)![0]}`
}

interface RegistryFile {
  path: string
  type: 'registry:file'
  target: string
}

interface RegistryItem {
  name: string
  type: 'registry:ui' | 'registry:item'
  dependencies?: string[]
  devDependencies?: string[]
  registryDependencies?: string[]
  css?: Record<string, object>
  files?: RegistryFile[]
}

const sorted = (values: Iterable<string>) => [...new Set(values)].sort()

const address = (name: string) => `${NAMESPACE}/${name}`

async function list(pattern: string) {
  return sorted(await Array.fromAsync(new Glob(pattern).scan('registry')))
}

/** A file of registry/ (`ui/laper/button.tsx`) by its place under the app's src/ (`components/ui/laper/button.tsx`). */
const placeOf = (file: string) => file.replace(/^[^/]+/, (folder) => PLACES[folder]!)

/** A file of registry/ as an app receives it: as it is written, at its place. */
const installed = (file: string): RegistryFile => ({
  path: `registry/${file}`,
  type: 'registry:file',
  target: `~/src/${placeOf(file)}`,
})

/** `@scope/name/deep` and `name/deep` are both imports of a package: its name is what is installed. */
const packageOf = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

/** What a file of ui/ is called as an item: its name, and `contract-` before it for the contract's. */
function nameOf(file: string) {
  const [, folder, name] = /^ui\/([^/]+)\/(.+)\.tsx?$/.exec(file)!
  return folder === CONTRACT ? `${CONTRACT}-${name}` : name!
}

/**
 * The item a file of ui/ imports by a relative path: a file beside it (`./name`), or, from a
 * style, one of the contract's (`../contract/name`). The contract imports nothing of a style,
 * and nothing imports a file elsewhere.
 */
function importedItem(file: string, specifier: string) {
  const folder = file.split('/')[1]!
  const beside = /^\.\/([^/]+)$/.exec(specifier)
  if (beside) return nameOf(`ui/${folder}/${beside[1]}.ts`)
  const contract = new RegExp(`^\\.\\./${CONTRACT}/([^/]+)$`).exec(specifier)
  if (contract && folder !== CONTRACT) return `${CONTRACT}-${contract[1]}`
  throw new Error(`${file} imports ${specifier}: a file imports those beside it, and a style's the contract's`)
}

/** A file of ui/ as an item of a style's registry. It imports files of ui/ and packages, never an app's own modules. */
async function primitive(file: string): Promise<RegistryItem> {
  const source = await Bun.file(`registry/${file}`).text()
  const imports = [...source.matchAll(/^(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]!)
  const alias = imports.filter((specifier) => /^(#|@\/)/.test(specifier))
  if (alias.length > 0) throw new Error(`${file} imports an app's own modules: ${alias.join(', ')}`)
  const relative = imports.filter((specifier) => specifier.startsWith('.'))
  const packages = imports.filter((specifier) => !specifier.startsWith('.')).map(packageOf)
  const dependencies = sorted(packages)
    .filter((name) => name !== ASSUMED)
    .map(versioned)
  return {
    name: nameOf(file),
    type: 'registry:ui',
    ...(dependencies.length > 0 && { dependencies }),
    registryDependencies: [
      address('lock'),
      // A style's component is drawn by its sheets; the contract's draw nothing of their own.
      ...(file.endsWith('.tsx') && !file.startsWith(`ui/${CONTRACT}/`) ? [address('styles')] : []),
      ...sorted(relative.map((specifier) => importedItem(file, specifier))).map(address),
    ],
    files: [installed(file)],
  }
}

/**
 * A style's stylesheets as one item: its entry is the line an app's stylesheet gains, and
 * names every other sheet, so none is left out of the order, and the packages its typefaces
 * come from. Between them the sheets define every role token of the contract.
 */
async function styles(style: string, sheets: string[]): Promise<RegistryItem> {
  const entry = entryOf(style)
  const written = (await Promise.all(sheets.map((sheet) => Bun.file(`registry/${sheet}`).text()))).join('\n')
  const missing = ROLE_TOKENS.filter((token) => !new RegExp(`^\\s*${token}:`, 'm').test(written))
  if (missing.length > 0) throw new Error(`${style} does not define ${missing.join(', ')}`)
  const imports = [...(await Bun.file(`registry/${entry}`).text()).matchAll(/^@import\s+'([^']+)'/gm)].map(
    (match) => match[1]!,
  )
  const named = new Set(
    imports.filter((path) => path.startsWith('./')).map((path) => `styles/${style}/${path.slice(2)}`),
  )
  const unnamed = sheets.filter((sheet) => sheet !== entry && !named.has(sheet))
  if (unnamed.length > 0) throw new Error(`${entry} does not import ${unnamed.join(', ')}`)
  const fonts = sorted(imports.filter((path) => !path.startsWith('.')).map(packageOf))
  return {
    name: 'styles',
    type: 'registry:item',
    ...(fonts.length > 0 && { dependencies: fonts }),
    registryDependencies: [address('lock')],
    css: { [`@import './${placeOf(entry)}'`]: {} },
    files: sheets.map(installed),
  }
}

/**
 * Writes a style's lock, the SHA-256 of each of `files` and of the test by their places under
 * the app's src/, and makes it an item with the test. The test reads the files from disk, in
 * Node, so it takes Node's types; the app is assumed to run Vitest.
 */
async function lock(style: string, files: string[]): Promise<RegistryItem> {
  const entries = await Promise.all(
    [...files, LOCK_TEST].map(async (file) => {
      const hash = new CryptoHasher('sha256').update(await Bun.file(`registry/${file}`).bytes()).digest('hex')
      return `  '${placeOf(file)}': '${hash}',`
    }),
  )
  await Bun.write(
    `registry/${lockOf(style)}`,
    [
      `// The ${style} style's lock, written by Magpie's build: the release it is of, and the SHA-256 of each file it installs, by its place under the app's src/.`,
      '',
      `export const VERSION = '${version}'`,
      '',
      'export const LOCK: Record<string, string> = {',
      ...entries.sort(),
      '}',
      '',
    ].join('\n'),
  )
  return {
    name: 'lock',
    type: 'registry:item',
    devDependencies: ['@types/node'],
    files: [lockOf(style), LOCK_TEST].map(installed),
  }
}

/** A file of ui/ that an app installs: not a test, and not a lock, which is written from the others. */
const isSource = (file: string) => !file.includes('.test.') && !file.endsWith('/magpie-lock.ts')

const contract = (await list(`ui/${CONTRACT}/*.{ts,tsx}`)).filter(isSource)
const styleNames = sorted((await list('ui/*/*.{ts,tsx}')).map((file) => file.split('/')[1]!)).filter(
  (folder) => folder !== CONTRACT,
)

/** What shadcn builds a registry from, which it takes only by this name, here: written for each style in turn, and removed once built. */
const MANIFEST = 'registry.json'

/** A style folder outside the style table (styles.ts) would be held to nothing, and an entry with no folder built from nothing. */
const listed = sorted(Object.keys(STYLES))
if (listed.join() !== styleNames.join())
  throw new Error(`styles.ts lists ${listed.join(', ')}, and registry/ui has the styles ${styleNames.join(', ')}`)

await $`rm -rf ${OUTPUT}`
try {
  for (const style of styleNames) {
    const sheets = await list(`styles/${style}/**/*.css`)
    const files = (await list(`ui/${style}/*.{ts,tsx}`)).filter(isSource)
    const own = await Promise.all(files.map(primitive))
    const items: RegistryItem[] = [
      await lock(style, [...sheets, ...contract, ...files]),
      await styles(style, sheets),
      ...(await Promise.all(contract.map(primitive))),
      ...own,
    ]
    const everything: RegistryItem = {
      name: 'all',
      type: 'registry:item',
      registryDependencies: items.map((item) => address(item.name)),
    }
    const names = [everything, ...items].map((item) => item.name)
    const twice = names.filter((name, index) => names.indexOf(name) !== index)
    if (twice.length > 0) throw new Error(`${style} has two items named ${twice.join(', ')}`)
    await Bun.write(
      MANIFEST,
      JSON.stringify({
        $schema: 'https://ui.shadcn.com/schema/registry.json',
        name: `magpie-${style}`,
        homepage: 'https://github.com/i-richardwang/magpie',
        items: [everything, ...items],
      }),
    )
    await $`shadcn registry validate`.quiet()
    await $`shadcn build --output ${OUTPUT}/${style}`.quiet()
    console.log(`${style}: ${names.length} items`)
  }
} finally {
  await $`rm -f ${MANIFEST}`
}
