import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

describe.each(EACH_STYLE)('an Empty drawn by %s', (_, { Empty, Button }) => {
  test('says what is missing, and why under it', () => {
    const { container } = render(<Empty title="No reports yet" description="Reports you create appear here." />)
    expect(screen.getByText('No reports yet')).toBeTruthy()
    expect(screen.getByText('Reports you create appear here.')).toBeTruthy()
    expect(container.textContent).toBe('No reports yet' + 'Reports you create appear here.')
  })

  test('draws its picture only, the icon given or the style’s own in its place', () => {
    const { rerender } = render(<Empty title="No reports yet" />)
    expect(screen.queryByRole('img')).toBeNull()
    rerender(<Empty title="No reports yet" icon={<svg role="img" aria-label="Report" />} />)
    expect(screen.queryByRole('img', { name: 'Report' })).toBeNull()
  })

  test('offers the way forward', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    render(
      <Empty title="No reports yet">
        <Button variant="primary" onClick={onClick}>
          New report
        </Button>
      </Empty>,
    )
    await user.click(screen.getByRole('button', { name: 'New report' }))
    expect(onClick).toHaveBeenCalledOnce()
  })
})
