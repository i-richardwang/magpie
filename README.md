# Magpie

A design system kept as [shadcn registries](https://ui.shadcn.com/docs/registry): tokens, base
rules and primitives that an app installs as source files with the shadcn CLI, built on Base
UI and Tailwind CSS v4.

It holds more than one style, each a registry of its own, and a contract they all keep: for
every component the styles share, one name, one set of props and one behaviour. An app is
written against the contract, so its pages are drawn by whichever style it installs.
`docs/contract.md` says what the contract is, what belongs here and what stays in an app.

| Style | What it is |
|---|---|
| `laper` | A 1:1 copy of Laper's logged-in app (`docs/laper.md` is its standard) |
| `wren` | A quiet, neutral style: a near-black brand, system typefaces, springs under a press, drawing every component of the contract (`docs/wren.md` is its standard) |

## Installing into an app

The app needs React 19, Tailwind CSS v4, Vitest with Node's types, and a `components.json`
(`fixture/components.json` is a whole one, reading the registry served locally). Name the
registry in the `components.json`, by the style that draws the app and the release it takes,
`vX.Y.Z` for the newest heading in `CHANGELOG.md`:

```json
{
  "registries": {
    "@magpie-laper": {
      "url": "https://raw.githubusercontent.com/i-richardwang/magpie/vX.Y.Z/public/r/laper/{name}.json",
      "headers": { "Authorization": "Bearer ${MAGPIE_TOKEN}" }
    }
  }
}
```

The repository is private, so the CLI reads it with a token that can read it:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all       # everything the style has
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/button    # one primitive and what it needs
```

Every file lands as it is written here: the style's stylesheets in `src/styles/<style>/`, its
primitives in `src/components/ui/<style>/`, and what they keep of the contract in
`src/components/ui/contract/` and `src/styles/contract/`. The packages they import are
installed, and the app's stylesheet gains two lines after Tailwind's: the contract's role
names, `@import './styles/contract/roles.css'`, and the style's sheet,
`@import './styles/<style>/index.css'`. The app's root names the style, which draws nothing
outside it:

```html
<html lang="en" data-style="laper">
```

The app keeps one file of its own there, `src/components/ui/index.ts`: the list of what it
uses, each from the style's folder. Its pages import from it, never from a style's folder:

```ts
export { CHINESE } from './contract/labels-zh'
export { Button } from './laper/button'
export { UiProvider } from './laper/provider'
```

The primitives speak English. An app sets its own words, and how it explains a failure, once
around itself:

```tsx
<UiProvider labels={CHINESE} explain={(error) => (error instanceof AppError ? error.message : undefined)}>
```

## Switching style

An app names its style in four places: the registry in `components.json`, the folder in its
`index.ts`, the `@import` line in its stylesheet and `data-style` on its root. To be drawn by
another it changes the first two and the last, removes the third along with the old style's
folders, and installs again. The type-checker then names every place the app used what only
the old style has; what keeps to the contract is drawn as it stands, its own pages too, where
they are styled with the contract's role tokens.

Every style can also be installed into one app, each registry named in `components.json`, and
their sheets built together; the root's `data-style` says whose sheets draw the page, and the
index whose components. Such an app can let its viewer choose as it runs: it writes its index's
list for each style (`index.laper.ts`, `index.wren.ts`) and its index loads the one chosen with
`loadStyle`, as "Choosing as it runs" in `docs/contract.md` shows.

## Updating an app

An app takes a release by naming its tag in `components.json`, then installing again. A tag's
files never change, so every install from it is the same.

Installed files belong to Magpie: an app does not edit them, and an update replaces them.
What an app needs that a primitive lacks is added here, then installed. Every install brings
the style's lock, `src/components/ui/<style>/magpie-lock.ts`, the SHA-256 of each file Magpie
wrote, and `src/components/ui/magpie.test.ts`, which the app's Vitest runs in Node: it fails on
an installed file that was edited and on any other file in `src/components/ui/` or
`src/styles/` but the app's `index.ts`, and its list for each style (`index.<style>.ts`) where
it lets its viewer choose.

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all --dry-run     # which files would change
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all --diff        # how
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie-laper/all --overwrite   # take them
```

The CLI writes the app's stylesheet back without its last newline, which the app's formatter
puts back.

## Working on Magpie

`registry/` is laid out as it lands under an app's `src/`, `ui/` as `components/ui/`:

```
registry/ui/contract/      what every style promises: a type to each shared component, the words and
                           the failures primitives ask the app for, and the tests of what is promised
registry/ui/<style>/       a style's primitives, an item to each file, their tests, and the lock the build writes
registry/styles/contract/  the role tokens' names, which the app imports once before every style's sheets, and every style gives values
registry/styles/<style>/   a style's stylesheets, from index.css, the one an app imports
registry/lock/             the test an app runs against the locks
styles.ts                  the style table: every style by what it gives for the contract, which the build,
                           the tests, the fixture and the workbench read
testing/                   what the tests share: each style as a test's case, the document jsdom draws,
                           the test's clock, and what a dialog, a sheet and a drawer each promise
scripts/registry.ts        writes each style's lock and builds its registry from the sources
public/r/<style>/          what the CLI reads
fixture/                   an app before it installs Magpie, written against the contract alone
scripts/fixture.ts         installs each style into a copy of the fixture, then every style into one, and checks it there
scripts/places.ts          where what is built lands in an app, which both scripts read
workbench/                 every component of the contract on a page of its own, drawn by either style
```

```sh
bun run dev         # the workbench: look at and try every component, in each style and scheme
bun run build       # the locks and public/r, after any change to the sources
bun run typecheck
bun run test
bun run check       # Biome; `bun run format` to fix
bun run fixture     # installed into an app, each style type-checks, holds to its lock and builds
```

A primitive imports the primitives beside it, the contract and packages, nothing of an app's
and nothing of another style's; the build refuses one that does. Commit the locks and
`public/r` with the change that moved them: CI builds again and fails where they differ. Base
UI is pinned to the version the primitives are tested on, and an app installs that version with
them.

The primitives land in an app's sources and compile under its settings, so they are checked as
strictly as an app may set them: `strict`, `noUncheckedIndexedAccess` and
`exactOptionalPropertyTypes`, here and in the fixture.

A component both styles have is the contract's: `docs/contract.md` says how one is brought into
it. A new style is a folder in `registry/ui/` and one in `registry/styles/`, and a row in
`styles.ts`; the build, the tests and the fixture find it from there, and the workbench once
its sheet imports the style's.

The workbench reads the sources as they are, so a change shows as it is saved. It is itself
an app of the contract, drawn by the style it shows: that style's AppShell, a Sidebar of the
component groups with a search over every page (Cmd+K or Ctrl+K), and a Page for each
component, the others of its group as its sub-pages. As in any app, the sidebar's fold and
width are the document's, so folding an example's sidebar folds the workbench's too. A
component's page is a file in `workbench/src/demos/`, written against the contract alone and
found by its name: a component brought into the contract comes with one. The address names the
style and the component, `/laper.html#/button`. Its sheet holds every style's, as an app that
installed them all does, and choosing another style switches in place, by the root's
`data-style`. A new style adds its line to that sheet, `workbench/src/styles.css`, and the
workbench finds its components with its entry in `styles.ts`.

## Releasing

A release is a tag on `main`, `v` and the version `package.json` names, and an entry in
`CHANGELOG.md` saying what an app gains and what it must change. Every style is released
together, under the one version, which each lock names (`VERSION`), so an app can see which
release it holds, and its lock test fails where the styles installed are of different releases.
While Magpie is 0.x, a minor release may ask an app to change its code; a patch never does.

1. Set `version` in `package.json`, `bun run build`, and add the entry, in the change that
   makes the release.
2. Once it is merged, tag `main` and push the tag: `git tag vX.Y.Z && git push origin vX.Y.Z`.
   CI fails a tag that does not match `package.json`.
