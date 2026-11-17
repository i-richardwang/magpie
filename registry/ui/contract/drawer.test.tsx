import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../testing/styles'
import { EACH_STYLE } from '../../../testing/styles'
import type { DrawerSide } from './drawer'
import { CHINESE } from './labels-zh'

afterEach(cleanup)

/** A drawer holding a detail to note and save, open unless told otherwise. */
const details = (
  { Drawer, DrawerBody, DrawerFooter, Button }: Style,
  props: Partial<React.ComponentProps<Style['Drawer']>> = {},
) => (
  <Drawer open onOpenChange={() => {}} title="Order details" description="Placed on the first of the month." {...props}>
    <DrawerBody>
      <label>
        Note <input />
      </label>
    </DrawerBody>
    <DrawerFooter>
      <Button variant="primary">Save</Button>
    </DrawerFooter>
  </Drawer>
)

/** A page that opens the drawer from a button and closes it when asked, as an app holds one. */
function Page({ style, side }: { style: Style; side?: DrawerSide }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <style.Button onClick={() => setOpen(true)}>Show details</style.Button>
      {details(style, { open, onOpenChange: setOpen, side })}
    </>
  )
}

describe.each(EACH_STYLE)('a Drawer drawn by %s', (_, style) => {
  const { UiProvider } = style
  const show = (props: Partial<React.ComponentProps<Style['Drawer']>> = {}) => details(style, props)

  test('is nowhere in the document while closed', () => {
    render(show({ open: false }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Order details')).toBeNull()
  })

  test('is a dialog named by its title and described by its description, holding what it was given', () => {
    render(show())
    const drawer = screen.getByRole('dialog', {
      name: 'Order details',
      description: 'Placed on the first of the month.',
    })
    expect(within(drawer).getByRole('textbox', { name: 'Note' })).toBeTruthy()
    expect(within(drawer).getByRole('button', { name: 'Save' })).toBeTruthy()
  })

  test('opens and closes as the app says, by open and onOpenChange', async () => {
    const user = userEvent.setup()
    render(<Page style={style} />)
    expect(screen.queryByRole('dialog')).toBeNull()
    await user.click(screen.getByRole('button', { name: 'Show details' }))
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  test('leaves what is behind it out of reach of assistive technology', () => {
    render(
      <>
        <button type="button">Behind</button>
        {show()}
      </>,
    )
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Behind' })).toBeNull()
  })

  test('asks to close once on Escape, and stays until the app closes it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(show({ onOpenChange }))
    // From a field, where nothing else floats that Escape would close first: a style may show
    // the close button's name in a tooltip while it has the focus.
    await user.click(screen.getByRole('textbox', { name: 'Note' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
  })

  test('asks to close once from its close button', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(show({ onOpenChange }))
    await user.click(screen.getByRole('button', { name: 'Close' }))
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
  })

  test('asks to close once on a press outside it', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(show({ onOpenChange }))
    // What Base UI lays under the panel is not for a screen reader to meet, so it is found as
    // the document's presentation layer and not by a name.
    const [backdrop] = screen.getAllByRole('presentation', { hidden: true })
    if (!backdrop) throw new Error('No layer under the drawer to press')
    await user.click(backdrop)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('names its close button in the words the app set', () => {
    render(<UiProvider labels={CHINESE}>{show()}</UiProvider>)
    expect(screen.getByRole('button', { name: '关闭' })).toBeTruthy()
  })

  test('takes the focus inside it as it opens, and gives it back to what opened it as it closes', async () => {
    const user = userEvent.setup()
    render(<Page style={style} />)
    const opener = screen.getByRole('button', { name: 'Show details' })
    await user.click(opener)
    const drawer = screen.getByRole('dialog', { name: 'Order details' })
    await waitFor(() => expect(drawer.contains(document.activeElement)).toBe(true))
    await user.click(within(drawer).getByRole('textbox', { name: 'Note' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  test.each<DrawerSide>(['left', 'right'])('slides in from the %s edge as the same dialog', async (side) => {
    const user = userEvent.setup()
    render(<Page style={style} side={side} />)
    await user.click(screen.getByRole('button', { name: 'Show details' }))
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
  })

  test('says it has closed once it has gone from the document', async () => {
    const onClosed = vi.fn()
    const { rerender } = render(show({ onClosed }))
    expect(onClosed).not.toHaveBeenCalled()
    rerender(show({ open: false, onClosed }))
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(onClosed).toHaveBeenCalledOnce())
  })
})
