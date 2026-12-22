import { vi } from 'vitest'

// The page round what a test draws, set up for the test that needs it: what jsdom has none of,
// made up, a head script run, and storage that refuses. What is made up is put back after the
// test: the spies by the config, the clipboard by the shared setup (dom.ts).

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
 * Watches sizes as a browser does, as jsdom has none to tell: what is watched has its size
 * reported once the page is laid out (`laidOut`), and again as it changes (`resized`).
 */
export function watchSizes() {
  const watching = new Set<() => void>()
  let unreported: (() => void)[] = []
  const laidOut = () => {
    const reports = unreported
    unreported = []
    for (const report of reports) if (watching.has(report)) report()
  }
  vi.stubGlobal(
    'ResizeObserver',
    class {
      private readonly report: () => void
      constructor(told: ResizeObserverCallback) {
        this.report = () => told([], this as unknown as ResizeObserver)
      }
      observe() {
        watching.add(this.report)
        unreported.push(this.report)
      }
      unobserve() {}
      disconnect() {
        watching.delete(this.report)
      }
    },
  )
  return {
    laidOut,
    resized: () => {
      unreported.push(...watching)
      laidOut()
    },
  }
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

/** Runs a head script as the document's head does, before anything is drawn. */
export const runInHead = (script: string) => new Function(script)()

/** Makes the browser's storage refuse `method`, as one that keeps nothing does; gives the spy. */
export const refuseStorage = (method: 'getItem' | 'setItem') =>
  vi.spyOn(Storage.prototype, method).mockImplementation(() => {
    throw new Error('Refused')
  })
