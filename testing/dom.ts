import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom lays nothing out, animates nothing and captures no pointer, so it has neither
// ResizeObserver, getAnimations nor pointer capture. What watches for a change of size is given
// an observer that never reports, what waits on an element's animations finds none, and what
// captures the pointer while it is dragged holds nothing.
globalThis.ResizeObserver = class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.getAnimations = () => []
Element.prototype.setPointerCapture = () => {}
Element.prototype.releasePointerCapture = () => {}
Element.prototype.hasPointerCapture = () => false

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
