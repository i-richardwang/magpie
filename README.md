# Magpie

A design system kept as a [shadcn registry](https://ui.shadcn.com/docs/registry): tokens, base
rules, recipes and primitives that an app installs as source files with the shadcn CLI.
Its one style, `laper`, is built on Base UI and Tailwind CSS v4. `docs/design-system.md` is the
standard it follows, and says what belongs here and what stays in an app.

## Installing into an app

The app needs React 19, Tailwind CSS v4, TanStack Router, Vitest with Node's types, and a
`components.json`. Name the registry in it:

```json
{
  "registries": {
    "@magpie": {
      "url": "https://raw.githubusercontent.com/i-richardwang/magpie/main/public/r/{name}.json",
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

## Working on Magpie

```
registry/laper/styles/   tokens.css, base.css and recipes/*.css
registry/laper/ui/       the primitives, a file to each family and an item to each file, and their tests
registry/laper/lock/     the lock the build writes, and the test an app runs against it
scripts/registry.ts      writes registry.json and the lock from the sources
public/r/                what the CLI reads, built from registry.json
```

```sh
bun run build       # registry.json, the lock and public/r, after any change to the sources
bun run typecheck
bun run test
bun run check       # Biome; `bun run format` to fix
```

A primitive imports the primitives beside it and packages, nothing of an app's; the build
refuses one that does. Commit `registry.json`, the lock and `public/r` with the change that
moved them: CI builds again and fails where they differ. Base UI is pinned to the version the
primitives are tested on, and an app installs that version with them.
