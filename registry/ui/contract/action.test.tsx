import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { useAction } from './action'

/** Two choices of a list, each saved by a press, saying which is being saved. */
function Choices({ work }: { work: () => Promise<void> }) {
  const { pending, run } = useAction<string>()
  return (
    <>
      <p>Saving: {pending ?? 'nothing'}</p>
      {['Daily', 'Weekly'].map((choice) => (
        <button key={choice} type="button" onClick={() => run(choice, work, 'Could not change the schedule')}>
          {choice}
        </button>
      ))}
    </>
  )
}

describe.each(EACH_STYLE)('an action run by useAction, drawn by %s', (_, { UiProvider }) => {
  test('says what is under way while it runs, and nothing once it is done, raising no toast', async () => {
    const user = userEvent.setup()
    const saving = Promise.withResolvers<void>()
    render(
      <UiProvider>
        <Choices work={() => saving.promise} />
      </UiProvider>,
    )
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Weekly' }))
    expect(screen.getByText('Saving: Weekly')).toBeTruthy()
    await act(async () => saving.resolve())
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test.each([true, false])(
    'keeps the latest unfinished choice when the first finishes first: %s',
    async (firstEndsFirst) => {
      const user = userEvent.setup()
      const daily = Promise.withResolvers<void>()
      const weekly = Promise.withResolvers<void>()
      const work = vi.fn<() => Promise<void>>().mockReturnValueOnce(daily.promise).mockReturnValueOnce(weekly.promise)
      render(
        <UiProvider>
          <Choices work={work} />
        </UiProvider>,
      )
      await user.click(screen.getByRole('button', { name: 'Daily' }))
      await user.click(screen.getByRole('button', { name: 'Weekly' }))
      expect(screen.getByText('Saving: Weekly')).toBeTruthy()
      const first = firstEndsFirst ? daily : weekly
      const remaining = firstEndsFirst ? weekly : daily
      await act(async () => first.resolve())
      expect(screen.getByText(firstEndsFirst ? 'Saving: Weekly' : 'Saving: Daily')).toBeTruthy()
      await act(async () => remaining.resolve())
      expect(screen.getByText('Saving: nothing')).toBeTruthy()
    },
  )

  test('raises what failed as a danger toast, with why in the app’s words, and says nothing is under way', async () => {
    const user = userEvent.setup()
    const saving = Promise.withResolvers<void>()
    render(
      <UiProvider explain={(error) => (error instanceof Error ? error.message : undefined)}>
        <Choices work={() => saving.promise} />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Daily' }))
    await act(async () => saving.reject(new Error('The schedule is locked')))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Could not change the schedule')
    expect(alert.textContent).toContain('The schedule is locked')
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
  })

  test('says only what failed where the app cannot explain why', async () => {
    const user = userEvent.setup()
    const saving = Promise.withResolvers<void>()
    render(
      <UiProvider>
        <Choices work={() => saving.promise} />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Daily' }))
    await act(async () => saving.reject(new Error('Internal')))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Could not change the schedule')
    expect(alert.textContent).not.toContain('Internal')
  })
})
