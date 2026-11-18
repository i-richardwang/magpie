import { $, CryptoHasher, Glob } from 'bun'

import { STYLES } from '../styles'

// Builds what apps install, from the sources, so an item's files and dependencies are what its
// code says and never a list kept by hand.
//
// registry/ is laid out as it lands under an app's src/ (PLACES): ui/contract, what every
// style promises an app, ui/<style>, a style's primitives, styles/contract, the role tokens'
// names, and styles/<style>, a style's stylesheets. A style is a registry of its own,
// public/r/<style>, named for it (`@magpie-laper`), so an app may install more than one, and
// the items carry no style in their names: each file of a style's primitives is an item named
// after it, each file of the contract an item named `contract-` and its name, the style's
// stylesheets are one item (`styles`), and `all` brings all of it. An item depends on every file
// it imports and every package it imports, and one that draws (a .tsx) on the stylesheets.
//
// Every file lands in the app as it is written here: shadcn rewrites a `registry:ui` file on
// its way in, down to dropping the comment that opens it, but writes a `registry:file` as it
// comes. So what an app holds can be held to what was built: a style's lock, which every item
// brings, is the SHA-256 of each file by its place, and the test with it fails on a file that
// differs.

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
/** The contract's role tokens (docs/contract.md), declared as names alone, which every style's sheets give values. */
const ROLES = `styles/${CONTRACT}/roles.css`
/** The root a style draws, which its sheets set nothing outside of. */
const rootOf = (style: string) => `:root[data-style='${style}']`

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

/** An item as another item of `style`'s registry names it. */
const address = (style: string, name: string) => `@magpie-${style}/${name}`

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
async function primitive(style: string, file: string): Promise<RegistryItem> {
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
      address(style, 'lock'),
      // A style's component is drawn by its sheets; the contract's draw nothing of their own.
      ...(file.endsWith('.tsx') && !file.startsWith(`ui/${CONTRACT}/`) ? [address(style, 'styles')] : []),
      ...sorted(relative.map((specifier) => importedItem(file, specifier))).map((name) => address(style, name)),
    ],
    files: [installed(file)],
  }
}

