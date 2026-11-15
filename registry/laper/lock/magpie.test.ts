import { createHash } from 'node:crypto'
import { readdir, readFile } from 'node:fs/promises'
import { describe, expect, test } from 'vitest'

import { LOCK } from './magpie-lock'

// src/components/ui and src/styles hold what Magpie installed, as it installed it. An app does
// not edit them: what it needs that they lack is added to Magpie, and taken by installing
// again. Each file there is held to the hash Magpie's build wrote for it (LOCK), so an edit by
// hand fails here, before an install overwrites it. index.ts, the app's list of what it uses,
// is the one file there that is the app's own. The files are read from disk, byte for byte, so
// the test runs in Node.

interface Folder {
  /** The folder's place under src/, as the lock names it. */
  place: string
  url: URL
  /** The files of it that are Magpie's. */
  holds: (name: string) => boolean
}

const OWN = ['index.ts', 'magpie.test.ts', 'magpie-lock.ts']
const FOLDERS: Folder[] = [
  {
    place: 'components/ui',
    url: new URL('./', import.meta.url),
    holds: (name) => /^[^/]+\.tsx?$/.test(name) && !OWN.includes(name),
  },
  { place: 'styles', url: new URL('../../styles/', import.meta.url), holds: (name) => name.endsWith('.css') },
]

const sha256 = async (url: URL) =>
  createHash('sha256')
    .update(await readFile(url))
    .digest('hex')

/** Each of the folder's files by its place under src/, with its SHA-256. */
async function hashes({ place, url, holds }: Folder) {
  const names = (await readdir(url, { recursive: true })).filter(holds)
  return Promise.all(names.map(async (name) => [`${place}/${name}`, await sha256(new URL(name, url))] as const))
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
