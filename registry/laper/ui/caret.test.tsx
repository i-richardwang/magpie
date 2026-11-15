// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { CaretLayer } from './caret'

// jsdom lays nothing out, computes no colours and runs no animations, so the field's box and
// colour, its text's line and the animation of the popup holding it are made up here; the caret
// draws from them as from a page's.

/** Where the field's top is in the window: the popup carrying it moves it. */
let fieldTop = 0
/** The popup's animations, as getAnimations answers for it. */
let popupAnimations: Animation[] = []

/** A made-up animation that runs until it is ended. */
function animation() {
  let end!: () => void
  const finished = new Promise<void>((resolve) => (end = resolve))
  const running = { effect: { getTiming: () => ({ duration: 150, iterations: 1 }) }, finished } as unknown as Animation
  return { running, end }
}

const frame = () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
/** The drawn bar's top in the window: its clip's top plus its first corner's within it. */
function barTop() {
  const clip = [...document.body.children].find(
    (el): el is HTMLElement => el instanceof HTMLElement && el.style.zIndex === 'var(--layer-caret)',
  )
  const corner = clip && /polygon\(\S+px (\S+)px/.exec((clip.firstElementChild as HTMLElement).style.clipPath)
  return corner ? parseFloat(clip.style.top) + parseFloat(corner[1]!) : null
}

beforeEach(() => {
  fieldTop = 300
  popupAnimations = []
  vi.stubGlobal('matchMedia', () => ({ matches: false, addEventListener() {}, removeEventListener() {} }))
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  )
  vi.spyOn(document, 'hasFocus').mockReturnValue(true)
  Element.prototype.getAnimations = function (this: Element) {
    return this.id === 'popup' ? popupAnimations : []
  }
  // The text's line in the hidden copy the caret measures with: 2px down, 16px high.
  vi.spyOn(HTMLSpanElement.prototype, 'getBoundingClientRect').mockReturnValue(
    DOMRect.fromRect({ x: 0, y: 2, width: 0, height: 16 }),
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  delete (Element.prototype as Partial<Element>).getAnimations
})

/** A search in a popup, focused, the caret drawn for it once. */
async function focusedSearch() {
  render(
    <>
      <CaretLayer />
      <div id="popup">
        <input aria-label="Search" style={{ color: 'rgb(0, 0, 0)' }} />
      </div>
    </>,
  )
  const field = screen.getByRole<HTMLInputElement>('textbox')
  for (const [name, value] of Object.entries({
    offsetWidth: 200,
    offsetHeight: 24,
    clientWidth: 200,
    clientHeight: 24,
  })) {
    Object.defineProperty(field, name, { value })
  }
  field.getBoundingClientRect = () => DOMRect.fromRect({ x: 100, y: fieldTop, width: 200, height: 24 })
  field.focus()
  await frame()
}

describe('the caret', () => {
  test('is drawn on the line of the focused field', async () => {
    await focusedSearch()
    expect(barTop()).toBe(302)
  })

  test('follows a field the popup holding it carries, frame by frame, while the popup animates', async () => {
    await focusedSearch()
    const opening = animation()
    popupAnimations = [opening.running]
    document.getElementById('popup')!.dispatchEvent(new Event('transitionrun', { bubbles: true }))

    for (const top of [290, 280, 270]) {
      fieldTop = top
      await frame()
      expect(barTop()).toBe(top + 2)
    }
  })

  test('follows an animation already carrying the field when focus arrives', async () => {
    const opening = animation()
    popupAnimations = [opening.running]
    await focusedSearch()
    fieldTop = 260
    await frame()
    expect(barTop()).toBe(262)
  })

  test('rests between turns of the blink once the animation ends', async () => {
    await focusedSearch()
    const opening = animation()
    popupAnimations = [opening.running]
    document.getElementById('popup')!.dispatchEvent(new Event('transitionrun', { bubbles: true }))
    opening.end()
    popupAnimations = []
    await frame()
    // Nothing tells the caret of this move: it is only seen at the blink's next turn.
    fieldTop = 250
    await frame()
    expect(barTop()).toBe(302)
  })
})
