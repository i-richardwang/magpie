import { createHash } from 'node:crypto'
import { statSync } from 'node:fs'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

// src/components/ui and src/styles hold what Magpie installed, as it installed it. An app does
// not edit them: what it needs that they lack is added to Magpie, and taken by installing
// again. Each style installed brings its lock, the hash Magpie's build wrote for each of its
// files (ui/<style>/magpie-lock.ts), and each file here is held to them, so an edit by hand
// fails here, before an install overwrites it, and so does a file Magpie did not write. The
// files are read from disk, byte for byte, so the test runs in Node.

/** The lock a style brings, in its folder. */
const LOCK_FILE = 'magpie-lock.ts'

/** The app's src/ directory. The locks name files relative to it. */
const src = fileURLToPath(new URL('../../', import.meta.url))

/** Each file in the folder, at any depth, named from it. Hidden files are the system's. */
async function files(path: string) {
  return (await readdir(path, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(path, join(entry.parentPath, entry.name)).replaceAll(sep, '/'))
}

const sha256 = async (path: string) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex')

const components = await files(join(src, 'components/ui'))
const styles = components
  .filter((name) => name.endsWith(`/${LOCK_FILE}`))
  .map((name) => name.slice(0, -LOCK_FILE.length - 1))
const appOwn = new Set(['index.ts', ...styles.map((style) => `index.${style}.ts`)])

// A contract-only install can consist entirely of components/ui files.
const sheets = join(src, 'styles')
const stylesheets = statSync(sheets, { throwIfNoEntry: false }) ? await files(sheets) : []
const installed = [
  ...components
    .filter((name) => !appOwn.has(name) && !name.endsWith(`/${LOCK_FILE}`))
    .map((name) => `components/ui/${name}`),
  ...stylesheets.map((name) => `styles/${name}`),
]

/** Each installed style's lock: the release it is of, and the SHA-256 of each file it wrote. */
const locks: { VERSION: string; LOCK: Record<string, string> }[] = await Promise.all(
  styles.map((style) => import(`./${style}/magpie-lock.ts`)),
)

/** What every installed style wrote, together: styles of one release agree on what they share. */
const LOCK: Record<string, string> = Object.assign({}, ...locks.map((lock) => lock.LOCK))

describe('what Magpie installed', () => {
  test('is found where it was installed', () => {
    expect(styles).not.toHaveLength(0)
    expect(installed).not.toHaveLength(0)
  })

  test('is of one release', () => {
    const releases = [...new Set(locks.map((lock) => lock.VERSION))]
    expect(releases, 'the styles installed are of different releases: install each from one tag').toHaveLength(1)
  })

  test.each(installed)('%s is as Magpie wrote it', async (place) => {
    expect(LOCK[place], `${place} is not Magpie's: the app's own files live outside its folders`).toBeDefined()
    expect(await sha256(join(src, place)), `${place} was edited: change it in Magpie, then install it again`).toBe(
      LOCK[place],
    )
  })
})
