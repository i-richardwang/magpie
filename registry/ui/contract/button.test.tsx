import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Button drawn by %s', (_, { Button, UiProvider }) => {
  test('is a button that does not submit the form it is in', () => {
    render(<Button>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('type')).toBe('button')
  })

  test('submits when it is told to', () => {
    render(<Button type="submit">Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('type')).toBe('submit')
  })

  test('acts when pressed, by the pointer or the keyboard', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)
    await user.click(screen.getByRole('button', { name: 'Save' }))
    await user.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(2)
  })

  test('stays in the Tab order while disabled, said to be unavailable, and does nothing when pressed', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )
    await user.tab()
    const button = screen.getByRole('button', { name: 'Save' })
    expect(document.activeElement).toBe(button)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await user.keyboard('{Enter}')
    await user.keyboard(' ')
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  test('says in its name that work is under way while loading, and takes no further press', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)
    expect(screen.getByRole('button', { name: 'Save' })).toBeTruthy()
    rerender(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save in progress' })
    await user.click(button)
    expect(onClick).not.toHaveBeenCalled()
  })

  test('says so after the name it was given, where it holds no words of its own', () => {
    render(<Button loading aria-label="Add" icon={<svg />} />)
    expect(screen.getByRole('button', { name: 'Add in progress' })).toBeTruthy()
  })

  test('says so in the words the app set', () => {
    render(
      <UiProvider labels={CHINESE}>
        <Button loading>保存</Button>
      </UiProvider>,
    )
    expect(screen.getByRole('button', { name: '保存 进行中' })).toBeTruthy()
  })

  test('shows its icon, and the sign of work in its place while loading', () => {
    const icon = <svg data-testid="icon" />
    const { rerender } = render(<Button icon={icon}>Save</Button>)
    expect(screen.getByTestId('icon')).toBeTruthy()
    rerender(
      <Button icon={icon} loading>
        Save
      </Button>,
    )
    expect(screen.queryByTestId('icon')).toBeNull()
  })

  test('keeps the focus it had when its own press starts work', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Save</Button>)
    await user.tab()
    rerender(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    // A browser takes focus from a button that becomes `disabled`, which a test's document
    // does not show; one that keeps it is refused by `aria-disabled` alone.
    const button = screen.getByRole('button', { name: 'Save in progress' })
    expect(document.activeElement).toBe(button)
    expect(button.hasAttribute('disabled')).toBe(false)
    expect(button.getAttribute('aria-disabled')).toBe('true')
    await user.keyboard('{Enter}')
    expect(onClick).not.toHaveBeenCalled()
  })
})

describe.each(EACH_STYLE)('a ButtonLink drawn by %s', (_, { ButtonLink }) => {
  test('is a link, and nothing of a button', () => {
    render(<ButtonLink href="/reports">Reports</ButtonLink>)
    const link = screen.getByRole('link', { name: 'Reports' })
    expect(link.tagName).toBe('A')
    expect(link.getAttribute('href')).toBe('/reports')
    expect(link.hasAttribute('type')).toBe(false)
  })

  test("is the router's link where one is given, in its place and with what it was given", async () => {
    const user = userEvent.setup()
    const onClick = vi.fn((event: React.MouseEvent) => event.preventDefault())
    render(
      <ButtonLink render={<a href="/reports" data-router="" />} onClick={onClick}>
        Reports
      </ButtonLink>,
    )
    const link = screen.getByRole('link', { name: 'Reports' })
    expect(link.getAttribute('href')).toBe('/reports')
    expect(link.hasAttribute('data-router')).toBe(true)
    await user.click(link)
    expect(onClick).toHaveBeenCalledOnce()
  })
})
