import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import { layOut } from '../../../testing/page'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a ScrollArea drawn by %s', (_, { ScrollArea }) => {
  test('holds what it is given', () => {
    render(
      <ScrollArea className="h-24" fade>
        <p>Every entry of the log</p>
      </ScrollArea>,
    )
    expect(screen.getByText('Every entry of the log')).toBeTruthy()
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
      <ScrollArea axis="x">
        <p>Every column of the table</p>
      </ScrollArea>,
    )
    await user.tab()
    expect(document.activeElement?.contains(screen.getByText('Every column of the table'))).toBe(true)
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
