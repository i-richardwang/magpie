# Changelog

What each release gives an app, and what the app changes to take it. An app takes a release by
naming its tag in `components.json` and installing again:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --overwrite
```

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
