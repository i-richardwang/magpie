import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, test } from 'vitest'

import { SplitPage } from './split-page'

afterEach(() => {
  cleanup()
  localStorage.clear()
})

const renderPage = () =>
  render(<SplitPage main={{ title: 'Library', children: 'Drafts' }} side={{ title: 'Readers', children: 'Readers' }} />)

describe('wren’s side panel', () => {
  test('is made wider and narrower from the keyboard by its edge, named for it, within its bounds', () => {
    renderPage()
    const edge = screen.getByRole('separator', { name: 'Resize Readers' })
    expect(edge.getAttribute('aria-valuenow')).toBe('360')
    fireEvent.keyDown(edge, { key: 'ArrowLeft' })
    expect(edge.getAttribute('aria-valuenow')).toBe('370')
    fireEvent.keyDown(edge, { key: 'ArrowRight', shiftKey: true })
    expect(edge.getAttribute('aria-valuenow')).toBe('320')
    fireEvent.keyDown(edge, { key: 'End' })
    expect(edge.getAttribute('aria-valuenow')).toBe('600')
    expect(localStorage.getItem('ui.side-panel-width')).toBe('600')
  })

  test('is given back its own width by a double click on its edge', () => {
    localStorage.setItem('ui.side-panel-width', '480')
    renderPage()
    const edge = screen.getByRole('separator', { name: 'Resize Readers' })
    expect(edge.getAttribute('aria-valuenow')).toBe('480')
    fireEvent.doubleClick(edge)
    expect(edge.getAttribute('aria-valuenow')).toBe('360')
  })
})
