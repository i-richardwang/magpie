import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('a Toolbar drawn by %s', (_, { Toolbar, ToolbarButton, Menu, MenuItem }) => {
  /** The zoom of a drawing: fit, zoom out (disabled, at its least), zoom in. */
  const renderZoom = (actions: { fit?: () => void; zoomOut?: () => void } = {}) =>
    render(
      <>
        <button type="button">Before</button>
        <Toolbar aria-label="Zoom">
          <ToolbarButton label="Fit" icon={<svg data-testid="fit-icon" />} onClick={actions.fit} />
          <ToolbarButton label="Zoom out" icon={<svg />} onClick={actions.zoomOut} disabled />
          <span>100%</span>
          <ToolbarButton label="Zoom in" icon={<svg />} keys={['mod', '=']} />
        </Toolbar>
        <button type="button">After</button>
      </>,
    )

  test('is a toolbar found by its name, each button found by its label, showing its icon', () => {
    renderZoom()
    const toolbar = screen.getByRole('toolbar', { name: 'Zoom' })
    for (const name of ['Fit', 'Zoom out', 'Zoom in']) {
      expect(toolbar.contains(screen.getByRole('button', { name }))).toBe(true)
    }
    expect(screen.getByRole('button', { name: 'Fit' }).contains(screen.getByTestId('fit-icon'))).toBe(true)
  })

  test('says the shortcut a button is given', () => {
    renderZoom()
    expect(screen.getByRole('button', { name: 'Zoom in' }).getAttribute('aria-keyshortcuts')).toBe('Meta+= Control+=')
  })

  test('acts once on a button pressed, and not at all on a disabled one', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const fit = vi.fn()
    const zoomOut = vi.fn()
    renderZoom({ fit, zoomOut })
    await user.click(screen.getByRole('button', { name: 'Fit' }))
    expect(fit).toHaveBeenCalledOnce()
    await user.click(screen.getByRole('button', { name: 'Zoom out' }))
    expect(zoomOut).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Zoom out' }).getAttribute('aria-disabled')).toBe('true')
  })

  test('is one stop for Tab', async () => {
    const user = userEvent.setup()
    renderZoom()
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fit' }))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('moves between its buttons by the arrow keys, reaching a disabled one, and acts on Enter', async () => {
    const user = userEvent.setup()
    const fit = vi.fn()
    renderZoom({ fit })
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Zoom out' }))
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Zoom in' }))
    await user.keyboard('{ArrowLeft}{ArrowLeft}')
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Fit' }))
    await user.keyboard('{Enter}')
    expect(fit).toHaveBeenCalledOnce()
  })

  test('shows a button’s name in a tooltip while it has the keyboard’s focus', async () => {
    const user = userEvent.setup()
    renderZoom()
    await user.click(screen.getByRole('button', { name: 'Before' }))
    await user.tab()
    expect((await screen.findByText('Fit')).closest('[role="toolbar"]')).toBeNull()
  })

  test('can be the trigger of a Menu, still one of the toolbar’s stops', async () => {
    const user = userEvent.setup()
    render(
      <Toolbar aria-label="Drawing">
        <ToolbarButton label="Fit" icon={<svg />} />
        <Menu trigger={<ToolbarButton label="More" icon={<svg />} />}>
          <MenuItem>Export</MenuItem>
        </Menu>
      </Toolbar>,
    )
    const more = screen.getByRole('button', { name: 'More' })
    expect(more.getAttribute('aria-haspopup')).toBe('menu')
    await user.tab()
    await user.keyboard('{ArrowRight}')
    expect(document.activeElement).toBe(more)
    await user.click(more)
    expect(await screen.findByRole('menuitem', { name: 'Export' })).toBeTruthy()
  })
})
