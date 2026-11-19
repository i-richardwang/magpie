import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test } from 'vitest'

import { CommandPalette } from './command'

afterEach(cleanup)

const THINGS = ['Apple', 'Apricot', 'Axe']

function Palette() {
  const [term, setTerm] = useState('')
  const found = THINGS.filter((name) => term.trim() && name.toLowerCase().includes(term.toLowerCase()))
  return (
    <CommandPalette
      aria-label="Find"
      open
      onOpenChange={() => {}}
      term={term}
      onTermChange={setTerm}
      groups={
        found.length > 0
          ? [{ key: 'all', label: 'All', items: found.map((name) => ({ key: name, title: name, href: `/${name}` })) }]
          : []
      }
      searching={false}
      placeholder="Name"
      hint="Find a thing"
      empty="Nothing found"
    />
  )
}

describe("laper's command palette", () => {
  test('marks what matched in each result', async () => {
    const user = userEvent.setup()
    render(<Palette />)
    await user.type(await screen.findByRole('combobox', { name: 'Find' }), 'ap')
    await screen.findByRole('option', { name: /Apple/ })
    expect([...document.querySelectorAll('mark')].map((each) => each.textContent)).toEqual(['Ap', 'Ap'])
  })
})
