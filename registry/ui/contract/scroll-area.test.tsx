import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test, vi } from 'vitest'

import { layOut } from '../../../testing/page'
import { scrollNameOf } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'

/**
 * Watches sizes as a browser does: each box watched is told its size once the page is laid out
 * and what it set going has run, then whenever it changes. Something growing grows each box
 * round it, up to the one that scrolls, which keeps its size.
 */
function watchSizes() {
  const watching = new Map<Element, (() => void)[]>()
  const unreported: (() => void)[] = []
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(private readonly report: ResizeObserverCallback) {}
      observe(box: Element) {
        const report = () => this.report([], this as unknown as ResizeObserver)
        watching.set(box, [...(watching.get(box) ?? []), report])
        unreported.push(report)
      }
      unobserve() {}
      disconnect() {}
    },
  )
  const scrolls = (box: Element) => getComputedStyle(box).overflow !== 'visible'
  return {
    laidOut: () =>
      act(async () => {
        for (const report of unreported.splice(0)) report()
      }),
    grown: (what: Element) =>
      act(() => {
        for (let box: Element | null = what; box && !scrolls(box); box = box.parentElement) {
          for (const report of watching.get(box) ?? []) report()
        }
      }),
  }
}

describe.each(EACH_STYLE)('a ScrollArea drawn by %s', (_, { ScrollArea }) => {
  test('given `scrollRestoration`, scrolls under a name of its own for the router, and else under none', () => {
    render(
      <>
        <ScrollArea scrollRestoration>
          <p>Every run</p>
        </ScrollArea>
        <ScrollArea scrollRestoration>
          <p>Every reader</p>
        </ScrollArea>
        <ScrollArea>
          <p>Every note</p>
        </ScrollArea>
      </>,
    )
    const runs = scrollNameOf(screen.getByText('Every run'))
    expect(runs).toBeTruthy()
    expect(scrollNameOf(screen.getByText('Every reader'))).not.toBe(runs)
    expect(scrollNameOf(screen.getByText('Every note'))).toBeUndefined()
  })

  test('is reached with the keyboard while there is more to scroll to', async () => {
    layOut({ tall: 400 })
    const user = userEvent.setup()
    render(
      <ScrollArea className="h-24">
        <p>Every entry of the log</p>
      </ScrollArea>,
    )
    await user.tab()
    expect(document.activeElement?.contains(screen.getByText('Every entry of the log'))).toBe(true)
  })

  test('scrolling across, is reached with the keyboard while there is more to either side', async () => {
    layOut({ wide: 800 })
    const user = userEvent.setup()
    render(
      <ScrollArea orientation="horizontal">
        <p>Every column of the table</p>
      </ScrollArea>,
    )
    await user.tab()
    expect(document.activeElement?.contains(screen.getByText('Every column of the table'))).toBe(true)
  })

  test('is reached with the keyboard once what it holds grows past it', async () => {
    const sizes = watchSizes()
    layOut()
    const user = userEvent.setup()
    render(
      <>
        <ScrollArea className="h-24">
          <p>Every entry of the log</p>
        </ScrollArea>
        <button type="button">After</button>
      </>,
    )
    await sizes.laidOut()
    layOut({ tall: 400 })
    sizes.grown(screen.getByText('Every entry of the log'))
    await user.tab()
    expect(document.activeElement?.contains(screen.getByText('Every entry of the log'))).toBe(true)
  })

  test('is passed over by the keyboard while everything is in view', async () => {
    layOut()
    const user = userEvent.setup()
    render(
      <>
        <ScrollArea className="h-24">
          <p>One entry</p>
        </ScrollArea>
        <button type="button">After</button>
      </>,
    )
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })
})
