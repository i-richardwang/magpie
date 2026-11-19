import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'

afterEach(cleanup)

const SERIES = [
  { id: 'north', label: 'North', color: 'teal', value: '84,210', detail: '61%' },
  { id: 'south', label: 'South', color: 'gold', value: '41,903', detail: '30%' },
]

/** A legend as a chart holds one: one series picked out at a time, pressed again to let it go. */
function Picking({ ui, onPick }: { ui: Style; onPick: (id: string | null) => void }) {
  const [picked, setPicked] = useState<string | null>(null)
  return (
    <ui.Legend aria-label="Regions">
      {SERIES.map((each) => (
        <ui.LegendItem
          key={each.id}
          color={each.color}
          label={each.label}
          value={each.value}
          pressed={picked === each.id}
          onPressedChange={(pressed) => {
            const next = pressed ? each.id : null
            setPicked(next)
            onPick(next)
          }}
        />
      ))}
    </ui.Legend>
  )
}

describe.each(EACH_STYLE)('a Legend drawn by %s', (_, ui) => {
  test('is a list of its series, each its name, figure and word, its colour drawn only', () => {
    for (const orientation of ['vertical', 'horizontal'] as const) {
      const { unmount } = render(
        <ui.Legend aria-label="Regions" orientation={orientation}>
          {SERIES.map((each) => (
            <ui.LegendItem key={each.id} {...each} />
          ))}
        </ui.Legend>,
      )
      const entries = within(screen.getByRole('list', { name: 'Regions' })).getAllByRole('listitem')
      expect(entries).toHaveLength(2)
      const north = within(entries[0] as HTMLElement)
      for (const text of ['North', '84,210', '61%'])
        expect(north.getByText(text).closest('[aria-hidden="true"]')).toBeNull()
      expect((entries[0] as HTMLElement).querySelector('[aria-hidden="true"]')).toBeTruthy()
      expect(screen.queryByRole('button')).toBeNull()
      unmount()
    }
  })

  test('given onPressedChange, each entry is a toggle named by its series, picking it out and letting it go', async () => {
    const user = userEvent.setup()
    const onPick = vi.fn()
    render(<Picking ui={ui} onPick={onPick} />)
    const north = screen.getByRole('button', { name: /North/ })
    expect(north.getAttribute('aria-pressed')).toBe('false')
    await user.click(north)
    expect(onPick).toHaveBeenLastCalledWith('north')
    expect(north.getAttribute('aria-pressed')).toBe('true')
    await user.click(screen.getByRole('button', { name: /South/ }))
    expect(onPick).toHaveBeenLastCalledWith('south')
    expect(north.getAttribute('aria-pressed')).toBe('false')
    await user.click(screen.getByRole('button', { name: /South/ }))
    expect(onPick).toHaveBeenLastCalledWith(null)
  })
})