/** A sheet as it is read for what it sets: without its comments. */
const read = async (sheet: string) => (await Bun.file(`registry/${sheet}`).text()).replace(/\/\*[\s\S]*?\*\//g, '')

/** A block of a sheet, by the preludes that open it and every block around it, outermost first. */
type Block = string[]

/** A custom property a sheet sets, with its value and the block it is set in. */
interface Declaration {
  name: string
  value: string
  block: Block
}

/** Every block of a sheet and every custom property it sets, read through the sheet's nesting. */
function parse(text: string) {
  const blocks: Block[] = []
  const declarations: Declaration[] = []
  const open: string[] = []
  let start = 0
  for (const [at, char] of [...text].entries()) {
    if (char === '{') {
      open.push(text.slice(start, at).trim())
      blocks.push([...open])
    } else if (char === ';' || char === '}') {
      const declaration = /^(--[\w-]+)\s*:\s*([\s\S]*)$/.exec(text.slice(start, at).trim())
      if (declaration) declarations.push({ name: declaration[1]!, value: declaration[2]!.trim(), block: [...open] })
      if (char === '}') open.pop()
    } else continue
    start = at + 1
  }
  return { blocks, declarations }
}

/** The names a sheet declares to Tailwind, in its `@theme` blocks. */
const declared = (text: string) =>
  parse(text)
    .declarations.filter(({ block }) => block[0]?.startsWith('@theme'))
    .map(({ name }) => name)

/** The words Tailwind's utilities keep for values of their own (`rounded-full`, `shadow-none`), which a token named so would take from every style. */
const FIXED = /-(full|none|auto|px|screen|inherit|current|transparent|initial|linear)$/

/** A prelude naming the root: `:root` (another style's too) or `html`. */
const ROOT = /(^|[\s,>+~(])html\b|:root/

/**
 * What a style's sheets may hold, so that two styles' sheets share one document: a theme name
 * declared alone, at the top of a sheet (`@theme inline reference { --x: var(--x); }`), and
 * named for none of Tailwind's own values; a rule on the root written on the style's root;
 * and every theme name (`names`) set there and nowhere else.
 */
function scoped(style: string, sheet: string, text: string, names: Set<string>) {
  const root = rootOf(style)
  const { blocks, declarations } = parse(text)
  for (const block of blocks) {
    const theme = block.some((prelude) => prelude.startsWith('@theme'))
    if (theme && (block.length > 1 || block[0] !== '@theme inline reference'))
      throw new Error(`${sheet}: ${block.join(' > ')} sets values for the whole page; a style declares names alone`)
    if (block.some((prelude) => ROOT.test(prelude.replaceAll(root, ''))))
      throw new Error(`${sheet}: a rule on the root is written on ${root}`)
  }
  for (const { name, value, block } of declarations) {
    if (block[0] === '@theme inline reference') {
      if (value !== `var(${name})`)
        throw new Error(`${sheet}: ${name} is given a value in @theme; it is set on ${root}`)
      if (FIXED.test(name)) throw new Error(`${sheet}: ${name} would take Tailwind's own value from every style`)
    } else if (names.has(name) && !block.some((prelude) => prelude.includes(root)))
      throw new Error(`${sheet}: ${name} is set outside ${root}`)
  }
}

/**
 * A style's stylesheets as one item: the lines an app's stylesheet gains, the contract's roles
 * and then the style's entry, which names every other sheet of the style, so none is left out
 * of the order, and the packages its typefaces come from. Every name the sheets and the roles
 * declare is given a value on the style's root.
 */
async function styles(style: string, sheets: string[]): Promise<RegistryItem> {
  const entry = entryOf(style)
  const own = sheets.filter((sheet) => sheet !== ROLES)
  const texts = await Promise.all(own.map(read))
  const names = new Set([roles, ...texts].flatMap(declared))
  for (const [index, sheet] of own.entries()) scoped(style, sheet, texts[index]!, names)
  const set = new Set(
    texts.flatMap((text) =>
      parse(text)
        .declarations.filter(({ block }) => block.some((prelude) => prelude.includes(rootOf(style))))
        .map(({ name }) => name),
    ),
  )
  const unset = sorted(names).filter((name) => !set.has(name))
  if (unset.length > 0) throw new Error(`${style} gives no value to ${unset.join(', ')}`)
  const imports = [...(await Bun.file(`registry/${entry}`).text()).matchAll(/^@import\s+'([^']+)'/gm)].map(
    (match) => match[1]!,
  )
  const outside = imports.filter((path) => path.startsWith('../'))
  if (outside.length > 0)
    throw new Error(
      `${entry} imports ${outside.join(', ')}: the contract's roles are the app's, imported once before every style`,
    )
  const named = new Set(
    imports.filter((path) => path.startsWith('./')).map((path) => `styles/${style}/${path.slice(2)}`),
  )
  const unnamed = own.filter((sheet) => sheet !== entry && !named.has(sheet))
  if (unnamed.length > 0) throw new Error(`${entry} does not import ${unnamed.join(', ')}`)
  const fonts = sorted(imports.filter((path) => !path.startsWith('.')).map(packageOf))
  return {
    name: 'styles',
    type: 'registry:item',
    ...(fonts.length > 0 && { dependencies: fonts }),
    registryDependencies: [address(style, 'lock')],
    css: { [`@import './${placeOf(ROLES)}'`]: {}, [`@import './${placeOf(entry)}'`]: {} },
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
const roles = await read(ROLES)
const styleNames = sorted((await list('ui/*/*.{ts,tsx}')).map((file) => file.split('/')[1]!)).filter(
  (folder) => folder !== CONTRACT,
)

/** What shadcn builds a registry from, which it takes only by this name, here: written for each style in turn, and removed once built. */
const MANIFEST = 'registry.json'

/** A style folder outside the style table (styles.ts) would be held to nothing, and an entry with no folder built from nothing. */
const listed = sorted(Object.keys(STYLES))
if (listed.join() !== styleNames.join())
  throw new Error(`styles.ts lists ${listed.join(', ')}, and registry/ui has the styles ${styleNames.join(', ')}`)

/**
 * Where each style keeps each of the contract's components: the file of its own that exports
 * what styles.ts gives for it. An app switches by its index naming another style's folder and
 * nothing else (`./laper/shell` becomes `./wren/shell`), so every style keeps a component in a
 * file of the same name.
 */
const homes = new Map<string, string>()
for (const style of styleNames) {
  const given = Object.entries(STYLES[style as keyof typeof STYLES])
  const modules = await Promise.all(
    (await list(`ui/${style}/*.tsx`))
      .filter(isSource)
      .map(async (file) => ({ file, exports: (await import(`../registry/${file}`)) as Record<string, unknown> })),
  )
  for (const [name, component] of given) {
    const home = modules.find(({ exports }) => exports[name] === component)
    if (!home) throw new Error(`${style} gives ${name}, which no file of its own exports by that name`)
    const file = home.file.split('/').at(-1)!
    const other = homes.get(name)
    if (other && other !== file) throw new Error(`${name} is in ${other} of one style and ${file} of ${style}`)
    homes.set(name, file)
  }
}

/**
 * What a sheet names for the whole document, whichever root it draws: a utility, a variant, a
 * keyframe, a registered property. Two styles' sheets in one build would each define it their
 * own way, so no two styles name the same one.
 */
const GLOBAL_NAME = /@(utility|custom-variant|keyframes|property)\s+([\w-]+)/g
const namedBy = new Map<string, string>()
for (const style of styleNames) {
  const sheets = await list(`styles/${style}/**/*.css`)
  for (const text of await Promise.all(sheets.map(read))) {
    for (const [, kind, name] of text.matchAll(GLOBAL_NAME)) {
      const key = `@${kind} ${name}`
      const other = namedBy.get(key)
      if (other && other !== style) throw new Error(`${other} and ${style} both define ${key}`)
      namedBy.set(key, style)
    }
  }
}

await $`rm -rf ${OUTPUT}`
try {
  for (const style of styleNames) {
    const sheets = [ROLES, ...(await list(`styles/${style}/**/*.css`))]
    const files = (await list(`ui/${style}/*.{ts,tsx}`)).filter(isSource)
    const item = (file: string) => primitive(style, file)
    const items: RegistryItem[] = [
      await lock(style, [...sheets, ...contract, ...files]),
      await styles(style, sheets),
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
