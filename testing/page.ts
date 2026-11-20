import { vi } from 'vitest'

// What jsdom has none of, made up for the test that needs it, and put back after the test: the
// layout by the config, the clipboard by the shared setup (dom.ts).

/**
 * Lays every element out 200px wide and 100px tall, holding content `tall` pixels high and
 * `wide` pixels across, as jsdom lays nothing out.
 */
export function layOut({ tall = 100, wide = 200 }: { tall?: number; wide?: number } = {}) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(tall)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(wide)
}

/**
 * Puts in a clipboard that takes what is written, or refuses it, and gives back what writes to
 * it. A user-event setup puts in one of its own, so this comes after the test's user.
 */
export function stubClipboard({ refuse = false }: { refuse?: boolean } = {}) {
  const writeText = vi.fn((_: string) => (refuse ? Promise.reject(new Error('Denied')) : Promise.resolve()))
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return writeText
}
