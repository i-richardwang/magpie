import { existsSync, mkdirSync, renameSync } from 'node:fs'
import { cp, mkdtemp, rm } from 'node:fs/promises'
import { basename, dirname, join, resolve } from 'node:path'
import { $, CryptoHasher, Glob } from 'bun'
import postcss from 'postcss'

import { STYLES } from '../styles'
import { exportsOf, importsOf } from './modules'
import { ownershipBreaks } from './ownership'
import { CONTRACT, entryOf, importOf, placeOf, ROLES, registryOf } from './places'
import { scopedTokens, stylesheetImports, themeNames } from './stylesheets'

// Builds what apps install, from the sources, so an item's files and dependencies are what its
// code says and never a list kept by hand.
//
// registry/ is laid out as it lands under an app's src/ (places.ts): ui/contract, what every
// style promises an app, ui/<style>, a style's primitives, styles/contract, the role tokens'
// names, and styles/<style>, a style's stylesheets. A style is a registry of its own,
// public/r/<style>, named for it (`@magpie-laper`), so an app may install more than one, and
// the items carry no style in their names: each file of a style's primitives is an item named
// after it, each file of the contract an item named `contract-` and its name, the style's
// stylesheets are one item (`styles`), and `all` brings all of it. An item depends on every file
// it imports and every package it imports, and a style's file that draws (a .tsx) on the
// stylesheets.
//
// Every file lands in the app as it is written here: shadcn rewrites a `registry:ui` file on
// its way in, down to dropping the comment that opens it, but writes a `registry:file` as it
// comes. So what an app holds can be held to what was built: a style's lock, which every item
// brings, is the SHA-256 of each file by its place, and the test with it fails on a file that
// differs.

/** Where the registries are built, a folder to each style. */
const OUTPUT = 'public/r'
/** The test that holds an app's files to the locks of the styles it installed. */
const LOCK_TEST = 'lock/magpie.test.ts'
/** A style's lock, written here. */
const lockOf = (style: string) => `ui/${style}/magpie-lock.ts`
/** The package every app that installs a primitive already has. */
const ASSUMED = 'react'

/**
 * Packages an app installs at the very version the primitives were built and tested on, the
 * one package.json names: Base UI's parts and the reasons its events give change between
 * releases, and the primitives are written against them.
 */
const PINNED = ['@base-ui/react']

/** Magpie's version, and the packages it is built and tested with, as package.json names them. */
const { version, devDependencies }: { version: string; devDependencies: Record<string, string> } =
  await Bun.file('package.json').json()

/**
 * A package as an app installs it, at a version package.json names: a pinned one at that
 * version, and any other within the major the primitives are tested on, so that a release
 * which breaks what they call is not installed with them.
 */
function versioned(name: string) {
  const tested = devDependencies[name]
  if (!tested) throw new Error(`${name} is installed with Magpie, and package.json names no version of it to test`)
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

/** An item as another item of `style`'s registry names it. */
const address = (style: string, name: string) => `@${registryOf(style)}/${name}`

async function list(pattern: string) {
  return sorted(await Array.fromAsync(new Glob(pattern).scan('registry')))
}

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
async function primitive(registry: string, style: string, file: string): Promise<RegistryItem> {
  const imports = await importsOf(join(registry, file))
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
      address(style, 'lock'),
      // A style's component is drawn by its sheets; the contract's draw nothing of their own.
      ...(file.endsWith('.tsx') && !file.startsWith(`ui/${CONTRACT}/`) ? [address(style, 'styles')] : []),
      ...sorted(relative.map((specifier) => importedItem(file, specifier))).map((name) => address(style, name)),
    ],
    files: [installed(file)],
  }
}

async function readSheet(path: string) {
  const from = `registry/${path}`
  return { path, css: postcss.parse(await Bun.file(from).text(), { from }) }
}

type Sheet = Awaited<ReturnType<typeof readSheet>>

/**
 * A style's stylesheets (`sheets`) as one item: the lines an app's stylesheet gains, the
 * contract's roles (`roles`, as read) and then the style's entry, which names every other sheet
 * of the style, so none is left out of the order, and the packages its typefaces come from.
 * Every name the sheets and the roles declare is given a value on the style's root.
 */
