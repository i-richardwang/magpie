import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { stubClipboard } from '../../../testing/page'
import { EACH_STYLE } from '../../../testing/styles'
import { COPIED_MS } from './copy'

fakeClock()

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
    const user = clockedUser()
    const writeText = stubClipboard()
    renderCommand()
    await user.click(screen.getByRole('button', { name: 'Copy Install command' }))
    expect(writeText).toHaveBeenCalledExactlyOnceWith(COMMAND)
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(await within(region).findByRole('dialog', { name: 'Copied', description: 'Install command' })).toBeTruthy()
    expect(screen.queryByRole('alert')).toBeNull()
  })

  test('says at once, as an alert, that it could not copy', async () => {
    const user = clockedUser()
    stubClipboard({ refuse: true })
    renderCommand()
    await user.click(screen.getByRole('button', { name: 'Copy Install command' }))
    expect((await screen.findByRole('alert')).textContent).toContain('Copy failed')
  })

  test('is marked as having just copied for its time, and no longer', async () => {
    const user = clockedUser()
    stubClipboard()
    renderCommand()
    const button = screen.getByRole('button', { name: 'Copy Install command' })
    await user.click(button)
    expect(button.hasAttribute('data-copied')).toBe(true)
    await advance(COPIED_MS + 100)
    expect(button.hasAttribute('data-copied')).toBe(false)
  })

  test('copies by the keyboard', async () => {
    const user = clockedUser()
    const writeText = stubClipboard()
    renderCommand()
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy Install command' }))
    await user.keyboard('{Enter}')
    expect(writeText).toHaveBeenCalledExactlyOnceWith(COMMAND)
  })
})
