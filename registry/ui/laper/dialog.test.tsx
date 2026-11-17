import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Dialog, DialogBody, DialogForm } from './dialog'

afterEach(cleanup)

/** What Base UI lays under the dialog, found as the document's presentation layer, not by a name. */
const pressOutside = (user: ReturnType<typeof userEvent.setup>) => {
  const [backdrop] = screen.getAllByRole('presentation', { hidden: true })
  if (!backdrop) throw new Error('No layer under the dialog to press')
  return user.click(backdrop)
}

describe('a dialog holding drafts (D11)', () => {
  const rename = (onOpenChange: (open: boolean) => void, form: boolean) => (
    <Dialog open onOpenChange={onOpenChange} title="Rename project">
      <DialogBody>
        {form ? (
          <DialogForm onSubmit={() => {}}>
            <input aria-label="Name" />
          </DialogForm>
        ) : (
          <input aria-label="Name" />
        )}
      </DialogBody>
    </Dialog>
  )

  test('refuses a press outside while it holds a DialogForm, and still closes on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(rename(onOpenChange, true))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('closes on a press outside once its DialogForm has gone', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(rename(onOpenChange, true))
    rerender(rename(onOpenChange, false))
    await pressOutside(user)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })
})
