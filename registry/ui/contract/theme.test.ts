import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { COLOR_SCHEMES, setColorScheme, THEME_SCRIPT, useColorScheme, useDark } from './theme'

const root = document.documentElement

afterEach(() => {
  localStorage.clear()
  delete root.dataset.theme
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

/** Runs the script as the document's head does, before anything is drawn. */
const restore = () => new Function(THEME_SCRIPT)()

/** A system that prefers `dark` or not, and can change its mind. */
function systemPrefers(dark: boolean) {
  const listeners = new Set<() => void>()
  const query = {
    matches: dark,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }
  vi.stubGlobal('matchMedia', () => query)
  return (next: boolean) => {
    query.matches = next
    for (const listener of listeners) listener()
  }
}

describe('the colour scheme', () => {
  test('is offered as the system, light and dark', () => {
    expect(COLOR_SCHEMES).toEqual(['system', 'light', 'dark'])
  })

  test('is restored as it was chosen before the page paints, and follows the system on a first visit', () => {
    restore()
    expect(root.dataset.theme).toBeUndefined()
    localStorage.setItem('ui.theme', 'dark')
    restore()
    expect(root.dataset.theme).toBe('dark')
  })

  test('is held on the root and kept as it is chosen, and given back to the system', () => {
    setColorScheme('light')
    expect(root.dataset.theme).toBe('light')
    expect(localStorage.getItem('ui.theme')).toBe('light')
    setColorScheme('system')
    expect(root.dataset.theme).toBeUndefined()
    expect(localStorage.getItem('ui.theme')).toBeNull()
  })

  test('is told to whoever reads it as it is chosen', async () => {
    const { result } = renderHook(() => useColorScheme())
    expect(result.current).toBe('system')
    await act(async () => setColorScheme('dark'))
    expect(result.current).toBe('dark')
  })

  test('is drawn dark by the choice, or by the system where none was made', async () => {
    const change = systemPrefers(false)
    const { result } = renderHook(() => useDark())
    expect(result.current).toBe(false)
    act(() => change(true))
    expect(result.current).toBe(true)
    await act(async () => setColorScheme('light'))
    expect(result.current).toBe(false)
  })

  test('still changes for this visit where storage is refused', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Refused')
    })
    setColorScheme('dark')
    expect(root.dataset.theme).toBe('dark')
    expect(() => restore()).not.toThrow()
  })
})
