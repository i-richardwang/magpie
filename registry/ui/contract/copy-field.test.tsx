import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { COPIED_MS } from './copy'

// The clipboard is the test's: a user-event setup installs one of its own, so each test puts
// its own in after it. The clock is the test's too, so the time a copy stays fresh is a step.

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

/** A user, and a clipboard that takes what is written, or refuses it. */
function setup(refuse = false) {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
  const writeText = vi.fn((_: string) => (refuse ? Promise.reject(new Error('Denied')) : Promise.resolve()))
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return { user, writeText }
}

const wait = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms)
  })

const COMMAND = 'curl -fsSL https://example.com/install.sh | sh'

describe.each(EACH_STYLE)('a CopyField drawn by %s', (_, { CopyField, UiProvider }) => {
  const renderCommand = () =>
    render(
      <UiProvider>
        <CopyField label="Install command" value={COMMAND} />
      </UiProvider>,
    )

  test('shows its value and not its label, with a button named for what it copies', () => {
    renderCommand()
    expect(screen.queryByText('Install command')).toBeNull()
    expect(screen.getByText(COMMAND)).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Copy Install command' })).toBeTruthy()
  })

  test('reads its value out with the button that copies it', () => {
    renderCommand()
    const named = screen.queryByRole('button', { name: (name) => name.includes(COMMAND) })
    const described = screen.queryByRole('button', { name: 'Copy Install command', description: COMMAND })
    expect(named ?? described).toBeTruthy()
  })

  test('copies its value whole when pressed, and says so politely in the notifications', async () => {
    const { user, writeText } = setup()
    renderCommand()
    await user.click(screen.getByRole('button', { name: 'Copy Install command' }))
    expect(writeText).toHaveBeenCalledExactlyOnceWith(COMMAND)
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(await within(region).findByRole('dialog', { name: 'Copied', description: 'Install command' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('says at once, as an alert, that it could not copy', async () => {
    const { user } = setup(true)
    renderCommand()
    await user.click(screen.getByRole('button', { name: 'Copy Install command' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Copy failed')
  })

  test('is marked as having just copied for its time, and no longer', async () => {
    const { user } = setup()
    renderCommand()
    const button = screen.getByRole('button', { name: 'Copy Install command' })
    await user.click(button)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await wait(COPIED_MS + 100)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('copies by the keyboard', async () => {
    const { user, writeText } = setup()
    renderCommand()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy Install command' }))
    await user.keyboard('{Enter}')
    expect(writeText).toHaveBeenCalledExactlyOnceWith(COMMAND)
  })
})
