import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { keyShortcuts } from './kbd'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** What a screen reader reads of an element: its text, less what is hidden from assistive technology. */
function heard(node: Node): string {
  if (node instanceof Element && node.getAttribute('aria-hidden') === 'true') return ''
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ''
  return Array.from(node.childNodes, heard).join('')
}

const onApple = () =>
  vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)')

describe.each(EACH_STYLE)('a Kbd drawn by %s', (_, { Kbd }) => {
  test('is a <kbd>, read in a sentence as its keys’ names joined by “+”', () => {
    const { container } = render(
      <p>
        Press <Kbd keys={['mod', 'K']} /> to search
      </p>,
    )
    expect(container.querySelector('p > kbd')).toBeTruthy()
    expect(heard(container)).toBe('Press Ctrl+K to search')
  })

  test('holds a shortcut with Cmd on an Apple keyboard', () => {
    onApple()
    const { container } = render(<Kbd keys={['mod', 'K']} />)
    expect(heard(container)).toBe('Cmd+K')
  })

  test('takes a key’s name in any case, and a letter as its capital', () => {
    const { container } = render(
      <>
        <Kbd keys={['shift', 'enter']} />,<Kbd keys={['Escape']} />,<Kbd keys={['ArrowUp']} />,
        <Kbd keys={['alt', 'k']} />
      </>,
    )
    expect(heard(container)).toBe('Shift+Enter,Esc,↑,Alt+K')
  })

  test('names Alt as an Apple keyboard does', () => {
    onApple()
    const { container } = render(<Kbd keys={['Alt', 'Backspace']} />)
    expect(heard(container)).toBe('Option+Backspace')
  })
})

describe('the keys a shortcut is said by', () => {
  test('are the keys’ names joined by “+”, a letter as its capital and the space bar as Space', () => {
    expect(keyShortcuts(['shift', 'enter'])).toBe('Shift+Enter')
    expect(keyShortcuts(['alt', ' '])).toBe('Alt+Space')
    expect(keyShortcuts(['/'])).toBe('/')
  })

  test('are said twice where the shortcut is held with `mod`, with Meta and with Control', () => {
    expect(keyShortcuts(['mod', 'k'])).toBe('Meta+K Control+K')
    expect(keyShortcuts(['mod', 'shift', '['])).toBe('Meta+Shift+[ Control+Shift+[')
  })
})
