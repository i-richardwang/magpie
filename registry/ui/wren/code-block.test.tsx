import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { CodeBlock } from './code-block'
import { UiProvider } from './provider'

afterEach(cleanup)

const CONFIG = `
export default {
  retries: 3,

  timeout: '30s',
}
`

/** A user, and a clipboard that takes what is written. */
function setup() {
  const user = userEvent.setup()
  const writeText = vi.fn((_: string) => Promise.resolve())
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
  return { user, writeText }
}

const renderConfig = (props: { language?: string } = {}) =>
  render(
    <UiProvider>
      <CodeBlock label="Configuration" {...props}>
        {CONFIG}
      </CodeBlock>
    </UiProvider>,
  )

describe('a wren CodeBlock', () => {
  test('shows its code line under line, as it is written, without the blank lines round it', () => {
    const { container } = renderConfig()
    const lines = [...container.querySelectorAll('.wren-code-block-line')].map((line) => line.textContent)
    expect(lines).toEqual(['export default {', '  retries: 3,', '', "  timeout: '30s',", '}'])
    expect(container.querySelector('pre code')).toBeTruthy()
  })

  test('copies what it shows by its button, named for what it is, and says so in the notifications', async () => {
    const { user, writeText } = setup()
    renderConfig()
    await user.click(screen.getByRole('button', { name: 'Copy Configuration' }))
    expect(writeText).toHaveBeenCalledExactlyOnceWith("export default {\n  retries: 3,\n\n  timeout: '30s',\n}")
    const region = screen.getByRole('region', { name: 'Notifications' })
    expect(await within(region).findByRole('dialog', { name: 'Copied', description: 'Configuration' })).toBeTruthy()
  })

  test('copies one line by the keyboard, its button the first stop for Tab', async () => {
    const { user, writeText } = setup()
    render(
      <UiProvider>
        <CodeBlock label="Install command">bun add @acme/ui</CodeBlock>
      </UiProvider>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy Install command' }))
    await user.keyboard('{Enter}')
    expect(writeText).toHaveBeenCalledExactlyOnceWith('bun add @acme/ui')
  })

  test('colours its words by what they are in a language it reads, and leaves any other in the ink', () => {
    const { container, unmount } = renderConfig({ language: 'TypeScript' })
    const kind = (text: string) =>
      [...container.querySelectorAll('.wren-code-block-line span')].find((word) => word.textContent === text)?.className
    expect(kind('export')).toBe('wren-code-block-keyword')
    expect(kind('retries')).toBe('wren-code-block-property')
    expect(kind('3')).toBe('wren-code-block-number')
    expect(kind("'30s'")).toBe('wren-code-block-string')
    unmount()
    const log = renderConfig({ language: 'Log' })
    expect(log.container.querySelectorAll('.wren-code-block-line span')).toHaveLength(0)
  })

  test('names its language when given one, and not otherwise', () => {
    const { unmount } = renderConfig({ language: 'TypeScript' })
    expect(screen.getByText('TypeScript')).toBeTruthy()
    unmount()
    const { container } = renderConfig()
    expect(container.querySelector('.wren-code-block-language')).toBeNull()
  })
})
