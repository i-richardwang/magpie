import type { ByRoleMatcher } from '@testing-library/react'
import { act, screen, waitFor } from '@testing-library/react'
import { expect } from 'vitest'

/** What assistive technology reads after a control's name: the text of what describes it, in order. */
export const descriptionOf = (element: HTMLElement) =>
  (element.getAttribute('aria-describedby') ?? '')
    .split(' ')
    .filter(Boolean)
    .map((id) => document.getElementById(id)?.textContent ?? '')
    .join(' ')

/** What assistive technology reads in a node, piece by piece, less what is hidden from it. */
export const heard = (node: Node): string[] => {
  if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return []
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ? [node.textContent] : []
  return Array.from(node.childNodes).flatMap(heard)
}

/**
 * What the status lines say to assistive technology, those saying nothing left out. Base UI
 * ends what a list says while it is empty with a word joiner, which is not read.
 */
export const announced = () =>
  screen
    .getAllByRole('status')
    .map((each) => each.textContent?.replace(/\u2060/g, ''))
    .filter(Boolean)

/**
 * Waits for the keyboard to be on the option of this label: highlighted, and, where the list
 * takes the focus from its trigger, focused.
 */
export const highlighted = (label: string, { focused = false }: { focused?: boolean } = {}) =>
  waitFor(() => {
    const option = screen.getByRole('option', { name: label })
    expect(option.hasAttribute('data-highlighted'), label).toBe(true)
    if (focused) expect(document.activeElement, label).toBe(option)
  })

/** Waits until nothing in the document has `role`: what closed has gone, its movement done. */
export const gone = (role: ByRoleMatcher) => waitFor(() => expect(screen.queryByRole(role)).toBeNull())

/** Lets a frame pass, so what a press or a key set going has run before a test says what did not happen. */
export const nextFrame = () => act(() => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())))

/** The name a router knows the scroller holding `element` by (useScrollName), where it has one. */
export const scrollNameOf = (element: HTMLElement) =>
  element.closest('[data-scroll-restoration-id]')?.getAttribute('data-scroll-restoration-id') ?? undefined
