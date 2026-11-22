import { render, screen } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import type { Modal } from '../../../testing/modal'
import { testModal } from '../../../testing/modal'
import { EACH_STYLE } from '../../../testing/styles'
import type { SheetSide } from './sheet'

describe.each(EACH_STYLE)('a Sheet drawn by %s', (_, ui) => {
  const { Sheet, SheetBody, SheetFooter, Button } = ui
  /** A sheet holding a detail to note and save, laid against the edge given. */
  const details = (side?: SheetSide): Modal => ({
    draw: (props) => (
      <Sheet
        open
        onOpenChange={() => {}}
        title="Order details"
        description="Placed on the first of the month."
        side={side}
        {...props}
      >
        <SheetBody>
          <label>
            Note <input />
          </label>
        </SheetBody>
        <SheetFooter>
          <Button variant="primary">Save</Button>
        </SheetFooter>
      </Sheet>
    ),
    title: 'Order details',
    description: 'Placed on the first of the month.',
    field: 'Note',
    action: 'Save',
  })

  testModal(ui, details())

  test.each<SheetSide>(['left', 'right'])('is laid against the %s edge, and swiped back to it', (side) => {
    render(details(side).draw())
    expect(screen.getByRole('dialog', { name: 'Order details' }).dataset.swipeDirection).toBe(side)
  })
})
