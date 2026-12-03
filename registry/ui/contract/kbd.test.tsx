import { fireEvent, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { gone, heard } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import { keyShortcuts, useShortcut } from './kbd'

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
    expect(heard(container).join('')).toBe('Press Ctrl+K to search')
  })

  test('holds a shortcut with Cmd on an Apple keyboard', () => {
    onApple()
    const { container } = render(<Kbd keys={['mod', 'K']} />)
    expect(heard(container).join('')).toBe('Cmd+K')
  })

  test('takes a key’s name in any case, and a letter as its capital', () => {
    const { container } = render(
      <>
        <Kbd keys={['shift', 'enter']} />,<Kbd keys={['Escape']} />,<Kbd keys={['ArrowUp']} />,
        <Kbd keys={['alt', 'k']} />
      </>,
    )
    expect(heard(container).join('')).toBe('Shift+Enter,Esc,↑,Alt+K')
  })

  test('names Alt as an Apple keyboard does', () => {
    onApple()
    const { container } = render(<Kbd keys={['Alt', 'Backspace']} />)
    expect(heard(container).join('')).toBe('Option+Backspace')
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

describe('a shortcut listened for', () => {
  /** Presses Ctrl+K wherever the focus is: whether the browser was left its own use of it. */
  const pressCtrlK = () => fireEvent.keyDown(document, { key: 'k', ctrlKey: true })

  test('is heard wherever the focus is, the browser’s own use of its keys held back', () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['mod', 'K'], onPress))
    expect(pressCtrlK()).toBe(false)
    expect(onPress).toHaveBeenCalledOnce()
  })

  test('is nothing without keys, the browser left its own use of every key', () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(undefined, onPress))
    expect(pressCtrlK()).toBe(true)
    expect(onPress).not.toHaveBeenCalled()
  })

  test('leaves a key composed by an input method, and one what has the focus took, to them', () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['mod', 'K'], onPress))
    expect(fireEvent.keyDown(document, { key: 'k', ctrlKey: true, isComposing: true })).toBe(true)
    expect(fireEvent.keyDown(document, { key: 'k', ctrlKey: true, keyCode: 229 })).toBe(true)
    const editor = document.body.appendChild(document.createElement('div'))
    editor.addEventListener('keydown', (event) => event.preventDefault())
    fireEvent.keyDown(editor, { key: 'k', ctrlKey: true })
    editor.remove()
    expect(onPress).not.toHaveBeenCalled()
  })

  test('acts once while its keys are held, the browser still held back', () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['mod', 'K'], onPress))
    pressCtrlK()
    expect(fireEvent.keyDown(document, { key: 'k', ctrlKey: true, repeat: true })).toBe(false)
    expect(onPress).toHaveBeenCalledOnce()
  })

  test('of a key alone, is not heard where that key is typed', () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['/'], onPress))
    render(<textarea aria-label="Note" />)
    expect(fireEvent.keyDown(screen.getByRole('textbox'), { key: '/' })).toBe(true)
    expect(onPress).not.toHaveBeenCalled()
    fireEvent.keyDown(document.body, { key: '/' })
    expect(onPress).toHaveBeenCalledOnce()
  })
})

describe.each(EACH_STYLE)('a shortcut of the page, with a modal drawn by %s', (_, { Dialog }) => {
  test('is not heard while the modal is open, and is again once it has closed', async () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['mod', 'K'], onPress))
    const { rerender } = render(
      <Dialog open title="Rename project" onOpenChange={() => {}}>
        <input aria-label="Name" />
      </Dialog>,
    )
    expect(fireEvent.keyDown(screen.getByRole('textbox', { name: 'Name' }), { key: 'k', ctrlKey: true })).toBe(true)
    expect(onPress).not.toHaveBeenCalled()
    rerender(
      <Dialog open={false} title="Rename project" onOpenChange={() => {}}>
        <input aria-label="Name" />
      </Dialog>,
    )
    await gone('dialog')
    fireEvent.keyDown(document.body, { key: 'k', ctrlKey: true })
    expect(onPress).toHaveBeenCalledOnce()
  })
})

describe.each(EACH_STYLE)('a shortcut of the page, with suggestions drawn by %s', (_, { Autocomplete }) => {
  test('is heard while the list under a field is open, which is no modal', async () => {
    const onPress = vi.fn()
    renderHook(() => useShortcut(['mod', 'K'], onPress))
    render(<Autocomplete aria-label="Person" options={[{ value: 'Ana Lima' }, { value: 'Bo Chen' }]} />)
    const field = screen.getByRole('combobox', { name: 'Person' })
    await userEvent.setup().click(field)
    expect(await screen.findByRole('listbox')).toBeTruthy()
    expect(fireEvent.keyDown(field, { key: 'k', ctrlKey: true })).toBe(false)
    expect(onPress).toHaveBeenCalledOnce()
  })
})
