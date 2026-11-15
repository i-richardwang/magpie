import { defineConfig } from 'vitest/config'

// The primitives whose behaviour is more than their look are driven as a user would, keys and
// presses, in a document jsdom draws; what they reckon with (a tree, a search's matches) is
// tested as plain functions beside them.
export default defineConfig({
  test: {
    include: ['registry/**/*.test.{ts,tsx}'],
    environment: 'jsdom',
    setupFiles: ['./testing/dom.ts'],
  },
})
