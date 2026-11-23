import { describe, expect, expectTypeOf, test, vi } from 'vitest'

import { refuseStorage, runInHead } from '../../../testing/page'
import type { Style } from './components'

const root = document.documentElement

/** The module as a page starts with it, before its index has loaded a style. */
async function page() {
  vi.resetModules()
  return import('./style')
}

/** Each style's list, as an app's index gives them, and the styles whose lists were fetched. */
function lists() {
  const fetched: string[] = []
  const list = (style: string) => () => {
    fetched.push(style)
    return Promise.resolve({})
  }
  return { fetched, given: { laper: list('laper'), wren: list('wren') } }
}

describe('the style chosen as an app runs', () => {
  test('exposes only components guaranteed by every loader', async () => {
    const { loadStyle } = await page()
    const button: Style['Button'] = () => null
    const optional = async (): Promise<Partial<Pick<Style, 'Button'>>> => ({})
    const drawn = await loadStyle({ laper: optional, wren: async () => ({ Button: button }) })
    expectTypeOf<keyof typeof drawn>().toBeNever()
    expect(drawn).toEqual({})
  })

  test('is named on the root before the page paints, which keeps the HTML’s on a first visit', async () => {
    const { STYLE_SCRIPT } = await page()
    root.dataset.style = 'laper'
    runInHead(STYLE_SCRIPT)
    expect(root.dataset.style).toBe('laper')
    localStorage.setItem('ui.style', 'wren')
    runInHead(STYLE_SCRIPT)
    expect(root.dataset.style).toBe('wren')
  })

  test('is the first given on a first visit, loaded alone and named on the root', async () => {
    const { loadStyle, chosenStyle, offeredStyles } = await page()
    const { fetched, given } = lists()
    await loadStyle(given)
    expect(fetched).toEqual(['laper'])
    expect(root.dataset.style).toBe('laper')
    expect(chosenStyle()).toBe('laper')
    expect(offeredStyles()).toEqual(['laper', 'wren'])
  })

  test('is the one kept for this browser, loaded alone', async () => {
    localStorage.setItem('ui.style', 'wren')
    const { loadStyle, chosenStyle } = await page()
    const { fetched, given } = lists()
    await loadStyle(given)
    expect(fetched).toEqual(['wren'])
    expect(root.dataset.style).toBe('wren')
    expect(chosenStyle()).toBe('wren')
  })

  test('forgets a choice of a style the app no longer offers, and is the first given', async () => {
    localStorage.setItem('ui.style', 'gone')
    root.dataset.style = 'gone'
    const { loadStyle } = await page()
    const { fetched, given } = lists()
    await loadStyle(given)
    expect(fetched).toEqual(['laper'])
    expect(root.dataset.style).toBe('laper')
    expect(localStorage.getItem('ui.style')).toBeNull()
  })

  test('is the first given where the browser keeps nothing', async () => {
    refuseStorage('getItem')
    const { loadStyle } = await page()
    const { fetched, given } = lists()
    await loadStyle(given)
    expect(fetched).toEqual(['laper'])
  })

  test('is kept for the next visit when another offered is chosen, and the page starts again with it', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    const { loadStyle, setStyle } = await page()
    await loadStyle(lists().given)
    expect(setStyle('wren')).toBe(true)
    expect(localStorage.getItem('ui.style')).toBe('wren')
    expect(reload).toHaveBeenCalledOnce()
  })

  test('is left as it is, the page not started again, for the one drawing it or one not offered', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    const { loadStyle, setStyle } = await page()
    await loadStyle(lists().given)
    expect(setStyle('laper')).toBe(false)
    expect(setStyle('gone')).toBe(false)
    expect(localStorage.getItem('ui.style')).toBeNull()
    expect(reload).not.toHaveBeenCalled()
  })

  test('is left as it is where the browser keeps nothing, as the page would start again unchanged', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { reload })
    const { loadStyle, setStyle } = await page()
    await loadStyle(lists().given)
    refuseStorage('setItem')
    expect(setStyle('wren')).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })

  test('is asked for only once the app’s index has loaded one', async () => {
    const { chosenStyle, offeredStyles, setStyle } = await page()
    expect(chosenStyle).toThrow(/loadStyle/)
    expect(offeredStyles).toThrow(/loadStyle/)
    expect(() => setStyle('wren')).toThrow(/loadStyle/)
  })

  test('publishes only a loaded style and can retry a failed import', async () => {
    const { loadStyle, chosenStyle } = await page()
    root.dataset.style = 'laper'
    localStorage.setItem('ui.style', 'gone')
    const failed = () => Promise.reject(new Error('Chunk unavailable'))
    await expect(loadStyle({ wren: failed })).rejects.toThrow('Chunk unavailable')
    expect(chosenStyle).toThrow(/loadStyle/)
    expect(root.dataset.style).toBe('laper')
    expect(localStorage.getItem('ui.style')).toBe('gone')
    await loadStyle({ wren: async () => ({}) })
    expect(localStorage.getItem('ui.style')).toBeNull()
    await expect(loadStyle({ laper: failed })).rejects.toThrow('Chunk unavailable')
    expect(chosenStyle()).toBe('wren')
    expect(root.dataset.style).toBe('wren')
  })

  test('a late import cannot replace a newer choice', async () => {
    const { loadStyle, chosenStyle } = await page()
    const slow = Promise.withResolvers<Record<string, never>>()
    const first = loadStyle({ laper: () => slow.promise })
    await loadStyle({ wren: async () => ({}) })
    slow.resolve({})
    await expect(first).rejects.toMatchObject({ name: 'AbortError' })
    expect(chosenStyle()).toBe('wren')
    expect(root.dataset.style).toBe('wren')
  })

  test('preserves a browser preference changed while its fallback is loading', async () => {
    const { loadStyle, chosenStyle } = await page()
    localStorage.setItem('ui.style', 'gone')
    const slow = Promise.withResolvers<Record<string, never>>()
    const loading = loadStyle({ laper: () => slow.promise, wren: async () => ({}) })
    localStorage.setItem('ui.style', 'wren')
    slow.resolve({})
    await loading
    expect(chosenStyle()).toBe('laper')
    expect(localStorage.getItem('ui.style')).toBe('wren')
  })

  test('needs a list for one style at least', async () => {
    const { loadStyle } = await page()
    await expect(loadStyle({})).rejects.toThrow(/one style at least/)
  })
})
