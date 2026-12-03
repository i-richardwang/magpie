import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { pressOutside, testModal } from '../../../testing/modal'
import { gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'
import { CHINESE } from './labels-zh'

/** A page that opens a dialog from a button named Rename, the dialog's one control its Save. */
function Renaming({ ui: { Dialog, DialogFooter, Button } }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Button onClick={() => setOpen(true)}>Rename</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Rename project">
        <DialogFooter>
          <Button variant="primary">Save</Button>
        </DialogFooter>
      </Dialog>
    </>
  )
}

/**
 * Rows a page lists, each with a menu whose "Delete…" asks first, in a confirm the page holds,
 * and an Edit that opens a dialog the page holds, whose own Delete deletes the row outright.
 */
function Rows({ ui }: { ui: Style }) {
  const { Menu, MenuItem, Button, ConfirmDialog, Dialog, DialogFooter } = ui
  const [rows, setRows] = useState(['Ada', 'Bo', 'Cy'])
  const [asked, setAsked] = useState<string | null>(null)
  const [editing, setEditing] = useState<string | null>(null)
  const remove = (row: string | null) => setRows((all) => all.filter((each) => each !== row))
  return (
    <>
      {rows.map((row) => (
        <p key={row}>
          <Menu trigger={<Button>{`More for ${row}`}</Button>}>
            <MenuItem onClick={() => setAsked(row)}>Delete…</MenuItem>
          </Menu>
          <Button onClick={() => setEditing(row)}>{`Edit ${row}`}</Button>
        </p>
      ))}
      <ConfirmDialog
        open={asked !== null}
        onOpenChange={() => setAsked(null)}
        title="Delete?"
        confirmLabel="Delete"
        onConfirm={() => {
          remove(asked)
          setAsked(null)
        }}
      />
      <Dialog open={editing !== null} onOpenChange={() => setEditing(null)} title="Edit">
        <DialogFooter>
          <Button
            onClick={() => {
              remove(editing)
              setEditing(null)
            }}
          >
            Delete
          </Button>
        </DialogFooter>
      </Dialog>
    </>
  )
}

/** A dialog that lists tags, each with a menu whose Remove takes the tag out of the dialog. */
function Tags({ ui: { Dialog, DialogFooter, Menu, MenuItem, Button } }: { ui: Style }) {
  const [tags, setTags] = useState(['Red', 'Blue'])
  return (
    <Dialog open onOpenChange={() => {}} title="Tags">
      {tags.map((tag) => (
        <Menu key={tag} trigger={<Button>{`Options for ${tag}`}</Button>}>
          <MenuItem onClick={() => setTags((all) => all.filter((each) => each !== tag))}>Remove</MenuItem>
        </Menu>
      ))}
      <DialogFooter>
        <Button variant="primary">Save</Button>
      </DialogFooter>
    </Dialog>
  )
}

describe.each(EACH_STYLE)('a dialog the page holds, drawn by %s, opened from a row', (_, ui) => {
  const focused = (name: string) =>
    waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name })))

  test('gives the focus, once its row has gone, to the nearest control left, from a menu’s row too', async () => {
    const user = userEvent.setup()
    render(<Rows ui={ui} />)
    await user.click(screen.getByRole('button', { name: 'More for Bo' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete…' }))
    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    await gone('alertdialog')
    await focused('More for Cy')

    await user.click(screen.getByRole('button', { name: 'Edit Cy' }))
    await user.click(await screen.findByRole('button', { name: 'Delete' }))
    await gone('dialog')
    // The last row's next is none: the control before it.
    await focused('Edit Ada')
  })

  test('gives the focus back to what opened the menu it was asked from, where that is still there', async () => {
    const user = userEvent.setup()
    render(<Rows ui={ui} />)
    await user.click(screen.getByRole('button', { name: 'More for Bo' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete…' }))
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    await gone('alertdialog')
    await focused('More for Bo')
  })
})

describe.each(EACH_STYLE)('a menu in a Dialog drawn by %s', (_, ui) => {
  const focused = (name: string) =>
    waitFor(() => expect(document.activeElement).toBe(screen.getByRole('button', { name })))

  test('gives the focus back to its trigger in the dialog, or once that has gone, to the next control in it', async () => {
    const user = userEvent.setup()
    render(<Tags ui={ui} />)
    await user.click(screen.getByRole('button', { name: 'Options for Red' }))
    await screen.findByRole('menuitem', { name: 'Remove' })
    await user.keyboard('{Escape}')
    await gone('menu')
    await focused('Options for Red')
    expect(screen.getByRole('dialog', { name: 'Tags' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Options for Red' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Remove' }))
    await gone('menu')
    await focused('Options for Blue')
  })
})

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

  test('takes the focus itself as it opens, lighting none of its controls, as a Sheet and a Drawer do', async () => {
    const user = userEvent.setup()
    render(<Renaming ui={ui} />)
    await user.click(screen.getByRole('button', { name: 'Rename' }))
    const dialog = await screen.findByRole('dialog', { name: 'Rename project' })
    await waitFor(() => expect(document.activeElement).toBe(dialog))
    await user.keyboard('{Escape}')
    await gone('dialog')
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
