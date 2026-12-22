import './jsdom'

import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// Each test starts from an empty page: what it drew is unmounted, its clock is the real one,
// and nothing it stored, set on the document's root or put in as a clipboard is left for the
// next. Spies and stubbed globals are put back by the config.
afterEach(() => {
  cleanup()
  vi.useRealTimers()
  localStorage.clear()
  const root = document.documentElement
  for (const key of Object.keys(root.dataset)) delete root.dataset[key]
  root.removeAttribute('style')
  Reflect.deleteProperty(navigator, 'clipboard')
})
