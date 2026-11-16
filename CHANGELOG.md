# Changelog

What each release gives an app, and what the app changes to take it. An app takes a release by
naming its tag in `components.json` and installing again:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/all --overwrite
```

## 0.4.0 — 2026-11-16

Magpie holds more than one style, and a contract they all keep (`docs/contract.md`): an app
written against it is drawn by whichever style it installs. `laper` is joined by `wren`, with
its first components.

Every app changes where it installs from and where the files land:

- Each style is a registry of its own. In `components.json` the address gains the style,
  `…/public/r/laper/{name}.json`, and everything is `@magpie/all`, no longer `@magpie/laper`.
- The primitives land in `src/components/ui/laper/`, the stylesheets in `src/styles/laper/`,
  and the lock in `src/components/ui/laper/magpie-lock.ts`. Before installing, an app removes
  what 0.3.0 installed: `src/styles/`, and every file in `src/components/ui/` but an `index.ts`
  of its own.
- An app keeps `src/components/ui/index.ts`, the list of what it uses, each from the style's
  folder (`export { Button } from './laper/button'`), and its pages import from it, no longer
  from a primitive's file. This is the one file that names the style.
- The app's stylesheet imports one sheet, `./styles/laper/index.css`, which the install adds.
  An app removes the typefaces' and the stylesheets' `@import` lines it had.
- `labels`, `labels-zh` and `explain` are the contract's, in `src/components/ui/contract/`:
  `./contract/labels-zh` in an app's `index.ts`.
- `ButtonLink` names no router: it is an `<a>`, or the app's link drawn in its place.
  `<ButtonLink to="/reports">` becomes `<ButtonLink render={<Link to="/reports" />}>`, checked
  against the app's routes as before.
- A loading `Button` says so in its name, for a screen reader: "Save in progress". `Labels`
  gains `inProgress`; an app with its own labels adds it.
- `Button` takes what Base UI's Button takes. `className` is a string, for placing it; `style`
  is not taken.

What is new:

- The contract's first components, the same in every style: `Button`, `ButtonLink`, `Switch`
  and `UiProvider`.
- The `wren` style: its tokens and base rules, `Button` and `ButtonLink` (with a `dashed` look,
  `block` and `iconPosition` of its own), `Switch` (with a small size) and `UiProvider`. It
  brings `motion` and `clsx`.

## 0.3.0 — 2026-11-15

- `useTypedSearch` (`typed-search`): a search of the server as one types, asking once typing has
  rested (`TYPING_MS`) and keeping what it found last until the new results come. It never asks
  for an empty term, whatever the query does with one. It brings `@tanstack/react-query`; an
  app that kept its own copy removes it and imports this one.

## 0.2.1 — 2026-11-15

- `TableSkeleton` says why it holds at most 10 rows: a screen's worth, which is also all that is
  seen of a longer page read from the server. An app that capped its skeleton rows itself for
  that passes the page's size instead.

## 0.2.0 — 2026-11-15

- Noto Sans SC is served in its variable face, every weight in one file per unicode-range
  slice, in place of five static weights. An app removes `@fontsource/noto-sans-sc` and its
  five `@import` lines from its stylesheet; the install adds `@fontsource-variable/noto-sans-sc`
  and its line.
- `Section` takes `failure` (a `Retry`: `onRetry`, `retrying`; D35): its card says it could not read
  what it holds, with a button that reads it again, in place of its children, which are now
  optional. `Labels` gains `readFailed` and `retry`; an app with its own labels adds them.
- Counts in `ENGLISH` and `CHINESE` (rows shown, results found) set their thousands apart:
  12,345. An app with its own labels formats its counts itself.
- `SegmentedOption`, the type of a `Segmented` option, is exported.
- `TableSkeleton`'s `empty` is optional: it is said only where `rows`, the rows known to come,
  may be none. It holds at most a page of rows (10), as the `Table` it stands for shows.

## 0.1.0 — 2026-11-15

The first release: Laper's style as 52 primitive files, its tokens, base rules and six recipes,
and the lock that holds an app's installed files to what was built.

- Primitives speak English; an app gives its own words with `UiProvider labels` (`CHINESE` is
  in `labels-zh.ts`) and words its failures with `UiProvider explain`.
- Every file lands byte for byte in `src/components/ui/` or `src/styles/`, with
  `magpie-lock.ts` and `magpie.test.ts`. The test runs in the app's Vitest, in Node, and needs
  Node's types; it fails on an edited file and on any other file there but the app's `index.ts`.
- Base UI is pinned to 1.9.0.
