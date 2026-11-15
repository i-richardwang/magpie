// Installs what Magpie builds into an app that has none of it yet (fixture/), as an app does:
// with the shadcn CLI Magpie is built with, from public/r served where the fixture's
// components.json looks for it. Then the app is checked with it: it type-checks under an app's
// settings and its registered router, Magpie's lock holds what was written, and it builds.
// The app is a copy in a temporary folder, removed afterwards.

import { cp, mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { $ } from 'bun'

/** Where the fixture's components.json looks for the registry. */
const PORT = 4873
const PUBLIC = resolve('public')
const SHADCN = resolve('node_modules/.bin/shadcn')

const registry = Bun.serve({
  port: PORT,
  async fetch(request) {
    const file = Bun.file(join(PUBLIC, new URL(request.url).pathname))
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 })
  },
})

const app = await mkdtemp(join(tmpdir(), 'magpie-fixture-'))
try {
  await cp('fixture', app, { recursive: true })
  await $`bun install --silent`.cwd(app)
  await $`${SHADCN} add @magpie/laper --yes`.cwd(app)
  await $`bun run typecheck`.cwd(app)
  await $`bun run test`.cwd(app)
  await $`bun run build --logLevel warn`.cwd(app)
} finally {
  await registry.stop()
  await rm(app, { recursive: true, force: true })
}