function styles(style: string, sheets: Sheet[], roles: Sheet): RegistryItem {
  const entry = entryOf(style)
  const names = new Set([roles, ...sheets].flatMap(({ css }) => [...themeNames(css)]))
  const set = new Set(sheets.flatMap(({ css }) => [...scopedTokens(style, css, names)]))
  const unset = sorted(names).filter((name) => !set.has(name))
  if (unset.length > 0) throw new Error(`${style} gives no value to ${unset.join(', ')}`)
  const opening = sheets.find(({ path }) => path === entry)
  if (!opening) throw new Error(`${style} has no ${entry}`)
  const imports = stylesheetImports(opening.css)
  const outside = imports.filter((path) => path.startsWith('../'))
  if (outside.length > 0)
    throw new Error(
      `${entry} imports ${outside.join(', ')}: the contract's roles are the app's, imported once before every style`,
    )
  const named = new Set(
    imports.filter((path) => path.startsWith('./')).map((path) => `styles/${style}/${path.slice(2)}`),
  )
  const unnamed = sheets.map(({ path }) => path).filter((path) => path !== entry && !named.has(path))
  if (unnamed.length > 0) throw new Error(`${entry} does not import ${unnamed.join(', ')}`)
  const fonts = sorted(imports.filter((path) => !path.startsWith('.')).map(packageOf)).map(versioned)
  return {
    name: 'styles',
    type: 'registry:item',
    ...(fonts.length > 0 && { dependencies: fonts }),
    registryDependencies: [address(style, 'lock')],
    css: { [`@import '${importOf(ROLES)}'`]: {}, [`@import '${importOf(entry)}'`]: {} },
    files: [ROLES, ...sheets.map(({ path }) => path)].map(installed),
  }
}

/**
 * Writes a style's lock, the SHA-256 of each of `files` and of the test by their places under
 * the app's src/, and makes it an item with the test. The test reads the files from disk, in
 * Node, so it takes Node's types; the app is assumed to run Vitest.
 */
async function lock(registry: string, style: string, files: string[]): Promise<RegistryItem> {
  const entries = await Promise.all(
    [...files, LOCK_TEST].map(async (file) => {
      const hash = new CryptoHasher('sha256').update(await Bun.file(join(registry, file)).bytes()).digest('hex')
      return `  '${placeOf(file)}': '${hash}',`
    }),
  )
  await Bun.write(
    join(registry, lockOf(style)),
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
    devDependencies: [versioned('@types/node')],
    files: [lockOf(style), LOCK_TEST].map(installed),
  }
}

/** A file of ui/ that an app installs: not a test, and not a lock, which is written from the others. */
const isSource = (file: string) => !file.includes('.test.') && !file.endsWith('/magpie-lock.ts')

const contract = (await list(`ui/${CONTRACT}/*.{ts,tsx}`)).filter(isSource)
const roles = await readSheet(ROLES)
const styleNames = sorted((await list('ui/*/*.{ts,tsx}')).map((file) => file.split('/')[1]!)).filter(
  (folder) => folder !== CONTRACT,
)

/** A style folder outside the style table (styles/index.ts) would be held to nothing, and an entry with no folder built from nothing. */
const listed = sorted(Object.keys(STYLES))
if (listed.join() !== styleNames.join())
  throw new Error(`styles/index.ts lists ${listed.join(', ')}, and registry/ui has the styles ${styleNames.join(', ')}`)

/** Each style's sources: the files of its primitives, and its stylesheets as they are read. */
const sources = await Promise.all(
  styleNames.map(async (style) => {
    const files = (await list(`ui/${style}/*.{ts,tsx}`)).filter(isSource)
    const sheets = await Promise.all((await list(`styles/${style}/**/*.css`)).map(readSheet))
    return { style, files, sheets, stylesheetItem: styles(style, sheets, roles) }
  }),
)

