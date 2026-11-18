import { act, cleanup, render, screen, within } from '@testing-library/react'
import userEvent, { PointerEventsCheckLevel } from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { COPIED_MS } from './copy'
import { CHINESE } from './labels-zh'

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
function setup({
  refuse = false,
  pointerEventsCheck = PointerEventsCheckLevel.EachApiCall,
}: {
  refuse?: boolean
  pointerEventsCheck?: PointerEventsCheckLevel
} = {}) {
  const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime, pointerEventsCheck })
  const writeText = vi.fn((_: string) => (refuse ? Promise.reject(new Error('Denied')) : Promise.resolve()))
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return { user, writeText }
}

const wait = (ms: number) =>
  act(async () => {
    vi.advanceTimersByTime(ms)
  })

describe.each(EACH_STYLE)('a CopyButton drawn by %s', (_, { CopyButton, UiProvider }) => {
  const renderKey = (props: { onClick?: () => void; disabled?: boolean } = {}) =>
    render(
      <UiProvider>
        <CopyButton label="API key" value="sk-test-0001" {...props} />
      </UiProvider>,
    )

  test('is a button named for what it copies', () => {
    renderKey()
    expect(screen.getByRole('button', { name: 'Copy API key' }).getAttribute('type')).toBe('button')
  })

  test('copies its value when pressed, and says so politely in the notifications', async () => {
    const { user, writeText } = setup()
    renderKey()
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(writeText).toHaveBeenCalledExactlyOnceWith('sk-test-0001')
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(region.getAttribute('aria-live')).toBe('polite')
    expect(await within(region).findByRole('dialog', { name: 'Copied', description: 'API key' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('says at once, as an alert, that it could not copy', async () => {
    const { user } = setup({ refuse: true })
    renderKey()
    const button = screen.getByRole('button', { name: 'Copy API key' })
    await user.click(button)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Copy failed')
    expect(alert.textContent).toContain('API key')
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('is marked as having just copied for its time, and no longer', async () => {
    const { user } = setup()
    renderKey()
    const button = screen.getByRole('button', { name: 'Copy API key' })
    await user.click(button)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await wait(COPIED_MS - 100)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await wait(200)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('copies by the keyboard, on Enter and on Space', async () => {
    const { user, writeText } = setup()
    renderKey()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy API key' }))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(writeText).toHaveBeenCalledTimes(2)
  })

  test('runs the caller’s press too', async () => {
    const { user, writeText } = setup()
    const onClick = vi.fn()
    renderKey({ onClick })
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(writeText).toHaveBeenCalledOnce()
  })

  test('does nothing while disabled', async () => {
    const { user, writeText } = setup({ pointerEventsCheck: PointerEventsCheckLevel.Never })
    const onClick = vi.fn()
    renderKey({ onClick, disabled: true })
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(onClick).not.toHaveBeenCalled()
    expect(writeText).not.toHaveBeenCalled()
  })

  test('says its words in the language the app set', async () => {
    const { user } = setup()
    render(
      <UiProvider labels={CHINESE}>
        <CopyButton label="密钥" value="sk-test-0001" />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: CHINESE.copy('密钥') }))
    expect(await screen.findByRole('dialog', { name: CHINESE.copied, description: '密钥' })).toBeTruthy()
  })
})
