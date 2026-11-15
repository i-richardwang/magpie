import { Glob } from 'bun'

// Writes registry.json from the sources, so an item's files and dependencies are what its
// code says and never a list kept by hand. A style's stylesheets are one item (`styles`),
// each primitive is an item named after its file, and the style's own name is an item that
// brings all of it. A primitive depends on the stylesheets, on every primitive it imports,
// and on every package it imports.

const NAMESPACE = '@magpie'
/** The one style there is. Its items carry no style in their names while it is the only one. */
const STYLE = 'laper'
const ROOT = `registry/${STYLE}`

/** Laper's typefaces, served from the app: Montserrat in Laper's static weights, Noto Sans SC for Chinese. */
const FONTS = ['@fontsource/montserrat', '@fontsource/noto-sans-sc']
const WEIGHTS = [300, 400, 500, 600, 700]

/** What every app that installs a primitive already has. */
const ASSUMED = new Set(['react', 'react-dom'])

interface RegistryFile {
  path: string
  type: 'registry:ui' | 'registry:file'
  target?: string
}

interface RegistryItem {
  name: string
  type: 'registry:ui' | 'registry:item'
  dependencies?: string[]
  registryDependencies?: string[]
  css?: Record<string, object>
  files?: RegistryFile[]
}

const sorted = (values: Iterable<string>) => [...new Set(values)].sort()

async function list(pattern: string) {
  return sorted(await Array.fromAsync(new Glob(pattern).scan(ROOT)))
}

/** `@scope/name/deep` and `name/deep` are both imports of a package: its name is what is installed. */
const packageOf = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

/** The stylesheets: the tokens, then the base rules that correct them, then the recipes, which stand apart. */
async function styles(): Promise<RegistryItem> {
  const recipes = await list('styles/recipes/*.css')
  const sheets = ['styles/tokens.css', 'styles/base.css', ...recipes]
  const fonts = FONTS.flatMap((font) => WEIGHTS.map((weight) => `${font}/${weight}.css`))
  return {
    name: 'styles',
    type: 'registry:item',
    dependencies: FONTS,
    css: Object.fromEntries(
      [...fonts, ...sheets.map((sheet) => `./${sheet}`)].map((path) => [`@import '${path}'`, {}]),
    ),
    files: sheets.map((sheet) => ({ path: `${ROOT}/${sheet}`, type: 'registry:file', target: `~/src/${sheet}` })),
  }
}

/** A primitive: its file, the primitives it imports and the packages it imports. */
async function primitive(file: string): Promise<RegistryItem> {
  const source = await Bun.file(`${ROOT}/${file}`).text()
  const imports = [...source.matchAll(/^(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]/gm)].map((match) => match[1]!)
  const outside = imports.filter((specifier) => !specifier.startsWith('.'))
  const stray = outside.filter((specifier) => specifier.startsWith('#') || specifier.startsWith('@/'))
  if (stray.length > 0) throw new Error(`${file} imports from an app: ${stray.join(', ')}`)
  const local = imports.filter((specifier) => specifier.startsWith('./')).map((specifier) => specifier.slice(2))
  const packages = sorted(outside.map(packageOf)).filter((name) => !ASSUMED.has(name))
  return {
    name: file.replace(/^ui\/|\.tsx?$/g, ''),
    type: 'registry:ui',
    ...(packages.length > 0 && { dependencies: packages }),
    registryDependencies: [`${NAMESPACE}/styles`, ...sorted(local).map((name) => `${NAMESPACE}/${name}`)],
    files: [{ path: `${ROOT}/${file}`, type: 'registry:ui' }],
  }
}

const files = (await list('ui/*.{ts,tsx}')).filter((file) => !file.includes('.test.'))
const primitives = await Promise.all(files.map(primitive))
const everything: RegistryItem = {
  name: STYLE,
  type: 'registry:item',
  registryDependencies: primitives.map((item) => `${NAMESPACE}/${item.name}`),
}

const registry = {
  $schema: 'https://ui.shadcn.com/schema/registry.json',
  name: 'magpie',
  homepage: 'https://github.com/i-richardwang/magpie',
  items: [everything, await styles(), ...primitives],
}

await Bun.write('registry.json', `${JSON.stringify(registry, null, 2)}\n`)
console.log(`registry.json: ${registry.items.length} items`)
