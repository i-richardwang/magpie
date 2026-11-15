# Changelog

What each release gives an app, and what the app changes to take it. An app takes a release by
naming its tag in `components.json` and installing again:

```sh
MAGPIE_TOKEN=$(gh auth token) bunx shadcn add @magpie/laper --overwrite
```

## 0.1.0 — 2026-11-15

The first release: Laper's style as 52 primitive files, its tokens, base rules and six recipes,
and the lock that holds an app's installed files to what was built.

- Primitives speak English; an app gives its own words with `UiProvider labels` (`CHINESE` is
  in `labels-zh.ts`) and words its failures with `UiProvider explain`.
- Every file lands byte for byte in `src/components/ui/` or `src/styles/`, with
  `magpie-lock.ts` and `magpie.test.ts`. The test runs in the app's Vitest, in Node, and needs
  Node's types; it fails on an edited file and on any other file there but the app's `index.ts`.
- Base UI is pinned to 1.9.0.
