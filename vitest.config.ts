import { defineConfig } from 'vitest/config'

// The primitives whose behaviour is more than their look are driven as a user would, keys and
// presses, in a document jsdom draws; what they reckon with (a tree, a search's matches) is
// tested as plain functions beside them. What the contract promises is tested beside it, once
// for each style. The lock's test is the app's to run: it checks the files where an install
// puts them.
export default defineConfig({
  test: {
    include: ['registry/ui/*/*.test.{ts,tsx}', 'scripts/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['./testing/dom.ts'],
    restoreMocks: true,
    unstubGlobals: true,
  },
})
