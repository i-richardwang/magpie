import { defineConfig } from 'vitest/config'

// The primitives whose behaviour is more than their look are driven as a user would, keys and
// presses, in a document jsdom draws.
export default defineConfig({
  test: {
    include: ['registry/**/*.test.tsx'],
    environment: 'jsdom',
    setupFiles: ['./testing/dom.ts'],
  },
})
