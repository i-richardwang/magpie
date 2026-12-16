import { act, render, renderHook, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, test, vi } from 'vitest'

import { pressOutside } from '../../../testing/modal'
import { EACH_STYLE } from '../../../testing/styles'
import type { Style } from './components'
import type { DraftState } from './form'
import { useDraft } from './form'
import { CHINESE } from './labels-zh'

/** A draft held in one state, to look at what a footer makes of it. */
const held = (state: Partial<DraftState> = {}): DraftState => ({
  ready: false,
  changed: false,
  saving: false,
  error: null,
  reset: () => {},
  ...state,
})

/** A workspace's name, saved by `action`, which may fail, under the UiProvider whose toast confirms a save. */
function Workspace({ ui, action }: { ui: Style; action: (name: string) => Promise<unknown> }) {
  const { PageForm, SettingRow, Input } = ui
  const form = useDraft({ name: 'North' }, { filled: (draft) => draft.name.trim() !== '' })
  return (
    <PageForm
      form={form}
      onSubmit={(event) => {
        event.preventDefault()
        if (form.ready) void form.save((draft) => action(draft.name), { done: 'Saved', failed: "Couldn't save" })
      }}
    >
      <SettingRow label="Name">
        <Input value={form.draft.name} onValueChange={(name) => form.patch({ name })} />
      </SettingRow>
    </PageForm>
  )
}

/** A dialog renaming a project, its fields a DialogForm or not. */
function Rename(props: {
  ui: Style
  onOpenChange: (open: boolean) => void
  form: boolean
  onSave?: (() => void) | undefined
}) {
  const { Dialog, DialogBody, DialogForm, DialogFormFooter, SettingRow, Input } = props.ui
  const [name, setName] = useState('North')
  const field = (
    <SettingRow label="Name">
      <Input value={name} onValueChange={setName} />
    </SettingRow>
  )
  return (
    <Dialog open onOpenChange={props.onOpenChange} title="Rename project">
      {props.form ? (
        <DialogForm
          onSubmit={(event) => {
            event.preventDefault()
            props.onSave?.()
          }}
        >
          <DialogBody>{field}</DialogBody>
          <DialogFormFooter form={held({ ready: name !== 'North', changed: name !== 'North' })}>
            Rename
          </DialogFormFooter>
        </DialogForm>
      ) : (
        <DialogBody>{field}</DialogBody>
      )}
    </Dialog>
  )
}

