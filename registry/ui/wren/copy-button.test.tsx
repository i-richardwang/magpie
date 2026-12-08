import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { stubClipboard } from '../../../testing/page'
import { COPIED_MS } from '../contract/copy'
import { CopyButton } from './copy-button'
import { UiProvider } from './provider'

fakeClock()

describe('a wren CopyButton', () => {
  test('is lit while its copy is fresh, and is never said to be pressed, being no toggle', async () => {
    const user = clockedUser()
    stubClipboard()
    render(
      <UiProvider>
        <CopyButton label="API key" value="sk-test-0001" />
      </UiProvider>,
    )
    const button = screen.getByRole('button', { name: 'Copy API key' })
    expect(button.classList.contains('wren-icon-button-lit')).toBe(false)
    await user.click(button)
    expect(button.classList.contains('wren-icon-button-lit')).toBe(true)
    expect(button.hasAttribute('aria-pressed')).toBe(false)
    await advance(COPIED_MS + 100)
    expect(button.classList.contains('wren-icon-button-lit')).toBe(false)
  })
})
