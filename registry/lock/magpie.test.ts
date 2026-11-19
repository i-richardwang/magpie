import { createHash } from 'node:crypto'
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

interface Folder {
  /** The folder's place under src/, as the locks name it. */
  place: string
  path: string
  /** Whether a file in it, named from the folder, is the app's own or a lock, and so held to none. */
  unlocked: (name: string) => boolean
}

/** Where the components are installed: each style's folder, the contract's, and the app's index. */
const UI = fileURLToPath(new URL('./', import.meta.url))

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

/** Each file of the folder that is held to a lock, by its place under src/, with its SHA-256. */
async function hashes({ place, path, unlocked }: Folder) {
  const names = (await files(path)).filter((name) => !unlocked(name))
  return Promise.all(names.map(async (name) => [`${place}/${name}`, await sha256(join(path, name))] as const))
}

/** The styles installed: the folders beside this test that hold a lock. */
const styles = (await files(UI))
  .filter((name) => name.endsWith(`/${LOCK_FILE}`))
  .map((name) => name.slice(0, -LOCK_FILE.length - 1))

/** The app's own files among the components: its index and, where its viewer chooses the style, its list for each. */
const APP_OWN = new Set(['index.ts', ...styles.map((style) => `index.${style}.ts`)])

const FOLDERS: Folder[] = [
  {
    place: 'components/ui',
    path: UI,
    unlocked: (name) => APP_OWN.has(name) || name.endsWith(`/${LOCK_FILE}`),
  },
  { place: 'styles', path: fileURLToPath(new URL('../../styles/', import.meta.url)), unlocked: () => false },
]

/** Each installed style's lock: the release it is of, and the SHA-256 of each file it wrote. */
const locks: { VERSION: string; LOCK: Record<string, string> }[] = await Promise.all(
  styles.map((style) => import(`./${style}/magpie-lock.ts`)),
)

/** What every installed style wrote, together: styles of one release agree on what they share. */
const LOCK: Record<string, string> = Object.assign({}, ...locks.map((lock) => lock.LOCK))

const installed = (await Promise.all(FOLDERS.map(hashes))).flat()

describe('what Magpie installed', () => {
  test('is found where it was installed', () => {
    expect(styles).not.toHaveLength(0)
    expect(installed).not.toHaveLength(0)
  })

  test('is of one release', () => {
    const releases = [...new Set(locks.map((lock) => lock.VERSION))]
    expect(releases, 'the styles installed are of different releases: install each from one tag').toHaveLength(1)
  })

  test.each(installed)('%s is as Magpie wrote it', (place, hash) => {
    expect(LOCK[place], `${place} is not Magpie's: the app's own files live outside its folders`).toBeDefined()
    expect(hash, `${place} was edited: change it in Magpie, then install it again`).toBe(LOCK[place])
  })
})
