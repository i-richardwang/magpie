import { act, cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import type { Tone } from './tone'

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const TONES: Tone[] = ['neutral', 'info', 'success', 'warning', 'danger']

describe.each(EACH_STYLE)('a Status drawn by %s', (_, { Status }) => {
  test.each(TONES)('in the %s tone with words, is read as its words, its mark drawn only', (tone) => {
    const { container } = render(<Status tone={tone}>Running</Status>)
    expect(container.textContent).toBe('Running')
    expect(screen.queryByRole('img')).toBeNull()
  })

  test('draws an icon in its mark’s place only', () => {
    render(
      <Status tone="info" icon={<svg role="img" aria-label="Spinner" />}>
        Syncing
      </Status>,
    )
    expect(screen.queryByRole('img', { name: 'Spinner' })).toBeNull()
    expect(screen.getByText('Syncing')).toBeTruthy()
  })

  test.each(TONES)('in the %s tone alone, is an image named by its label', (tone) => {
    render(<Status tone={tone} aria-label="Offline" />)
    expect(screen.getByRole('img', { name: 'Offline' })).toBeTruthy()
  })

  test('alone, shows its name once the pointer has rested on it', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    const pointer = userEvent.setup({ advanceTimers: vi.advanceTimersByTime })
    render(<Status tone="danger" aria-label="Offline" />)
    await pointer.hover(screen.getByRole('img', { name: 'Offline' }))
    await act(() => vi.advanceTimersByTime(1000))
    expect(screen.getByText('Offline')).toBeTruthy()
  })
})
