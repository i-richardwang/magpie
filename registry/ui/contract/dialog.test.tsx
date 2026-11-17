import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** Lays every element out 100px tall, holding content `tall` pixels high, as the test page has no layout of its own. */
function layOut(tall: number) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(tall)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(200)
}

// A press outside lands on what Base UI lays under the dialog, which a screen reader is not
// meant to meet, so it is found as the document's presentation layer and not by a name.
const pressOutside = (user: ReturnType<typeof userEvent.setup>) => {
  const [backdrop] = screen.getAllByRole('presentation', { hidden: true })
  if (!backdrop) throw new Error('No layer under the dialog to press')
  return user.click(backdrop)
}

/**
 * The layer a press outside lands on: the viewport the panel is laid in, or, where it has none,
 * the backdrop, the last of the layers laid under it.
 */
const layerOutside = (panel: HTMLElement) => {
  const around = panel.parentElement
  const layer =
    around?.getAttribute('role') === 'presentation'
      ? around
      : [...(around?.querySelectorAll(':scope > [role="presentation"]') ?? [])].at(-1)
  if (!(layer instanceof HTMLElement)) throw new Error('No layer round the panel to press')
  return layer
}

describe.each(EACH_STYLE)('a Dialog drawn by %s', (_, { Dialog, DialogBody, DialogFooter, Button, UiProvider }) => {
  const rename = (props: Partial<React.ComponentProps<typeof Dialog>> = {}) => (
    <Dialog
      open
      onOpenChange={() => {}}
      title="Rename project"
      description="The new name shows everywhere the project is listed."
      {...props}
    >
      <DialogBody>
        <label>
          Name <input />
        </label>
      </DialogBody>
      <DialogFooter>
        <Button variant="primary">Save</Button>
      </DialogFooter>
    </Dialog>
  )

  test('is nowhere in the document while closed', () => {
    render(rename({ open: false }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Rename project')).toBeNull()
  })

  test('is a dialog named by its title and described by its description, holding what it was given', () => {
    render(rename())
    const dialog = screen.getByRole('dialog', {
      name: 'Rename project',
      description: 'The new name shows everywhere the project is listed.',
    })
    expect(within(dialog).getByRole('textbox', { name: 'Name' })).toBeTruthy()
    expect(within(dialog).getByRole('button', { name: 'Save' })).toBeTruthy()
  })

  test('takes the focus inside it as it opens', async () => {
    render(rename())
    const dialog = screen.getByRole('dialog', { name: 'Rename project' })
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true))
  })

  test('leaves what is behind it out of reach of assistive technology', () => {
    render(
      <>
        <button type="button">Behind</button>
        {rename()}
      </>,
    )
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Behind' })).toBeNull()
  })

  test('asks to close once on Escape, and stays until the app closes it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(rename({ onOpenChange }))
    // From a field, where nothing else floats that Escape would close first: a style may show
    // the close button's name in a tooltip while it has the focus.
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy()
  })

  test('asks to close once from its close button', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(rename({ onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy()
  })

  test('names its close button in the words the app set', () => {
    render(<UiProvider labels={CHINESE}>{rename()}</UiProvider>)
    expect(screen.getByRole('button', { name: '关闭' })).toBeTruthy()
  })

  test('asks to close once on a press outside it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(rename({ onOpenChange }))
    await pressOutside(user)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy()
  })

  test('keeps drafts from a press outside where told to, and still closes on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(rename({ disablePointerDismissal: true, onOpenChange }))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('keeps the focus where it was through a press outside it refuses', async () => {
    const user = userEvent.setup()
    render(rename({ disablePointerDismissal: true }))
    const name = screen.getByRole('textbox', { name: 'Name' })
    await user.click(name)
    await user.click(layerOutside(screen.getByRole('dialog', { name: 'Rename project' })))
    expect(document.activeElement).toBe(name)
  })

  test('asks nothing while busy, from Escape, its close button or a press outside', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onOpenChange = vi.fn()
    render(rename({ busy: true, onOpenChange }))
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'Rename project' })).toBeTruthy()
  })

  test('lets the keyboard reach its body while there is more of it to scroll to', async () => {
    layOut(400)
    const user = userEvent.setup()
    render(rename())
    const name = screen.getByRole('textbox', { name: 'Name' })
    await user.click(name)
    await user.tab({ shift: true })
    expect(document.activeElement?.contains(name)).toBe(true)
    expect(document.activeElement).not.toBe(name)
  })

  test('passes its body by while all of it is in view', async () => {
    layOut(100)
    const user = userEvent.setup()
    render(rename())
    const name = screen.getByRole('textbox', { name: 'Name' })
    await user.click(name)
    await user.tab({ shift: true })
    expect(document.activeElement?.contains(name)).toBe(false)
  })

  test('says it has closed once it has gone from the document', async () => {
    const onClosed = vi.fn()
    const { rerender } = render(rename({ onClosed }))
    expect(onClosed).not.toHaveBeenCalled()
    rerender(rename({ open: false, onClosed }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })
})