/** A style that draws its components from sheets (`components/`, `parts/`) keeps to who draws what (ownership.ts). */
for (const { style, files, sheets } of sources) {
  const drawing = sheets.filter(({ path }) => /\/(components|parts)\/[\w-]+\.css$/.test(path))
  if (drawing.length === 0) continue
  const sheetOf = (path: string) => sheets.find((sheet) => sheet.path === path)!.css
  const named = (path: string) => basename(path).replace(/\.(css|tsx?)$/, '')
  const breaks = ownershipBreaks({
    style,
    sheets: drawing.map(({ path, css }) => ({ name: named(path), part: path.includes('/parts/'), css })),
    modules: await Promise.all(
      files.map(async (file) => ({ name: named(file), code: await Bun.file(`registry/${file}`).text() })),
    ),
    base: sheetOf(`styles/${style}/base.css`),
    entry: sheetOf(entryOf(style)),
  })
  if (breaks.length > 0) throw new Error(`${style} draws across its components:\n${breaks.join('\n')}`)
}

/** An app's index switches style folders while keeping the same import for each component. */
const homes = new Map<string, string>()
for (const style of styleNames) {
  const index = `styles/${style}.ts`
  for (const { from, names } of await exportsOf(index)) {
    const prefix = `../registry/ui/${style}/`
    const file = from.slice(prefix.length)
    if (!from.startsWith(prefix) || !/^[\w-]+$/.test(file))
      throw new Error(`${index} re-exports ${from}, outside its style's primitives`)
    for (const name of names) {
      const other = homes.get(name)
      if (other && other !== file) throw new Error(`${name} is in ${other} of one style and ${file} of ${style}`)
      homes.set(name, file)
    }
  }
}

/** Global CSS names are unique across all installed styles. */
const namedBy = new Map<string, string>()
for (const { style, sheets } of sources) {
  for (const { css } of sheets) {
    css.walkAtRules(/^(utility|custom-variant|keyframes|property)$/, (rule) => {
      const name = `@${rule.name} ${rule.params.split(/\s+/)[0]}`
      const other = namedBy.get(name)
      if (other && other !== style) throw rule.error(`${other} and ${style} both define ${name}`)
      namedBy.set(name, style)
    })
  }
}

/** Publish only complete registries. Keep the preceding files until all replacements succeed. */
function publish(staging: string, paths: string[]) {
  const backups = new Map<string, string>()
  const installed: string[] = []
  try {
    for (const path of paths) {
      mkdirSync(dirname(path), { recursive: true })
      if (existsSync(path)) {
        const backup = join(staging, 'previous', path)
        mkdirSync(dirname(backup), { recursive: true })
        renameSync(path, backup)
        backups.set(path, backup)
      }
      renameSync(join(staging, path), path)
      installed.push(path)
    }
  } catch (error) {
    for (const path of installed.reverse()) renameSync(path, join(staging, path))
    for (const [path, backup] of backups) renameSync(backup, path)
    throw error
  }
}

const staging = await mkdtemp(resolve('.magpie-registry-'))
try {
  const registry = join(staging, 'registry')
  await cp('registry', registry, { recursive: true })
  for (const { style, files, sheets, stylesheetItem } of sources) {
    const item = (file: string) => primitive(registry, style, file)
    const items: RegistryItem[] = [
      await lock(registry, style, [ROLES, ...sheets.map(({ path }) => path), ...contract, ...files]),
      stylesheetItem,
      ...(await Promise.all(contract.map(item))),
      ...(await Promise.all(files.map(item))),
    ]
    const everything: RegistryItem = {
      name: 'all',
      type: 'registry:item',
      registryDependencies: items.map((each) => address(style, each.name)),
    }
    const names = [everything, ...items].map((item) => item.name)
    const twice = names.filter((name, index) => names.indexOf(name) !== index)
    if (twice.length > 0) throw new Error(`${style} has two items named ${twice.join(', ')}`)
    await Bun.write(
      join(staging, 'registry.json'),
      JSON.stringify({
        $schema: 'https://ui.shadcn.com/schema/registry.json',
        name: registryOf(style),
        homepage: 'https://github.com/i-richardwang/magpie',
        items: [everything, ...items],
      }),
    )
    await $`shadcn registry validate --cwd ${staging}`.quiet()
    await $`shadcn build --cwd ${staging} --output ${join(staging, OUTPUT, style)}`.quiet()
    console.log(`${style}: ${names.length} items`)
  }
  publish(staging, [...styleNames.map((style) => join('registry', lockOf(style))), OUTPUT])
} finally {
  await rm(staging, { recursive: true, force: true })
}
