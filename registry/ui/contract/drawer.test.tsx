import { render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { testModal } from '../../../testing/modal'
import { EACH_STYLE } from '../../../testing/styles'

describe.each(EACH_STYLE)('a Drawer drawn by %s', (_, ui) => {
  const { Drawer, DrawerBody, DrawerFooter, Button } = ui
  /** A drawer holding an order to note and confirm, open unless told otherwise. */
  const order = (props: Partial<React.ComponentProps<typeof Drawer>> = {}) => (
    <Drawer open onOpenChange={() => {}} title="Your order" description="Two items, to be sent on Monday." {...props}>
      <DrawerBody>
        <label>
          Note <input />
        </label>
      </DrawerBody>
      <DrawerFooter>
        <Button variant="primary">Confirm</Button>
      </DrawerFooter>
    </Drawer>
  )

  testModal(ui, {
    draw: order,
    title: 'Your order',
    description: 'Two items, to be sent on Monday.',
    field: 'Note',
    action: 'Confirm',
  })

  test('adds no control but its close button, the way out a press and the keyboard have', () => {
    render(order())
    const drawer = screen.getByRole('dialog', { name: 'Your order' })
    expect(within(drawer).getAllByRole('button')).toEqual([
      within(drawer).getByRole('button', { name: 'Close' }),
      within(drawer).getByRole('button', { name: 'Confirm' }),
    ])
  })
})
