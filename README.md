# Magpie

A design system kept as a [shadcn registry](https://ui.shadcn.com/docs/registry): tokens, base
rules, recipes and primitives that an app installs as source files with the shadcn CLI.
Its one style, `laper`, is built on Base UI and Tailwind CSS v4. `docs/design-system.md` is the
standard it follows, and says what belongs here and what stays in an app.

## Installing into an app

The app needs React 19, Tailwind CSS v4, TanStack Router and a `components.json`. Name the
registry in it:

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

The stylesheets land in `src/styles/`, the primitives in the `ui` alias, the packages they
import are installed, and the app's stylesheet gains the `@import` lines.

The primitives speak English. An app sets its own words, and how it explains a failure, once
around itself:

```tsx
<UiProvider labels={CHINESE} explain={(error) => (error instanceof AppError ? error.message : undefined)}>
```

## Updating an app

Installed files belong to Magpie: an app does not edit them, and an update replaces them.
What an app needs that a primitive lacks is added here, then installed.

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --dry-run     # which files would change
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --diff        # how
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --overwrite   # take them
```

## Working on Magpie

```
registry/laper/styles/   tokens.css, base.css and recipes/*.css
registry/laper/ui/       the primitives, a file to each family and an item to each file, and their tests
scripts/registry.ts      writes registry.json from the sources
public/r/                what the CLI reads, built from registry.json
```

```sh
bun run build       # registry.json and public/r, after any change to the sources
bun run typecheck
bun run test
bun run check       # Biome; `bun run format` to fix
```

A primitive imports the primitives beside it and packages, nothing of an app's; the build
refuses one that does. Commit `registry.json` and `public/r` with the change that moved them:
CI builds again and fails where they differ. Base UI is pinned to the version the primitives
are tested on, and an app installs that version with them.
