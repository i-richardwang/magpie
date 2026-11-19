import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, test, vi } from 'vitest'

import type { AccordionItem } from './accordion'
import { Accordion } from './accordion'

afterEach(cleanup)

const ITEMS: AccordionItem[] = [
  { value: 'advanced', title: 'Advanced options', children: 'Retries and timeouts' },
  {
    value: 'publish',
    title: 'Publish settings',
    children: 'Who can see it',
    action: <button type="button">Rename</button>,
  },
  { value: 'danger', title: 'Danger zone', children: 'Delete the project', disabled: true },
]

const heading = (name: string) => screen.getByRole('button', { name })

describe('a wren Accordion', () => {
  test('heads each section with a button saying whether it is open, and which section it opens', async () => {
    const user = userEvent.setup()
    render(<Accordion items={ITEMS} />)
    const advanced = heading('Advanced options')
    expect(advanced.getAttribute('aria-expanded')).toBe('false')
    await user.click(advanced)
    expect(advanced.getAttribute('aria-expanded')).toBe('true')
    const panel = document.getElementById(advanced.getAttribute('aria-controls') ?? '')
    expect(panel?.textContent).toBe('Retries and timeouts')
    expect(screen.getByText('Retries and timeouts')).toBeTruthy()
  })

  test('keeps more than one section open, unless told otherwise', async () => {
    const user = userEvent.setup()
    const { unmount } = render(<Accordion items={ITEMS} />)
    await user.click(heading('Advanced options'))
    await user.click(heading('Publish settings'))
    expect(heading('Advanced options').getAttribute('aria-expanded')).toBe('true')
    expect(heading('Publish settings').getAttribute('aria-expanded')).toBe('true')
    unmount()
    render(<Accordion items={ITEMS} multiple={false} />)
    await user.click(heading('Advanced options'))
    await user.click(heading('Publish settings'))
    expect(heading('Advanced options').getAttribute('aria-expanded')).toBe('false')
    expect(heading('Publish settings').getAttribute('aria-expanded')).toBe('true')
  })

  test('tells the caller which sections are open, and shows what it is given open', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Accordion items={ITEMS} value={['publish']} onValueChange={onValueChange} />)
    expect(heading('Publish settings').getAttribute('aria-expanded')).toBe('true')
    await user.click(heading('Advanced options'))
    expect(onValueChange.mock.calls[0]?.[0]).toEqual(['publish', 'advanced'])
    expect(heading('Advanced options').getAttribute('aria-expanded')).toBe('false')
  })

  test('stops Tab at each heading it can open, and at what acts on a section, and opens one by Enter', async () => {
    const user = userEvent.setup()
    render(<Accordion items={ITEMS} />)
    await user.tab()
    expect(document.activeElement).toBe(heading('Advanced options'))
    await user.tab()
    expect(document.activeElement).toBe(heading('Publish settings'))
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Rename' }))
    await user.tab()
    expect(document.activeElement).toBe(document.body)
    await user.tab({ shift: true })
    await user.tab({ shift: true })
    await user.keyboard('{Enter}')
    expect(heading('Publish settings').getAttribute('aria-expanded')).toBe('true')
  })

  test('does not open a section that cannot be opened', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<Accordion items={ITEMS} onValueChange={onValueChange} />)
    const danger = heading('Danger zone')
    expect(danger.hasAttribute('data-disabled')).toBe(true)
    await user.click(danger)
    expect(danger.getAttribute('aria-expanded')).toBe('false')
    expect(onValueChange).not.toHaveBeenCalled()
  })

  test('puts what acts on a section beside its heading, not in it', async () => {
    const user = userEvent.setup()
    render(<Accordion items={ITEMS} />)
    const rename = screen.getByRole('button', { name: 'Rename' })
    expect(heading('Publish settings').contains(rename)).toBe(false)
    await user.click(rename)
    expect(heading('Publish settings').getAttribute('aria-expanded')).toBe('false')
  })

  test('hides its marks from a screen reader, and draws none when told', () => {
    const { container, unmount } = render(<Accordion items={ITEMS} />)
    const marks = container.querySelectorAll('.wren-accordion-indicator')
    expect(marks).toHaveLength(3)
    for (const mark of marks) expect(mark.getAttribute('aria-hidden')).toBe('true')
    unmount()
    const { container: bare } = render(<Accordion items={ITEMS} indicator="none" />)
    expect(bare.querySelector('.wren-accordion-indicator')).toBeNull()
  })
})
