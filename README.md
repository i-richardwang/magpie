# Magpie

A design system kept as a [shadcn registry](https://ui.shadcn.com/docs/registry): tokens, base
rules, recipes and primitives that an app installs as source files with the shadcn CLI.
Its one style, `laper`, is built on Base UI and Tailwind CSS v4. `docs/design-system.md` is the
standard it follows, and says what belongs here and what stays in an app.

## Installing into an app

The app needs React 19, Tailwind CSS v4, TanStack Router, Vitest with Node's types, and a
`components.json` (`fixture/components.json` is a whole one, reading the registry served
locally). Name the registry in it, at the release the app takes, `vX.Y.Z` for the newest
heading in `CHANGELOG.md`:

```json
{
  "registries": {
    "@magpie": {
      "url": "https://raw.githubusercontent.com/i-richardwang/magpie/vX.Y.Z/public/r/{name}.json",
      "headers": { "Authorization": "Bearer ${MAGPIE_TOKEN}" }
    }
  }
}
```

The repository is private, so the CLI reads it with a token that can read it:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper     # everything
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/button    # one primitive and what it needs
```

Every file lands as it is written here: the stylesheets in `src/styles/`, the primitives in
`src/components/ui/`. The packages they import are installed, and the app's stylesheet gains
the `@import` lines. `src/components/ui/index.ts`, if the app keeps one to export what it uses,
is the app's own.

The primitives speak English. An app sets its own words, and how it explains a failure, once
around itself:

```tsx
<UiProvider labels={CHINESE} explain={(error) => (error instanceof AppError ? error.message : undefined)}>
```

## Updating an app

An app takes a release by naming its tag in `components.json`, then installing again. A tag's
files never change, so every install from it is the same.

Installed files belong to Magpie: an app does not edit them, and an update replaces them.
What an app needs that a primitive lacks is added here, then installed. Every install brings
the lock, `src/components/ui/magpie-lock.ts`, the SHA-256 of each file Magpie wrote, and
`magpie.test.ts` beside it, which the app's Vitest runs in Node: it fails on an installed file
that was edited and on any other file in `src/components/ui/` or `src/styles/` but the app's
`index.ts`.

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --dry-run     # which files would change
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --diff        # how
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --overwrite   # take them
```

The CLI writes the app's stylesheet back without its last newline, which the app's formatter
puts back, and adds a stylesheet a release brings (a typeface) after the others: move it beside
its kind.

## Working on Magpie

```
registry/laper/styles/   tokens.css, base.css and recipes/*.css
registry/laper/ui/       the primitives, a file to each family and an item to each file, and their tests
registry/laper/lock/     the lock the build writes, and the test an app runs against it
scripts/registry.ts      writes registry.json and the lock from the sources
public/r/                what the CLI reads, built from registry.json
fixture/                 an app before it installs Magpie: Vite, React and a registered TanStack Router
scripts/fixture.ts       installs public/r into a copy of the fixture and checks it there
```

```sh
bun run build       # registry.json, the lock and public/r, after any change to the sources
bun run typecheck
bun run test
bun run check       # Biome; `bun run format` to fix
bun run fixture     # installed into an app, it type-checks, holds to its lock and builds
```

A primitive imports the primitives beside it and packages, nothing of an app's; the build
refuses one that does. Commit `registry.json`, the lock and `public/r` with the change that
moved them: CI builds again and fails where they differ. Base UI is pinned to the version the
primitives are tested on, and an app installs that version with them.

## Releasing

A release is a tag on `main`, `v` and the version `package.json` names, and an entry in
`CHANGELOG.md` saying what an app gains and what it must change. The version is in the lock's
first line, so an app can see which release it holds. While Magpie is 0.x, a minor release may
ask an app to change its code; a patch never does.

1. Set `version` in `package.json`, `bun run build`, and add the entry, in the change that
   makes the release.
2. Once it is merged, tag `main` and push the tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.
   CI fails a tag that does not match `package.json`.
