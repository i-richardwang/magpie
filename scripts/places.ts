// Where what Magpie builds lands in an app, read by the build (registry.ts) that puts it there and
// by the fixture (fixture.ts) that checks it there.

export const CONTRACT = 'contract'

/** Where each folder of registry/ lands under the app's src/. */
const PLACES: Record<string, string> = { ui: 'components/ui', styles: 'styles', lock: 'components/ui' }

/**
 * A file of registry/ (`ui/laper/button.tsx`) by its place under the app's src/
 * (`components/ui/laper/button.tsx`).
 */
export const placeOf = (file: string) => file.replace(/^[^/]+/, (folder) => PLACES[folder]!)

/**
 * The contract's role tokens (docs/contract.md), declared as names alone, which every style's
 * sheets give values.
 */
export const ROLES = `styles/${CONTRACT}/roles.css`

/** A style's stylesheets start from one, which imports its typefaces and the others in order. */
export const entryOf = (style: string) => `styles/${style}/index.css`

/** The line an install adds to the app's stylesheet for a sheet of registry/. */
export const importOf = (sheet: string) => `./${placeOf(sheet)}`

/** A style's registry, as shadcn names it (`magpie-laper`), scoped with `@` in components.json. */
export const registryOf = (style: string) => `magpie-${style}`
