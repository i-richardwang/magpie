import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { Section } from './section'

afterEach(cleanup)

describe('a section and what it could not read', () => {
  test('says it could not read it in its place, with the way to read it again', async () => {
    const onRetry = vi.fn()
    render(
      <Section title="Reports" failure={{ onRetry, retrying: false }}>
        <p>a report</p>
      </Section>,
    )
    expect(screen.queryByText('a report')).toBeNull()
    expect(screen.getByText("Couldn't load")).toBeTruthy()
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledOnce()
  })

  test('holds its content while nothing failed', () => {
    render(
      <Section title="Reports">
        <p>a report</p>
      </Section>,
    )
    expect(screen.getByText('a report')).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull()
  })
})
