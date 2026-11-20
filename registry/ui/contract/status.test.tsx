import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { EACH_STYLE } from '../../../testing/styles'
import { TONES } from './tone'

fakeClock()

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
    const user = clockedUser()
    render(<Status tone="danger" aria-label="Offline" />)
    await user.hover(screen.getByRole('img', { name: 'Offline' }))
    await advance(1000)
    expect(screen.getByText('Offline')).toBeTruthy()
  })
})