describe.each(EACH_STYLE)('a form saving a draft, drawn by %s', (_, ui) => {
  const { PageForm, PageFormSkeleton, SettingRow, Input, UiProvider } = ui

  const explain = (error: unknown) =>
    error instanceof Error && error.message === 'taken' ? 'That name is taken' : undefined

  test('compares draft fields by value regardless of their insertion order', () => {
    const form = renderHook(() => useDraft({ name: 'Oak', ranks: [1, 2] }), { wrapper: UiProvider })
    act(() => form.result.current.set({ ranks: [1, 2], name: 'Oak' }))
    expect(form.result.current.changed).toBe(false)
    act(() => form.result.current.patch({ ranks: [2, 1] }))
    expect(form.result.current.ready).toBe(true)
  })

  test('admits one submission at a time, including within the same event', async () => {
    const form = renderHook(() => useDraft<string, 'delete'>('initial'), { wrapper: UiProvider })
    const saving = Promise.withResolvers<void>()
    const save = vi.fn(() => saving.promise)
    const remove = vi.fn(async () => {})
    const says = { done: 'Saved', failed: 'Could not save' }
    act(() => form.result.current.set('first'))
    act(() => {
      void form.result.current.save(save, says)
      void form.result.current.save(save, says)
      void form.result.current.run('delete', remove, 'Could not delete')
    })
    act(() => form.result.current.set('second'))
    expect(save).toHaveBeenCalledExactlyOnceWith('first')
    expect(remove).not.toHaveBeenCalled()
    expect(form.result.current.saving).toBe(true)
    await act(async () => saving.resolve())
    expect(form.result.current.ready).toBe(true)
    await act(() => form.result.current.save(save, says))
    act(() => form.result.current.reset())
    expect(save).toHaveBeenLastCalledWith('second')
    expect(form.result.current.draft).toBe('second')
  })

  test('admits a retry after failure, and once an action has left, nothing more until the draft changes', async () => {
    const form = renderHook(() => useDraft<string, 'delete'>('initial'), { wrapper: UiProvider })
    const remove = vi.fn<() => Promise<void>>().mockRejectedValueOnce(new Error()).mockResolvedValue(undefined)
    const leave = vi.fn()
    const submit = () => form.result.current.run('delete', remove, 'Could not delete', leave)
    await act(submit)
    expect(form.result.current.error).toBe('Could not delete')
    expect(form.result.current.pending).toBeNull()
    await act(submit)
    expect(form.result.current.error).toBeNull()
    expect(form.result.current.pending).toBeNull()
    expect(leave).toHaveBeenCalledOnce()
    // Pressed again while the dialog it left closes.
    await act(submit)
    expect(remove).toHaveBeenCalledTimes(2)
    act(() => form.result.current.set('changed'))
    await act(submit)
    expect(remove).toHaveBeenCalledTimes(3)
  })

  test('offers Save no more as the dialog a save left closes, though typed into meanwhile, and again once the draft changes', async () => {
    const form = renderHook(() => useDraft('initial'), { wrapper: UiProvider })
    const saving = Promise.withResolvers<void>()
    const save = vi.fn((_: string) => saving.promise)
    const leave = vi.fn()
    const says = { done: 'Saved', failed: 'Could not save', leave }
    act(() => form.result.current.set('first'))
    act(() => {
      void form.result.current.save(save, says)
    })
    act(() => form.result.current.set('typed while it saved'))
    await act(async () => saving.resolve())
    expect(leave).toHaveBeenCalledOnce()
    expect(form.result.current).toMatchObject({ saving: false, pending: null, changed: true, ready: false })
    await act(() => form.result.current.save(save, says))
    expect(save).toHaveBeenCalledOnce()
    act(() => form.result.current.set('second'))
    expect(form.result.current.ready).toBe(true)
    await act(() => form.result.current.save(save, says))
    expect(save).toHaveBeenLastCalledWith('second')
  })

  test('starts again from the record it is given, keeping what is typed while it is the same one', async () => {
    const form = renderHook(({ id, initial }) => useDraft(initial, { key: id }), {
      initialProps: { id: 1, initial: { name: 'Oak' } },
      wrapper: UiProvider,
    })
    act(() => form.result.current.patch({ name: 'Elm' }))
    form.rerender({ id: 1, initial: { name: 'Oak, read again' } })
    expect(form.result.current.draft).toEqual({ name: 'Elm' })

    const saving = Promise.withResolvers<void>()
    act(() => {
      void form.result.current.save(() => saving.promise, { done: 'Saved', failed: 'Could not save' })
    })
    expect(form.result.current.saving).toBe(true)
    form.rerender({ id: 2, initial: { name: 'Ash' } })
    expect(form.result.current).toMatchObject({ draft: { name: 'Ash' }, changed: false, saving: false, error: null })
    // The first record's save, ending, changes nothing of the second's draft.
    await act(async () => saving.resolve())
    act(() => form.result.current.patch({ name: 'Oak' }))
    expect(form.result.current).toMatchObject({ changed: true, ready: true })
  })

  test('offers Save once the draft has changed and is filled, and not once it is as saved', async () => {
    const user = userEvent.setup()
    render(
      <UiProvider>
        <Workspace ui={ui} action={async () => {}} />
      </UiProvider>,
    )
    const save = screen.getByRole('button', { name: 'Save' })
    expect(save.getAttribute('aria-disabled')).toBe('true')
    const name = screen.getByRole('textbox', { name: 'Name' })
    await user.type(name, ' office')
    expect(save.getAttribute('aria-disabled')).toBe('false')
    await user.clear(name)
    expect(save.getAttribute('aria-disabled')).toBe('true')
    await user.type(name, 'North')
    expect(save.getAttribute('aria-disabled')).toBe('true')
  })

  test('saves from Save, confirms it, and offers it no more until the draft changes again', async () => {
    const user = userEvent.setup()
    const action = vi.fn(async () => {})
    render(
      <UiProvider>
        <Workspace ui={ui} action={action} />
      </UiProvider>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Name' }), ' office')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(action).toHaveBeenCalledExactlyOnceWith('North office')
    expect(await screen.findByText('Saved')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-disabled')).toBe('true')
  })

  test('says why the save failed, in the app’s words, and keeps the draft', async () => {
    const user = userEvent.setup()
    render(
      <UiProvider explain={explain}>
        <Workspace ui={ui} action={() => Promise.reject(new Error('taken'))} />
      </UiProvider>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Name' }), ' office')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect((await screen.findByRole('alert')).textContent).toBe('That name is taken')
    expect(screen.getByRole('textbox', { name: 'Name' })).toHaveProperty('value', 'North office')
  })

  test('says what failed where the app has no words for why', async () => {
    const user = userEvent.setup()
    render(
      <UiProvider>
        <Workspace ui={ui} action={() => Promise.reject(new Error('down'))} />
      </UiProvider>,
    )
    await user.type(screen.getByRole('textbox', { name: 'Name' }), ' office')
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect((await screen.findByRole('alert')).textContent).toBe("Couldn't save")
  })

  test('shows the save under way on Save, which takes no press while it is', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <PageForm form={held({ ready: false, changed: true, saving: true })} onSubmit={onSubmit}>
        <p>a field</p>
      </PageForm>,
    )
    await user.click(screen.getByRole('button', { name: 'Save in progress' }))
    expect(onSubmit).not.toHaveBeenCalled()
  })

  test('checks its fields as it is submitted, and focuses a wrong one instead of saving', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn((event: React.FormEvent) => event.preventDefault())
    render(
      <PageForm form={held({ ready: true, changed: true })} onSubmit={onSubmit}>
        <SettingRow label="Name" missing="A name is needed">
          <Input required defaultValue="" />
        </SettingRow>
      </PageForm>,
    )
    await user.click(screen.getByRole('button', { name: 'Save' }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(document.activeElement).toBe(screen.getByRole('textbox', { name: 'Name' }))
    expect(screen.getByText('A name is needed')).toBeTruthy()
  })

  test('says Save in the app’s words', () => {
    render(
      <UiProvider labels={CHINESE}>
        <PageForm form={held({ ready: true, changed: true })} onSubmit={() => {}}>
          <p>a field</p>
        </PageForm>
      </UiProvider>,
    )
    expect(screen.getByRole('button', { name: '保存' })).toBeTruthy()
  })

  test('holds no footer while its values are first read, and hides what it holds', () => {
    const { container } = render(
      <PageFormSkeleton>
        <p>a field held</p>
      </PageFormSkeleton>,
    )
    expect(screen.queryByRole('button')).toBeNull()
    expect(container.firstElementChild?.getAttribute('aria-hidden')).toBe('true')
    expect(container.textContent).toBe('a field held')
  })

  test('keeps a dialog holding a DialogForm from a press outside, and still closes it on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Rename ui={ui} onOpenChange={onOpenChange} form />)
    await pressOutside(user, screen.getByRole('dialog', { name: 'Rename project' }))
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('textbox', { name: 'Name' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('closes the dialog on Escape with the focus on a submit that is not ready', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<Rename ui={ui} onOpenChange={onOpenChange} form />)
    const rename = screen.getByRole('button', { name: 'Rename' })
    expect(rename.getAttribute('aria-disabled')).toBe('true')
    act(() => rename.focus())
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('lets the dialog close on a press outside once its DialogForm has gone', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    const { rerender } = render(<Rename ui={ui} onOpenChange={onOpenChange} form />)
    rerender(<Rename ui={ui} onOpenChange={onOpenChange} form={false} />)
    await pressOutside(user, screen.getByRole('dialog', { name: 'Rename project' }))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('submits a dialog’s form from its footer’s Save, in the caller’s words, once the draft is ready', async () => {
    const user = userEvent.setup()
    const onSave = vi.fn()
    render(<Rename ui={ui} onOpenChange={() => {}} form onSave={onSave} />)
    const save = screen.getByRole('button', { name: 'Rename' })
    expect(save.getAttribute('aria-disabled')).toBe('true')
    await user.type(screen.getByRole('textbox', { name: 'Name' }), ' office')
    await user.click(save)
    expect(onSave).toHaveBeenCalledOnce()
  })
})
