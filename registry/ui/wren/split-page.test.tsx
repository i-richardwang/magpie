import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { SplitPage } from './split-page'

const renderPage = () =>
  render(<SplitPage main={{ title: 'Library', children: 'Drafts' }} side={{ title: 'Readers', children: 'Readers' }} />)

describe('a wren SplitPage', () => {
  test('makes its side panel wider and narrower from the keyboard by its edge, named for it, within its bounds', async () => {
    const user = userEvent.setup()
    renderPage()
    const edge = screen.getByRole('separator', { name: 'Resize Readers' })
    expect(edge.getAttribute('aria-valuenow')).toBe('360')
    await user.tab()
    expect(document.activeElement).toBe(edge)
    await user.keyboard('{ArrowLeft}')
    expect(edge.getAttribute('aria-valuenow')).toBe('370')
    await user.keyboard('{Shift>}{ArrowRight}{/Shift}')
    expect(edge.getAttribute('aria-valuenow')).toBe('320')
    await user.keyboard('{End}')
    expect(edge.getAttribute('aria-valuenow')).toBe('600')
    expect(localStorage.getItem('ui.side-panel-width')).toBe('600')
  })

  test('gives its side panel back its own width on a double click on its edge', async () => {
    const user = userEvent.setup()
    localStorage.setItem('ui.side-panel-width', '480')
    renderPage()
    const edge = screen.getByRole('separator', { name: 'Resize Readers' })
    expect(edge.getAttribute('aria-valuenow')).toBe('480')
    await user.dblClick(edge)
    expect(edge.getAttribute('aria-valuenow')).toBe('360')
  })
})
