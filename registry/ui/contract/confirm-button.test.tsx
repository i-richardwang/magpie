import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

afterEach(cleanup)

describe.each(EACH_STYLE)('a ConfirmButton drawn by %s', (_, { ConfirmButton, UiProvider }) => {
  test('is a button saying what it does, which asks first and does it only when the action is confirmed', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(
      <ConfirmButton
        label="Delete"
        confirmLabel="Delete project"
        description="Its reports go with it."
        onConfirm={onConfirm}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    const question = await screen.findByRole('alertdialog', { name: 'Delete?', description: 'Its reports go with it.' })
    expect(onConfirm).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Delete project' }))
    expect(onConfirm).toHaveBeenCalledOnce()
    await waitFor(() => expect(question.isConnected).toBe(false))
  })

  test('does nothing when the question is answered with Cancel, or Escape', async () => {
    const user = userEvent.setup()
    const onConfirm = vi.fn()
    render(<ConfirmButton label="Delete" confirmLabel="Delete project" onConfirm={onConfirm} />)
    const button = screen.getByRole('button', { name: 'Delete' })
    await user.click(button)
    await user.click(await screen.findByRole('button', { name: 'Cancel' }))
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    await user.click(button)
    await screen.findByRole('alertdialog')
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull())
    expect(onConfirm).not.toHaveBeenCalled()
  })

  test('asks nothing while disabled, or while its action runs, and says that it runs', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const { rerender } = render(<ConfirmButton disabled label="Delete" confirmLabel="Delete" onConfirm={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Delete' }))
    rerender(<ConfirmButton loading label="Delete" confirmLabel="Delete" onConfirm={() => {}} />)
    await user.click(screen.getByRole('button', { name: 'Delete in progress' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
  })

  test('asks in the words the app set', async () => {
    const user = userEvent.setup()
    render(
      <UiProvider labels={CHINESE}>
        <ConfirmButton label="删除" confirmLabel="删除" onConfirm={() => {}} />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: '删除' }))
    expect(await screen.findByRole('alertdialog', { name: '确定删除？' })).toBeTruthy()
  })
})
