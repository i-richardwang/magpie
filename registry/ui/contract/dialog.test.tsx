import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { pressOutside, testModal } from '../../../testing/modal'
import { gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

describe.each(EACH_STYLE)('a Dialog drawn by %s', (_, ui) => {
  const { Dialog, DialogBody, DialogFooter, Button } = ui
  testModal(ui, {
    draw: (props) => (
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
    ),
    title: 'Rename project',
    description: 'The new name shows everywhere the project is listed.',
    field: 'Name',
    action: 'Save',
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

  test('keeps the focus on Cancel through a press outside it', async () => {
    const user = userEvent.setup()
    render(remove())
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    await waitFor(() => expect(document.activeElement).toBe(cancel))
    await pressOutside(user, screen.getByRole('alertdialog', { name: 'Delete the project?' }))
    expect(document.activeElement).toBe(cancel)
  })

  test('is never answered by a press outside it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(remove({ onOpenChange }))
    await pressOutside(user, screen.getByRole('alertdialog', { name: 'Delete the project?' }))
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('while busy, says its action is under way, and neither it, Cancel nor Escape answers', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    const onOpenChange = vi.fn()
    render(remove({ busy: true, onConfirm, onOpenChange }))
    const cancel = screen.getByRole('button', { name: 'Cancel' })
    await waitFor(() => expect(document.activeElement).toBe(cancel))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Delete project in progress' }))
    await user.click(cancel)
    expect(onConfirm).not.toHaveBeenCalled()
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alertdialog', { name: 'Delete the project?' })).toBeTruthy()
  })

  test('says it has closed once it has gone from the document', async () => {
    const onClosed = vi.fn()
    const { rerender } = render(remove({ onClosed }))
    rerender(remove({ open: false, onClosed }))
    await gone('alertdialog')
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })
})
