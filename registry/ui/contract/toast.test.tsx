import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'
import type { ToastMessage } from './toast'
import { useToast } from './toast'

// A toast stays for as long as its style says, and comes and goes on a transition. The clock is
// the test's, so waiting is a step of it.

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true })
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
  vi.restoreAllMocks()
})

const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime })

/**
 * Steps the clock by `ms`, then lets what waits on it finish: a toast that has gone is taken
 * out once its transition has ended, which Base UI learns of a step later.
 */
const wait = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms)
  })

/** Long enough for a toast to come or go, and well short of any style's time for one to stay. */
const settle = () => wait(1000)

/** Longer than any style keeps a toast. */
const outlast = async () => {
  await wait(30_000)
  await settle()
}

/** A button that raises a toast saying `message`, numbered after the first so each is told apart. */
function Raise({ message }: { message: ToastMessage }) {
  const toast = useToast()
  const [count, setCount] = useState(0)
  return (
    <button
      type="button"
      onClick={() => {
        toast(count === 0 ? message : { ...message, title: `${message.title} ${count + 1}` })
        setCount(count + 1)
      }}
    >
      Raise
    </button>
  )
}

/** The toasts a reader can reach: those beyond a style's limit wait, inert, out of reach. */
const reachable = () => screen.queryAllByRole('dialog').filter((toast) => !toast.closest('[inert]'))

describe.each(EACH_STYLE)('a toast drawn by %s', (_, { UiProvider }) => {
  test('says nothing until it is asked to', () => {
    render(
      <UiProvider>
        <Raise message={{ title: 'Copied' }} />
      </UiProvider>,
    )
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByRole('alertdialog', { hidden: true })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('shows its title and what it says, as a dialog in the notifications landmark, told politely', async () => {
    const pointer = user()
    render(
      <UiProvider>
        <Raise message={{ title: 'Copied', description: 'Invite link' }} />
      </UiProvider>,
    )
    await pointer.click(screen.getByRole('button', { name: 'Raise' }))
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(region.getAttribute('aria-live')).toBe('polite')
    expect(within(region).getByRole('dialog', { name: 'Copied', description: 'Invite link' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('may say only its title, and is told politely unless it is a failure', async () => {
    const pointer = user()
    render(
      <UiProvider>
        <Raise message={{ title: 'Saved' }} />
      </UiProvider>,
    )
    await pointer.click(screen.getByRole('button', { name: 'Raise' }))
    const toast = screen.getByRole('dialog', { name: 'Saved' })
    expect(toast.getAttribute('aria-describedby')).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('tells of a failure at once, as an alert', async () => {
    const keyboard = user()
    render(
      <UiProvider>
        <Raise message={{ tone: 'danger', title: 'Could not save', description: 'The name is taken' }} />
      </UiProvider>,
    )
    await keyboard.click(screen.getByRole('button', { name: 'Raise' }))
    const alert = screen.getByRole('alert')
    expect(alert.textContent).toContain('Could not save')
    expect(alert.textContent).toContain('The name is taken')
    // The toast itself is an alert dialog, kept from a screen reader until the keyboard goes to the toasts, so it is not read twice.
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await keyboard.keyboard('{F6}')
    expect(screen.getByRole('alertdialog', { name: 'Could not save', description: 'The name is taken' })).toBeTruthy()
  })

  test('closes by its close button', async () => {
    const pointer = user()
    render(
      <UiProvider>
        <Raise message={{ title: 'Copied' }} />
      </UiProvider>,
    )
    await pointer.click(screen.getByRole('button', { name: 'Raise' }))
    // Its close button is reached as Base UI has it reached, from the landmark F6 goes to.
    await pointer.keyboard('{F6}')
    const toast = screen.getByRole('dialog', { name: 'Copied' })
    await pointer.click(within(toast).getByRole('button', { name: 'Close' }))
    await settle()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('says its words in the language the app set', async () => {
    const pointer = user()
    render(
      <UiProvider labels={CHINESE}>
        <Raise message={{ title: '已复制' }} />
      </UiProvider>,
    )
    await pointer.click(screen.getByRole('button', { name: 'Raise' }))
    const region = screen.getByRole('region', { name: '通知' })
    await pointer.keyboard('{F6}')
    const toast = within(region).getByRole('dialog', { name: '已复制' })
    await pointer.click(within(toast).getByRole('button', { name: '关闭' }))
    await settle()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('goes by itself once its time is up', async () => {
    const pointer = user()
    render(
      <UiProvider>
        <Raise message={{ title: 'Copied' }} />
      </UiProvider>,
    )
    await pointer.click(screen.getByRole('button', { name: 'Raise' }))
    await settle()
    expect(screen.getByRole('dialog', { name: 'Copied' })).toBeTruthy()
    await outlast()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('stacks several, the newest in reach, up to as many as the style shows at once', async () => {
    const pointer = user()
    render(
      <UiProvider>
        <Raise message={{ title: 'Copied' }} />
      </UiProvider>,
    )
    const raise = screen.getByRole('button', { name: 'Raise' })
    for (let i = 0; i < 3; i++) await pointer.click(raise)
    expect(reachable()).toHaveLength(3)
    for (let i = 0; i < 9; i++) await pointer.click(raise)
    const shown = reachable().length
    expect(shown).toBeGreaterThanOrEqual(3)
    expect(shown).toBeLessThan(12)
    await pointer.click(raise)
    expect(reachable()).toHaveLength(shown)
    expect(screen.getByRole('dialog', { name: 'Copied 13' }).closest('[inert]')).toBeNull()
  })
})

test('a component asking for toasts outside any UiProvider is told it needs one', () => {
  vi.spyOn(console, 'error').mockImplementation(() => {})
  expect(() => render(<Raise message={{ title: 'Copied' }} />)).toThrow(/UiProvider/)
})
