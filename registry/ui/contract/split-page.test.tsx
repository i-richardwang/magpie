import { act, render, renderHook, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { refuseStorage } from '../../../testing/page'
import { scrollNameOf } from '../../../testing/queries'
import { EACH_RESIZING_STYLE, EACH_STYLE } from '../../../testing/styles'
import { setSidePanelWidth, useSidePanelWidth } from './split-page'

describe.each(EACH_STYLE)('a SplitPage drawn by %s', (_, { SplitPage, PanelEmpty, Button }) => {
  const renderPage = () =>
    render(
      <SplitPage
        main={{ title: 'Library', actions: <Button size="sm">Newest</Button>, children: <p>Five drafts</p> }}
        side={{ title: 'Readers', children: <PanelEmpty>No one has read anything yet.</PanelEmpty> }}
      />,
    )

  test('is headed by the main panel’s title as the page’s one h1, and the side one’s as an h2', () => {
    renderPage()
    expect(screen.getAllByRole('heading', { level: 1 }).map((heading) => heading.textContent)).toEqual(['Library'])
    expect(screen.getByRole('heading', { level: 2, name: 'Readers' })).toBeTruthy()
  })

  test('sets each panel apart as a region named by its title, holding its controls and what it holds', () => {
    renderPage()
    const main = within(screen.getByRole('region', { name: 'Library' }))
    expect(main.getByRole('button', { name: 'Newest' })).toBeTruthy()
    expect(main.getByText('Five drafts')).toBeTruthy()
    const side = within(screen.getByRole('region', { name: 'Readers' }))
    expect(side.getByText('No one has read anything yet.')).toBeTruthy()
    expect(side.queryByText('Five drafts')).toBeNull()
  })

  test('scrolls each panel under a name of its own for the router', () => {
    renderPage()
    const main = scrollNameOf(screen.getByText('Five drafts'))
    const side = scrollNameOf(screen.getByText('No one has read anything yet.'))
    expect(main).toBeTruthy()
    expect(side).toBeTruthy()
    expect(side).not.toBe(main)
  })

  test('lists the main panel before the side one', () => {
    renderPage()
    const [first, second] = screen.getAllByRole('region')
    expect(first?.getAttribute('aria-labelledby')).toBeTruthy()
    expect(within(first as HTMLElement).queryByText('Five drafts')).toBeTruthy()
    expect(within(second as HTMLElement).queryByText('No one has read anything yet.')).toBeTruthy()
  })
})

describe.each(EACH_RESIZING_STYLE)(
  'a SplitPage drawn by %s, its side panel resized by its edge',
  (_, { SplitPage }, made) => {
    const { min, max, initial } = made.side

    const renderPage = () =>
      render(
        <SplitPage main={{ title: 'Library', children: 'Drafts' }} side={{ title: 'Readers', children: 'Readers' }} />,
      )

    const edge = () => screen.getByRole('separator', { name: 'Resize Readers' })
    const width = () => Number(edge().getAttribute('aria-valuenow'))

    test('makes its side panel wider and narrower from the keyboard by its edge, named for it, within its bounds', async () => {
      const user = userEvent.setup()
      renderPage()
      expect(width()).toBe(initial)
      await user.tab()
      expect(document.activeElement).toBe(edge())
      await user.keyboard('{ArrowLeft}')
      expect(width()).toBe(initial + 10)
      expect(localStorage.getItem('ui.side-panel-width')).toBe(String(initial + 10))
      await user.keyboard('{End}{Shift>}{ArrowRight}{/Shift}')
      expect(width()).toBe(max - 50)
      await user.keyboard('{Home}{ArrowRight}')
      expect(width()).toBe(min)
      expect(localStorage.getItem('ui.side-panel-width')).toBe(String(min))
    })

    test('stands its side panel at the width it was made on the visit before, and gives it back its own on a double click on its edge', async () => {
      const user = userEvent.setup()
      localStorage.setItem('ui.side-panel-width', String(max - 20))
      renderPage()
      expect(width()).toBe(max - 20)
      await user.dblClick(edge())
      expect(width()).toBe(initial)
      expect(localStorage.getItem('ui.side-panel-width')).toBeNull()
    })
  },
)

describe('the side panel’s width as it was made', () => {
  test('is the style’s own on a first visit', () => {
    const { result } = renderHook(() => useSidePanelWidth())
    expect(result.current).toBeNull()
  })

  test('is kept as it is made and given back its own, and read by whoever draws it', () => {
    const { result } = renderHook(() => useSidePanelWidth())
    act(() => setSidePanelWidth(401.6))
    expect(result.current).toBe(402)
    expect(localStorage.getItem('ui.side-panel-width')).toBe('402')
    act(() => setSidePanelWidth(null))
    expect(result.current).toBeNull()
    expect(localStorage.getItem('ui.side-panel-width')).toBeNull()
  })

  test('is read once while it is drawn, not again each time it is drawn', () => {
    const { result, rerender } = renderHook(() => useSidePanelWidth())
    localStorage.setItem('ui.side-panel-width', '380')
    rerender()
    expect(result.current).toBeNull()
  })

  test('follows the width another tab keeps, and forgets', () => {
    const { result } = renderHook(() => useSidePanelWidth())
    localStorage.setItem('ui.side-panel-width', '380')
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'ui.side-panel-width', newValue: '380' }))
    })
    expect(result.current).toBe(380)
    localStorage.clear()
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: null }))
    })
    expect(result.current).toBeNull()
  })

  test('still holds for this visit where storage is refused', () => {
    const refused = refuseStorage('setItem')
    const { result } = renderHook(() => useSidePanelWidth())
    act(() => setSidePanelWidth(420))
    expect(result.current).toBe(420)
    refused.mockRestore()
    act(() => setSidePanelWidth(null))
    expect(result.current).toBeNull()
  })
})
