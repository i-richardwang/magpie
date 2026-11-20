import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, test } from 'vitest'

import type { Modal } from '../../../testing/modal'
import { ModalPage, testModal } from '../../../testing/modal'
import { gone } from '../../../testing/queries'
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

  test.each<SheetSide>(['left', 'right'])('slides in from the %s edge as the same dialog', async (side) => {
    const user = userEvent.setup()
    render(<ModalPage ui={ui} modal={details(side)} />)
    await user.click(screen.getByRole('button', { name: 'Open' }))
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await gone('dialog')
  })
})