describe.each(EACH_STYLE)('a ConfirmDialog drawn by %s', (_, { ConfirmDialog, UiProvider }) => {
  const remove = (props: Partial<React.ComponentProps<typeof ConfirmDialog>> = {}) => (
    <ConfirmDialog
      open
      onOpenChange={() => {}}
      title="Delete the project?"
      description="Its reports go with it, and cannot be brought back."
      confirmLabel="Delete project"
      variant="danger"
      onConfirm={() => {}}
      {...props}
    />
  )

  test('is an alert dialog named by its question and described by what will happen', () => {
    render(remove())
    expect(
      screen.getByRole('alertdialog', {
        name: 'Delete the project?',
        description: 'Its reports go with it, and cannot be brought back.',
      }),
    ).toBeTruthy()
  })

  test('gives Cancel the focus as it opens, so Enter changes nothing', async () => {
    render(remove())
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' })))
  })

  test('calls for the action from its button, and stays until the app closes it', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(remove({ onConfirm, onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Delete project' }))
    expect(onConfirm).toHaveBeenCalledOnce()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('asks to close once from Cancel, and calls for nothing', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(remove({ onConfirm, onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('says Cancel in the words the app set', () => {
    render(<UiProvider labels={CHINESE}>{remove()}</UiProvider>)
    expect(screen.getByRole('button', { name: '取消' })).toBeTruthy()
  })

  test('holds only its two buttons, Cancel and the action', () => {
    render(remove())
    const confirm = screen.getByRole('alertdialog', { name: 'Delete the project?' })
    expect(
      within(confirm)
        .getAllByRole('button')
        .map((button) => button.textContent),
    ).toEqual(['Cancel', 'Delete project'])
  })

  test('asks to close once on Escape, as Cancel does, and calls for nothing', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(remove({ onConfirm, onOpenChange }))
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' })))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(onConfirm).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('asks nothing on Escape while busy', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(remove({ busy: true, onOpenChange }))
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' })))
    await user.keyboard('{Escape}')
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('keeps the focus on Cancel through a press outside it', async () => {
    const user = userEvent.setup()
    render(remove())
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    await waitFor(() => expect(document.activeElement).toBe(cancel))
    await user.click(layerOutside(screen.getByRole('alertdialog', { name: 'Delete the project?' })))
    expect(document.activeElement).toBe(cancel)
  })

  test('is never answered by a press outside it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(remove({ onOpenChange }))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('while busy, says its action is under way, and neither it nor Cancel answers', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(remove({ busy: true, onConfirm, onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Delete project in progress' }))
    await user.click(screen.getByRole('button', { name: 'Cancel' }))
    await user.keyboard('{Escape}')
    expect(onConfirm).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
  })

  test('says it has closed once it has gone from the document', async () => {
    const onClosed = vi.fn()
    const { rerender } = render(remove({ onClosed }))
    rerender(remove({ open: false, onClosed }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })
})
