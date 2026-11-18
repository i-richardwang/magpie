import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { Style } from '../../../styles'
import { EACH_STYLE } from '../../../testing/styles'
import { CHINESE } from './labels-zh'
import type { SheetSide } from './sheet'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

/** Lays every element out 100px tall, holding content `tall` pixels high, as the test page has no layout of its own. */
function layOut(tall: number) {
  vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockReturnValue(100)
  vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(tall)
  vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(200)
  vi.spyOn(HTMLElement.prototype, 'scrollWidth', 'get').mockReturnValue(200)
}

/** What Base UI lays under the panel is not for a screen reader to meet, so it is found as the document's presentation layer and not by a name. */
const pressOutside = (user: ReturnType<typeof userEvent.setup>) => {
  const [backdrop] = screen.getAllByRole('presentation', { hidden: true })
  if (!backdrop) throw new Error('No layer under the sheet to press')
  return user.click(backdrop)
}

/**
 * The layer a press outside lands on: the viewport the panel is laid in, or, where it has none,
 * the backdrop, the last of the layers laid under it.
 */
const layerOutside = (panel: HTMLElement) => {
  const around = panel.parentElement
  const layer =
    around?.getAttribute('role') === 'presentation'
      ? around
      : [...(around?.querySelectorAll(':scope > [role="presentation"]') ?? [])].at(-1)
  if (!(layer instanceof HTMLElement)) throw new Error('No layer round the panel to press')
  return layer
}

/** A sheet holding a detail to note and save, open unless told otherwise. */
const details = (
  { Sheet, SheetBody, SheetFooter, Button }: Style,
  props: Partial<React.ComponentProps<Style['Sheet']>> = {},
) => (
  <Sheet open onOpenChange={() => {}} title="Order details" description="Placed on the first of the month." {...props}>
    <SheetBody>
      <label>
        Note <input />
      </label>
    </SheetBody>
    <SheetFooter>
      <Button variant="primary">Save</Button>
    </SheetFooter>
  </Sheet>
)

/** A page that opens the sheet from a button and closes it when asked, as an app holds one. */
function Page({ style, side }: { style: Style; side?: SheetSide }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <style.Button onClick={() => setOpen(true)}>Show details</style.Button>
      {details(style, { open, onOpenChange: setOpen, side })}
    </>
  )
}

describe.each(EACH_STYLE)('a Sheet drawn by %s', (_, style) => {
  const { UiProvider } = style
  const show = (props: Partial<React.ComponentProps<Style['Sheet']>> = {}) => details(style, props)

  test('is nowhere in the document while closed', () => {
    render(show({ open: false }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.queryByText('Order details')).toBeNull()
  })

  test('is a dialog named by its title and described by its description, holding what it was given', () => {
    render(show())
    const sheet = screen.getByRole('dialog', {
      name: 'Order details',
      description: 'Placed on the first of the month.',
    })
    expect(within(sheet).getByRole('textbox', { name: 'Note' })).toBeTruthy()
    expect(within(sheet).getByRole('button', { name: 'Save' })).toBeTruthy()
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
    await pressOutside(user)
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('keeps drafts from a press outside where told to, and still closes on Escape', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(show({ disablePointerDismissal: true, onOpenChange }))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    await user.click(screen.getByRole('textbox', { name: 'Note' }))
    await user.keyboard('{Escape}')
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false)
  })

  test('keeps the focus where it was through a press outside it refuses', async () => {
    const user = userEvent.setup()
    render(show({ disablePointerDismissal: true }))
    const note = screen.getByRole('textbox', { name: 'Note' })
    await user.click(note)
    await user.click(layerOutside(screen.getByRole('dialog', { name: 'Order details' })))
    expect(document.activeElement).toBe(note)
  })

  test('asks nothing while busy, from Escape, its close button or a press outside', async () => {
    const user = userEvent.setup({ pointerEventsCheck: 0 })
    const onOpenChange = vi.fn()
    render(show({ busy: true, onOpenChange }))
    await user.click(screen.getByRole('textbox', { name: 'Note' }))
    await user.keyboard('{Escape}')
    await user.click(screen.getByRole('button', { name: 'Close' }))
    await pressOutside(user)
    expect(onOpenChange).not.toHaveBeenCalled()
    expect(screen.getByRole('dialog', { name: 'Order details' })).toBeTruthy()
  })

  test('lets the keyboard reach its body while there is more of it to scroll to', async () => {
    layOut(400)
    const user = userEvent.setup()
    render(show())
    const note = screen.getByRole('textbox', { name: 'Note' })
    await user.click(note)
    await user.tab({ shift: true })
    expect(document.activeElement?.contains(note)).toBe(true)
    expect(document.activeElement).not.toBe(note)
  })

  test('passes its body by while all of it is in view', async () => {
    layOut(100)
    const user = userEvent.setup()
    render(show())
    const note = screen.getByRole('textbox', { name: 'Note' })
    await user.click(note)
    await user.tab({ shift: true })
    expect(document.activeElement?.contains(note)).toBe(false)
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
    const sheet = screen.getByRole('dialog', { name: 'Order details' })
    await waitFor(() => expect(sheet.contains(document.activeElement)).toBe(true))
    await user.click(within(sheet).getByRole('textbox', { name: 'Note' }))
    await user.keyboard('{Escape}')
    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull())
    await waitFor(() => expect(document.activeElement).toBe(opener))
  })

  test.each<SheetSide>(['left', 'right'])('slides in from the %s edge as the same dialog', async (side) => {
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
