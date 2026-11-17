import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'
import type { Tone } from './tone'

afterEach(cleanup)

const TONES: Tone[] = ['neutral', 'info', 'success', 'warning', 'danger']

describe.each(EACH_STYLE)('an Alert drawn by %s', (_, { Alert, Button }) => {
  test.each(TONES)('in the %s tone, says its title and the line under it, and draws its mark only', (tone) => {
    const { container } = render(
      <Alert tone={tone} title="Sync is paused" description="Changes are kept until it resumes." />,
    )
    expect(screen.getByText('Sync is paused')).toBeTruthy()
    expect(screen.getByText('Changes are kept until it resumes.')).toBeTruthy()
    expect(container.textContent).toBe('Sync is paused' + 'Changes are kept until it resumes.')
  })

  test('is read in its place as part of the page unless given a role', () => {
    render(<Alert tone="warning" title="Sync is paused" />)
    expect(screen.queryByRole('alert')).toBeNull()
    expect(screen.queryByRole('status')).toBeNull()
  })

  test('is said at once as an alert, or in turn as a status, as its role says', () => {
    const { rerender } = render(<Alert tone="danger" role="alert" title="Could not save" />)
    expect(within(screen.getByRole('alert')).getByText('Could not save')).toBeTruthy()
    rerender(<Alert tone="success" role="status" title="Saved" />)
    expect(within(screen.getByRole('status')).getByText('Saved')).toBeTruthy()
  })

  test('holds the way forward at its end', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Alert tone="danger" title="Could not load the report">
        <Button onClick={onClick}>Retry</Button>
      </Alert>,
    )
    await user.click(screen.getByRole('button', { name: 'Retry' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
