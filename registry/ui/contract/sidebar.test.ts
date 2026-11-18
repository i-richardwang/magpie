import { afterEach, describe, expect, test, vi } from 'vitest'

import { SIDEBAR_SCRIPT, setSidebarCollapsed, setSidebarWidth } from './sidebar'

const root = document.documentElement

afterEach(() => {
  localStorage.clear()
  delete root.dataset.sidebar
  root.style.removeProperty('--sidebar-width')
  vi.restoreAllMocks()
})

/** Runs the script as the document's head does, before anything is drawn. */
const restore = () => new Function(SIDEBAR_SCRIPT)()

describe('the sidebar as it was left', () => {
  test('is restored folded, and at the width it was made, before the page paints', () => {
    localStorage.setItem('ui.sidebar', 'collapsed')
    localStorage.setItem('ui.sidebar-width', '320')
    restore()
    expect(root.dataset.sidebar).toBe('collapsed')
    expect(root.style.getPropertyValue('--sidebar-width')).toBe('320px')
  })

  test('is open, at the style’s own width, on a first visit', () => {
    restore()
    expect(root.dataset.sidebar).toBeUndefined()
    expect(root.style.getPropertyValue('--sidebar-width')).toBe('')
  })

  test('is kept as it is folded, opened, resized and given back its own width', () => {
    setSidebarCollapsed(true)
    expect(localStorage.getItem('ui.sidebar')).toBe('collapsed')
    setSidebarCollapsed(false)
    expect(localStorage.getItem('ui.sidebar')).toBeNull()
    expect(root.dataset.sidebar).toBeUndefined()
    setSidebarWidth(301.6)
    expect(localStorage.getItem('ui.sidebar-width')).toBe('302')
    expect(root.style.getPropertyValue('--sidebar-width')).toBe('302px')
    setSidebarWidth(null)
    expect(localStorage.getItem('ui.sidebar-width')).toBeNull()
    expect(root.style.getPropertyValue('--sidebar-width')).toBe('')
  })

  test('still folds for this visit where storage is refused', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Refused')
    })
    setSidebarCollapsed(true)
    expect(root.dataset.sidebar).toBe('collapsed')
    expect(() => restore()).not.toThrow()
  })
})
