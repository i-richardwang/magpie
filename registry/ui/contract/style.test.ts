import { afterEach, describe, expect, test, vi } from 'vitest'

const root = document.documentElement

afterEach(() => {
  localStorage.clear()
  delete root.dataset.style
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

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
  test('is named on the root before the page paints, which keeps the HTML’s on a first visit', async () => {
    const { STYLE_SCRIPT } = await page()
    root.dataset.style = 'laper'
    new Function(STYLE_SCRIPT)()
    expect(root.dataset.style).toBe('laper')
    localStorage.setItem('ui.style', 'wren')
    new Function(STYLE_SCRIPT)()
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
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('storage refused')
    })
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
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('storage refused')
    })
    expect(setStyle('wren')).toBe(false)
    expect(reload).not.toHaveBeenCalled()
  })

  test('is asked for only once the app’s index has loaded one', async () => {
    const { chosenStyle, offeredStyles, setStyle } = await page()
    expect(chosenStyle).toThrow(/loadStyle/)
    expect(offeredStyles).toThrow(/loadStyle/)
    expect(() => setStyle('wren')).toThrow(/loadStyle/)
  })

  test('needs a list for one style at least', async () => {
    const { loadStyle } = await page()
    await expect(loadStyle({})).rejects.toThrow(/one style at least/)
  })
})
