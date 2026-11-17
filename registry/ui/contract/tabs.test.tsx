import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const isSelected = (name: string) => screen.getByRole('tab', { name }).getAttribute('aria-selected')

describe.each(EACH_STYLE)('Tabs drawn by %s', (_, { Tabs, TabsList, Tab, TabLink, TabsPanel }) => {
  /** Three views of a project, the last of them disabled, each with its panel, as a style draws them. */
  const project = (props: { value?: string; defaultValue?: string; onValueChange?: (value: string) => void }) => (
    <Tabs {...props}>
      <TabsList aria-label="Project">
        <Tab value="overview">Overview</Tab>
        <Tab value="runs">Runs</Tab>
        <Tab value="archive" disabled>
          Archive
        </Tab>
      </TabsList>
      <TabsPanel value="overview">What the project is</TabsPanel>
      <TabsPanel value="runs">Every run of it</TabsPanel>
      <TabsPanel value="archive">What was put away</TabsPanel>
    </Tabs>
  )

  test('is a tab list found by its name, each tab found by its label, the selected one saying so', () => {
    render(project({ defaultValue: 'runs' }))
    const list = screen.getByRole('tablist', { name: 'Project' })
    for (const name of ['Overview', 'Runs', 'Archive']) {
      expect(list.contains(screen.getByRole('tab', { name }))).toBe(true)
    }
    expect(isSelected('Runs')).toBe('true')
    expect(isSelected('Overview')).toBe('false')
  })

  test('shows only the selected tab’s panel, named by its tab', () => {
    render(project({ defaultValue: 'overview' }))
    const panel = screen.getByRole('tabpanel', { name: 'Overview' })
    expect(panel.textContent).toBe('What the project is')
    expect(screen.queryByText('Every run of it')).toBeNull()
  })

  test('selects a tab pressed, shows its panel, and reports its value once', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(project({ defaultValue: 'overview', onValueChange }))
    await user.click(screen.getByRole('tab', { name: 'Runs' }))
    expect(onValueChange).toHaveBeenCalledOnce()
    expect(onValueChange.mock.lastCall?.[0]).toBe('runs')
    expect(isSelected('Runs')).toBe('true')
    expect(screen.getByRole('tabpanel', { name: 'Runs' }).textContent).toBe('Every run of it')
  })

  test('where the app holds the value, shows what it holds until it changes', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    const { rerender } = render(project({ value: 'overview', onValueChange }))
    await user.click(screen.getByRole('tab', { name: 'Runs' }))
    expect(onValueChange.mock.lastCall?.[0]).toBe('runs')
    expect(isSelected('Overview')).toBe('true')
    rerender(project({ value: 'runs', onValueChange }))
    expect(isSelected('Runs')).toBe('true')
  })

  test('takes no press on a disabled tab', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onValueChange = vi.fn()
    render(project({ defaultValue: 'overview', onValueChange }))
    await user.click(screen.getByRole('tab', { name: 'Archive' }))
    expect(onValueChange).not.toHaveBeenCalled()
    expect(isSelected('Archive')).toBe('false')
  })

  test('is one stop for Tab, which lands on the selected tab, and the next is its panel', async () => {
    const user = userEvent.setup()
    render(
      <>
        <button type="button">Before</button>
        {project({ defaultValue: 'runs' })}
      </>,
    )
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Runs' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('tabpanel', { name: 'Runs' }))
  })

  test('moves between tabs by the arrow keys, reaching a disabled one it cannot select, and selects by Enter', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(project({ defaultValue: 'overview', onValueChange }))
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Runs' }))
    expect(onValueChange).not.toHaveBeenCalled()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Archive' }))
    await user.keyboard('{Enter}')
    expect(onValueChange).not.toHaveBeenCalled()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Overview' }))
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Runs' }))
    await user.keyboard('{Enter}')
    expect(onValueChange.mock.lastCall?.[0]).toBe('runs')
    expect(isSelected('Runs')).toBe('true')
  })

  test('draws a link tab as a link: an <a>, or the element given as render', () => {
    render(
      <Tabs value="general">
        <TabsList aria-label="Settings">
          <TabLink value="general" href="/settings">
            General
          </TabLink>
          <TabLink value="members" render={<a href="/settings/members" data-router="" />}>
            Members
          </TabLink>
        </TabsList>
      </Tabs>,
    )
    const general = screen.getByRole('tab', { name: 'General' })
    expect(general.tagName).toBe('A')
    expect(general.getAttribute('href')).toBe('/settings')
    expect(general.getAttribute('aria-selected')).toBe('true')
    const members = screen.getByRole('tab', { name: 'Members' })
    expect(members.tagName).toBe('A')
    expect(members.getAttribute('href')).toBe('/settings/members')
    expect(members.hasAttribute('data-router')).toBe(true)
  })
})
