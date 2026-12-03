import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

describe.each(EACH_STYLE)('a Section drawn by %s', (_, { Section, SectionEmpty, Button, UiProvider }) => {
  test('is headed by its title, a second-level heading, with its line and its controls, over what it holds', () => {
    render(
      <Section title="Members" description="Who can open the project" actions={<Button size="sm">Invite</Button>}>
        Every member
      </Section>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Members' })).toBeTruthy()
    expect(screen.getByText('Who can open the project')).toBeTruthy()
    expect(screen.getByRole('button', { name: 'Invite' })).toBeTruthy()
    expect(screen.getByText('Every member')).toBeTruthy()
  })

  test('is a region named by its title', () => {
    render(<Section title="Members">Every member</Section>)
    expect(screen.getByRole('region', { name: 'Members' }).textContent).toContain('Every member')
  })

  test('says in place of what it holds that it could not be read, and reads it again from its one button', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <Section title="Members" failure={{ onRetry, retrying: false }}>
        Every member
      </Section>,
    )
    expect(screen.queryByText('Every member')).toBeNull()
    expect(screen.getByText("Couldn't load")).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  test('gives the focus its retry held to its title once what failed is read', async () => {
    const user = userEvent.setup()
    const { rerender } = render(<Section title="Members" failure={{ onRetry: () => {}, retrying: false }} />)
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    rerender(<Section title="Members">Every member</Section>)
    const title = screen.getByRole('heading', { level: 2, name: 'Members' })
    expect(document.activeElement).toBe(title)
    await user.tab()
    expect(title.hasAttribute('tabindex')).toBe(false)
  })

  test('shows the read under way, and takes no press while it is', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(<Section title="Members" failure={{ onRetry, retrying: true }} />)
    const retry = screen.getByRole('button', { name: 'Try again in progress' })
    await user.click(retry)
    expect(onRetry).not.toHaveBeenCalled()
  })

  test('says it in the app’s words', () => {
    render(
      <UiProvider labels={CHINESE}>
        <Section title="成员" failure={{ onRetry: () => {}, retrying: false }} />
      </UiProvider>,
    )
    expect(screen.getByText('读取失败')).toBeTruthy()
    expect(screen.getByRole('button', { name: '刷新' })).toBeTruthy()
  })

  test('says what it does not have where that would start', () => {
    render(
      <Section title="Invoices">
        <SectionEmpty>No invoices yet</SectionEmpty>
      </Section>,
    )
    expect(screen.getByText('No invoices yet')).toBeTruthy()
  })
})
