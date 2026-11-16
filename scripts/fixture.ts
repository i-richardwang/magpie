// Installs what Magpie builds into an app that has none of it yet (fixture/), as an app does:
// with the shadcn CLI Magpie is built with, from public/r served where the fixture's
// components.json looks for it. Then the app is checked with it: it type-checks under an app's
// settings and its registered router, Magpie's lock holds what was written, and it builds.
//
// This is done once for each style. The fixture is written on one of them (WRITTEN_ON), and
// for another is switched as an app switches: the registry it installs from and the style its
// own index names, and nothing of its pages, which keep to the contract. What it has for one
// style alone (src/own/<style>.tsx) goes only with that style.
//
// Each app is a copy in a temporary folder, removed afterwards.

import { cp, mkdtemp, readdir, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { $ } from 'bun'

/** Where the fixture's components.json looks for the registry. */
const PORT = 4873
const PUBLIC = resolve('public')
const SHADCN = resolve('node_modules/.bin/shadcn')

/** The style the fixture names, in the two files that name one. */
const WRITTEN_ON = 'laper'
const NAMES_STYLE = [
  { file: 'components.json', names: (style: string) => `/r/${style}/` },
  { file: 'src/components/ui/index.ts', names: (style: string) => `'./${style}/` },
]

/** A copy of the fixture, switched to `style`. */
async function appOn(style: string) {
  const app = await mkdtemp(join(tmpdir(), `magpie-fixture-${style}-`))
  await cp('fixture', app, { recursive: true })
  for (const { file, names } of NAMES_STYLE) {
    const path = join(app, file)
    await Bun.write(path, (await Bun.file(path).text()).replaceAll(names(WRITTEN_ON), names(style)))
  }
  for (const own of await readdir(join(app, 'src/own'))) {
    if (own !== `${style}.tsx`) await rm(join(app, 'src/own', own))
  }
  return app
}

const registry = Bun.serve({
  port: PORT,
  async fetch(request) {
    const file = Bun.file(join(PUBLIC, new URL(request.url).pathname))
    return (await file.exists()) ? new Response(file) : new Response(null, { status: 404 })
  },
})

try {
  for (const style of (await readdir(join(PUBLIC, 'r'))).sort()) {
    const app = await appOn(style)
    try {
      await $`bun install --silent`.cwd(app)
      await $`${SHADCN} add @magpie/all --yes`.cwd(app)
      await $`bun run typecheck`.cwd(app)
      await $`bun run test`.cwd(app)
      await $`bun run build --logLevel warn`.cwd(app)
      console.log(`${style}: installed, type-checked, held to its lock and built`)
    } finally {
      await rm(app, { recursive: true, force: true })
    }
  }
} finally {
  await registry.stop()
}
