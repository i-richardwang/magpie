import { CryptoHasher, Glob } from 'bun'

// Writes registry.json from the sources, so an item's files and dependencies are what its
// code says and never a list kept by hand. A style's stylesheets are one item (`styles`),
// each file of its primitives is an item named after it, and the style's own name is an item
// that brings all of them. A primitive depends on every primitive it imports and every
// package it imports, and one that draws (a .tsx) on the stylesheets.
//
// Every file lands in the app as it is written here, at its place under the app's src/
// (PLACES): shadcn rewrites a `registry:ui` file on its way in, down to dropping the comment
// that opens it, but writes a `registry:file` as it comes. So what an app holds can be held to
// what was built: the lock, which every item brings, is the SHA-256 of each file by its place,
// and the test beside it fails on a file that differs.

const NAMESPACE = '@magpie'
/** The one style there is. Its items carry no style in their names while it is the only one. */
const STYLE = 'laper'
const ROOT = `registry/${STYLE}`

/**
 * Laper's typefaces, served from the app, as the stylesheets each package has: Montserrat in
 * Laper's static weights, and Noto Sans SC for Chinese in its variable face, every weight in
 * one file per unicode-range slice, so a page loads only the slices its text uses.
 */
const FONTS: Record<string, string[]> = {
  '@fontsource/montserrat': [300, 400, 500, 600, 700].map((weight) => `@fontsource/montserrat/${weight}.css`),
  '@fontsource-variable/noto-sans-sc': ['@fontsource-variable/noto-sans-sc'],
}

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
const versioned = (name: string) => (PINNED.includes(name) ? `${name}@${devDependencies[name]}` : name)

/** Where each folder of the style lands under the app's src/. */
const PLACES: Record<string, string> = { ui: 'components/ui', styles: 'styles', lock: 'components/ui' }
/** The lock's hashes, written here, and its test, which holds the app's files to them. */
const LOCK = 'lock/magpie-lock.ts'
const LOCK_TEST = 'lock/magpie.test.ts'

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
  return sorted(await Array.fromAsync(new Glob(pattern).scan(ROOT)))
}

/** A file of the style (`ui/button.tsx`) by its place under the app's src/ (`components/ui/button.tsx`). */
const placeOf = (file: string) => file.replace(/^[^/]+/, (folder) => PLACES[folder]!)

/** A file of the style as an app receives it: as it is written, at its place. */
const installed = (file: string): RegistryFile => ({
  path: `${ROOT}/${file}`,
  type: 'registry:file',
  target: `~/src/${placeOf(file)}`,
})

/** `@scope/name/deep` and `name/deep` are both imports of a package: its name is what is installed. */
const packageOf = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

/** The stylesheets: the tokens, then the base rules that correct them, then the recipes, which stand apart. */
async function styles(sheets: string[]): Promise<RegistryItem> {
  return {
    name: 'styles',
    type: 'registry:item',
    dependencies: Object.keys(FONTS),
    registryDependencies: [address('lock')],
    css: Object.fromEntries(
      [...Object.values(FONTS).flat(), ...sheets.map((sheet) => `./${sheet}`)].map((path) => [`@import '${path}'`, {}]),
    ),
    files: sheets.map(installed),
  }
}

/**
 * A primitive's file as an item. It may import the primitives beside it (`./name`) and
 * packages, and nothing else: not a file elsewhere, and not an app's own modules.
 */
async function primitive(file: string): Promise<RegistryItem> {
  const source = await Bun.file(`${ROOT}/${file}`).text()
  const imports = [...source.matchAll(/^(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]!)
  const beside = imports.filter((specifier) => specifier.startsWith('./'))
  const stray = imports.filter((specifier) => /^(\.\.|#|@\/)/.test(specifier))
  if (stray.length > 0) throw new Error(`${file} imports from outside the primitives: ${stray.join(', ')}`)
  const packages = imports.filter((specifier) => !specifier.startsWith('.')).map(packageOf)
  const dependencies = sorted(packages)
    .filter((name) => name !== ASSUMED)
    .map(versioned)
  return {
    name: file.replace(/^ui\/|\.tsx?$/g, ''),
    type: 'registry:ui',
    ...(dependencies.length > 0 && { dependencies }),
    registryDependencies: [
      address('lock'),
      ...(file.endsWith('.tsx') ? [address('styles')] : []),
      ...sorted(beside).map((specifier) => address(specifier.slice(2))),
    ],
    files: [installed(file)],
  }
}

/**
 * Writes the lock, the SHA-256 of each of `files` and of its test by their places under the
 * app's src/, and makes it an item with its test. The test reads the files from disk, in Node,
 * so it takes Node's types; the app is assumed to run Vitest.
 */
async function lock(files: string[]): Promise<RegistryItem> {
  const entries = await Promise.all(
    [...files, LOCK_TEST].map(async (file) => {
      const hash = new CryptoHasher('sha256').update(await Bun.file(`${ROOT}/${file}`).bytes()).digest('hex')
      return `  '${placeOf(file)}': '${hash}',`
    }),
  )
  await Bun.write(
    `${ROOT}/${LOCK}`,
    [
      `// Magpie ${version}, written by its build: the SHA-256 of each file it installs, by its place under the app's src/.`,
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
    files: [LOCK, LOCK_TEST].map(installed),
  }
}

const sheets = ['styles/tokens.css', 'styles/base.css', ...(await list('styles/recipes/*.css'))]
const files = (await list('ui/*.{ts,tsx}')).filter((file) => !file.includes('.test.'))
const primitives = await Promise.all(files.map(primitive))
const everything: RegistryItem = {
  name: STYLE,
  type: 'registry:item',
  registryDependencies: ['lock', 'styles', ...primitives.map((item) => item.name)].map(address),
}

const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'magpie',
  homepage: 'https://github.com/i-richardwang/magpie',
  items: [everything, await lock([...sheets, ...files]), await styles(sheets), ...primitives],
}

await Bun.write('registry.json', `${JSON.stringify(registry, null, 2)}\n`)
console.log(`registry.json: ${registry.items.length} items`)
