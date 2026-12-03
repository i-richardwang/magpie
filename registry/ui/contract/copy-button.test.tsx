import { render, screen, within } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { stubClipboard } from '../../../testing/page'
import { EACH_STYLE } from '../../../testing/styles'
import { COPIED_MS } from './copy'
import { CHINESE } from './labels-zh'

fakeClock()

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
    const user = clockedUser()
    const writeText = stubClipboard()
    renderKey()
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(writeText).toHaveBeenCalledExactlyOnceWith('sk-test-0001')
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(region.getAttribute('aria-live')).toBe('polite')
    expect(await within(region).findByRole('dialog', { name: 'Copied', description: 'API key' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('says at once, as an alert, that it could not copy', async () => {
    const user = clockedUser()
    stubClipboard({ refuse: true })
    renderKey()
    const button = screen.getByRole('button', { name: 'Copy API key' })
    await user.click(button)
    const alert = await screen.findByRole('alert')
    expect(alert.textContent).toContain('Copy failed')
    expect(alert.textContent).toContain('API key')
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('is marked as having just copied for its time, and no longer', async () => {
    const user = clockedUser()
    stubClipboard()
    renderKey()
    const button = screen.getByRole('button', { name: 'Copy API key' })
    await user.click(button)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await advance(COPIED_MS - 100)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await advance(200)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('is marked for its whole time from the copy the clipboard answered last', async () => {
    const user = clockedUser()
    const first = Promise.withResolvers<void>()
    const second = Promise.withResolvers<void>()
    stubClipboard().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise)
    renderKey()
    const button = screen.getByRole('button', { name: 'Copy API key' })
    await user.click(button)
    await user.click(button)
    second.resolve()
    await advance(0)
    expect(button.hasAttribute('data-copied')).toBe(true)
    // The first press is answered later; its time runs from then.
    await advance(1400)
    first.resolve()
    await advance(COPIED_MS - 100)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await advance(200)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('copies by the keyboard, on Enter and on Space', async () => {
    const user = clockedUser()
    const writeText = stubClipboard()
    renderKey()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy API key' }))
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    expect(writeText).toHaveBeenCalledTimes(2)
  })

  test('runs the caller’s press too', async () => {
    const user = clockedUser()
    const writeText = stubClipboard()
    const onClick = vi.fn()
    renderKey({ onClick })
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(onClick).toHaveBeenCalledOnce()
    expect(writeText).toHaveBeenCalledOnce()
  })

  test('does nothing while disabled', async () => {
    const user = clockedUser()
    const writeText = stubClipboard()
    const onClick = vi.fn()
    renderKey({ onClick, disabled: true })
    await user.click(screen.getByRole('button', { name: 'Copy API key' }))
    expect(onClick).not.toHaveBeenCalled()
    expect(writeText).not.toHaveBeenCalled()
  })

  test('says its words in the language the app set', async () => {
    const user = clockedUser()
    stubClipboard()
    render(
      <UiProvider labels={CHINESE}>
        <CopyButton label="密钥" value="sk-test-0001" />
      </UiProvider>,
    )
    await user.click(screen.getByRole('button', { name: CHINESE.copy('密钥') }))
    expect(await screen.findByRole('dialog', { name: CHINESE.copied, description: '密钥' })).toBeTruthy()
  })
})
