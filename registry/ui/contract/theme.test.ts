import { act, renderHook } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { refuseStorage, runInHead } from '../../../testing/page'
import { COLOR_SCHEMES, setColorScheme, THEME_SCRIPT, useColorScheme, useDark } from './theme'

const root = document.documentElement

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
    runInHead(THEME_SCRIPT)
    expect(root.dataset.theme).toBeUndefined()
    localStorage.setItem('ui.theme', 'dark')
    runInHead(THEME_SCRIPT)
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
    refuseStorage('setItem')
    setColorScheme('dark')
    expect(root.dataset.theme).toBe('dark')
    expect(() => runInHead(THEME_SCRIPT)).not.toThrow()
  })
})
