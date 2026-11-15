import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, test } from 'vitest'

import { LOCK } from './magpie-lock'

// src/components/ui and src/styles hold what Magpie installed, as it installed it. An app does
// not edit them: what it needs that they lack is added to Magpie, and taken by installing
// again. Each file there is held to the hash Magpie's build wrote for it (LOCK), so an edit by
// hand fails here, before an install overwrites it, and so does a file Magpie did not write.
// The files are read from disk, byte for byte, so the test runs in Node.

interface Folder {
  /** The folder's place under src/, as the lock names it. */
  place: string
  path: string
  /** What is in it but not held to the lock: the app's list of what it uses, and the lock itself. */
  unlocked: string[]
}

const FOLDERS: Folder[] = [
  {
    place: 'components/ui',
    path: fileURLToPath(new URL('./', import.meta.url)),
    unlocked: ['index.ts', 'magpie-lock.ts'],
  },
  { place: 'styles', path: fileURLToPath(new URL('../../styles/', import.meta.url)), unlocked: [] },
]

const sha256 = async (path: string) =>
  createHash('sha256')
    .update(await readFile(path))
    .digest('hex')

/** Each file in the folder, at any depth, by its place under src/, with its SHA-256. Hidden files are the system's. */
async function hashes({ place, path, unlocked }: Folder) {
  const names = (await readdir(path, { recursive: true, withFileTypes: true }))
    .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
    .map((entry) => relative(path, join(entry.parentPath, entry.name)).replaceAll(sep, '/'))
    .filter((name) => !unlocked.includes(name))
  return Promise.all(names.map(async (name) => [`${place}/${name}`, await sha256(join(path, name))] as const))
}

const installed = (await Promise.all(FOLDERS.map(hashes))).flat()

describe('what Magpie installed', () => {
  test('is found where it was installed', () => {
    expect(installed).not.toHaveLength(0)
  })

  test.each(installed)('%s is as Magpie wrote it', (place, hash) => {
    expect(LOCK[place], `${place} is not Magpie's: the app's own files live outside its folders`).toBeDefined()
    expect(hash, `${place} was edited: change it in Magpie, then install it again`).toBe(LOCK[place])
  })
})
