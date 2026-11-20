import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { useAction } from './action'

/** A work the test settles itself: it runs until `done` or `fail` is called. */
function settled() {
  let done = () => {}
  let fail = (_: unknown) => {}
  const work = () =>
    new Promise<void>((resolve, reject) => {
      done = resolve
      fail = reject
    })
  return { work, done: () => act(async () => done()), fail: (cause: unknown) => act(async () => fail(cause)) }
}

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
    const { work, done } = settled()
    render(
      <UiProvider>
        <Choices work={work} />
      </UiProvider>,
    )
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Weekly' }))
    expect(screen.getByText('Saving: Weekly')).toBeTruthy()
    await done()
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('raises what failed as a danger toast, with why in the app’s words, and says nothing is under way', async () => {
    const user = userEvent.setup()
    const { work, fail } = settled()
    render(
      <UiProvider explain={(error) => (error instanceof Error ? error.message : undefined)}>
        <Choices work={work} />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Daily' }))
    await fail(new Error('The schedule is locked'))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Could not change the schedule')
    expect(alert.textContent).toContain('The schedule is locked')
    expect(screen.getByText('Saving: nothing')).toBeTruthy()
  })

  test('says only what failed where the app cannot explain why', async () => {
    const user = userEvent.setup()
    const { work, fail } = settled()
    render(
      <UiProvider>
        <Choices work={work} />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: 'Daily' }))
    await fail(new Error('Internal'))
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Could not change the schedule')
    expect(alert.textContent).not.toContain('Internal')
  })
})
