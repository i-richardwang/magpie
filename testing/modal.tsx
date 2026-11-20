import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { expect, test, vi } from 'vitest'

import type { Style } from '../registry/ui/contract/components'
import { CHINESE } from '../registry/ui/contract/labels-zh'
import type { OverlayProps } from '../registry/ui/contract/overlay'
import { layOut } from './page'
import { gone } from './queries'

type User = ReturnType<typeof userEvent.setup>

/**
 * Presses outside a modal panel, on the layer Base UI lays round it: the viewport the panel is
 * laid in, or, where it has none, the backdrop, the last of the layers laid under it. A screen
 * reader is not meant to meet that layer, so it is found by where it is and not by a name.
 */
export function pressOutside(user: User, panel: HTMLElement) {
  const around = panel.parentElement
  const layer =
    around?.getAttribute('role') === 'presentation'
      ? around
      : [...(around?.querySelectorAll(':scope > [role="presentation"]') ?? [])].at(-1)
  if (!(layer instanceof HTMLElement)) throw new Error('No layer round the panel to press')
  return user.click(layer)
}

/**
 * Presses outside a modal popup, on the layer Base UI lays over the whole window while it is
 * open, so that a press there lands on it and never on what is under it.
 */
export function pressOverWindow(user: User) {
  const layer = screen
    .getAllByRole('presentation', { hidden: true })
    .find((each) => each.style.position === 'fixed' && each.style.inset === '0px')
  if (!layer) throw new Error('No layer over the whole window: the popup is not modal')
  return user.click(layer)
}

/** A dialog, a sheet or a drawer as the shared tests draw it. */
export interface Modal {
  /**
   * Draws it, open unless `props` say otherwise, with `title` and `description`, a field
   * named `field` in its body and a button named `action` in its footer.
   */
  draw: (props?: Partial<OverlayProps>) => React.ReactElement
  title: string
  description: string
  field: string
  action: string
}

/** A page that opens `modal` from a button named Open and closes it when asked, as an app holds one. */
export function ModalPage({ ui, modal }: { ui: Style; modal: Modal }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Open</ui.Button>
      {modal.draw({ open, onOpenChange: setOpen })}
    </>
  )
}

/**
 * What a dialog, a sheet and a drawer each promise alike (overlay.ts), tested in the describe
 * that calls this for one of them in one style.
 */
export function testModal(ui: Style, modal: Modal) {
  const { draw, title, description, field, action } = modal
  const panel = () => screen.getByRole('dialog', { name: title })
  const focusField = (user: User) => user.click(screen.getByRole('textbox', { name: field }))

  test('is nowhere in the document while closed', () => {
    render(draw({ open: false }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText(title)).toBeNull()
  })

  test('is a dialog named by its title and described by its description, holding what it was given', () => {
    render(draw())
    const dialog = screen.getByRole('dialog', { name: title, description })
    expect(within(dialog).getByRole('textbox', { name: field })).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: action })).toBeTruthy()
  })

  test('opens and closes as the app says, by open and onOpenChange', async () => {
    const user = userEvent.setup()
    render(<ModalPage ui={ui} modal={modal} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(panel()).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await gone('dialog')
  })

  test('takes the focus inside it as it opens, and gives it back to what opened it as it closes', async () => {
    const user = userEvent.setup()
    render(<ModalPage ui={ui} modal={modal} />)
    const opener = screen.getByRole('button', { name: 'Open' })
    await user.click(opener)
    await waitFor(() => expect(panel().contains(document.activeElement)).toBe(true))
    await focusField(user)
    await user.keyboard('{Escape}')
    await gone('dialog')
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  test('leaves what is behind it out of reach of assistive technology', () => {
    render(
      <>
        <button type="button">Behind</button>
        {draw()}
      </>,
    )
    expect(panel()).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Behind' })).toBeNull()
  })

  test('asks to close once on Escape, and stays until the app closes it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(draw({ onOpenChange }))
    // From a field, where nothing else floats that Escape would close first: a style may show
    // the close button's name in a tooltip while it has the focus.
    await focusField(user)
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(panel()).toBeTruthy()
  })

  test('asks to close once from its close button', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(draw({ onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(panel()).toBeTruthy()
  })

  test('names its close button in the words the app set', () => {
    render(<ui.UiProvider labels={CHINESE}>{draw()}</ui.UiProvider>)
    expect(screen.getByRole('button', { name: '关闭' })).toBeTruthy()
  })

  test('asks to close once on a press outside it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(draw({ onOpenChange }))
    await pressOutside(user, panel())
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(panel()).toBeTruthy()
  })

  test('keeps drafts from a press outside where told to, and still closes on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(draw({ disablePointerDismissal: true, onOpenChange }))
    await pressOutside(user, panel())
    expect(onOpenChange).not.toHaveBeenCalled()
    await focusField(user)
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('keeps the focus where it was through a press outside it refuses', async () => {
    const user = userEvent.setup()
    render(draw({ disablePointerDismissal: true }))
    await focusField(user)
    await pressOutside(user, panel())
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: field }))
  })

  test('asks nothing while busy, from Escape, its close button or a press outside', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(draw({ busy: true, onOpenChange }))
    await focusField(user)
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await pressOutside(user, panel())
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(panel()).toBeTruthy()
  })

  test('lets the keyboard reach its body while there is more of it to scroll to', async () => {
    layOut({ tall: 400 })
    const user = userEvent.setup()
    render(draw())
    await focusField(user)
    await user.tab({ shift: true })
    const input = screen.getByRole('textbox', { name: field })
    expect(document.activeElement?.contains(input)).toBe(true)
    expect(document.activeElement).not.toBe(input)
  })

  test('passes its body by while all of it is in view', async () => {
    layOut()
    const user = userEvent.setup()
    render(draw())
    await focusField(user)
    await user.tab({ shift: true })
    expect(document.activeElement?.contains(screen.getByRole('textbox', { name: field }))).toBe(false)
  })

  test('says it has closed once it has gone from the document', async () => {
    const onClosed = vi.fn()
    const { rerender } = render(draw({ onClosed }))
    expect(onClosed).not.toHaveBeenCalled()
    rerender(draw({ open: false, onClosed }))
    await gone('dialog')
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })
}
