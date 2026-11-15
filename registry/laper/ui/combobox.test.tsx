import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test } from 'vitest'

import { SearchSelect } from './combobox'

afterEach(cleanup)

/** Made-up things a search answers with: those whose name holds the term. */
const TREES = ['Maple', 'Magnolia', 'Oak']

/**
 * An owner as the app's are: the choice saves as it changes, and the choice and what was found
 * are built afresh on every render.
 */
function Owner({ clearable = false }: { clearable?: boolean }) {
  const [chosen, setChosen] = useState<string | null>('Oak')
  const [saves, setSaves] = useState(0)
  const [term, setTerm] = useState('')
  const found = term ? TREES.filter((tree) => tree.toLowerCase().includes(term.toLowerCase())) : []
  return (
    <>
      <SearchSelect
        aria-label="Tree"
        value={chosen === null ? null : { value: chosen, label: chosen }}
        options={found.map((tree) => ({ value: tree, label: tree }))}
        onSearch={setTerm}
        onValueChange={(next) => {
          setChosen(next?.value ?? null)
          setSaves((count) => count + 1)
        }}
        clearable={clearable}
        placeholder="Any tree"
        empty="Nothing found"
      />
      <output data-testid="saved">{`${chosen ?? 'none'} (${saves})`}</output>
      <output data-testid="term">{term}</output>
    </>
  )
}

const field = () => screen.getByRole<HTMLInputElement>('combobox', { name: 'Tree' })
/** The choice, and how many times one was saved. */
const saved = () => screen.getByTestId('saved').textContent
const term = () => screen.getByTestId('term').textContent
const listed = async (first: string) => {
  await screen.findByRole('option', { name: first })
  return screen.getAllByRole('option').map((option) => option.textContent)
}

describe('a search select', () => {
  test('keeps each key typed into a field that holds a choice', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    expect(field().value).toBe('Oak')

    await user.click(field())
    await user.keyboard('{End}{Backspace}{Backspace}x')
    expect(field().value).toBe('Ox')
    expect(term()).toBe('Ox')
    expect(saved()).toBe('Oak (0)')
  })

  test('starts a new search when the field is emptied, the choice kept and shown again on leaving', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.clear(field())
    expect(field().value).toBe('')
    expect(saved()).toBe('Oak (0)')

    await user.keyboard('ma')
    expect(await listed('Maple')).toEqual(['Oak', 'Maple', 'Magnolia'])
    await user.keyboard('{Escape}')
    await waitFor(() => expect(field().value).toBe('Oak'))
    expect(saved()).toBe('Oak (0)')
  })

  test('chooses what is picked', async () => {
    const user = userEvent.setup()
    render(<Owner />)
    await user.clear(field())
    await user.keyboard('mag')
    await user.click(await screen.findByRole('option', { name: 'Magnolia' }))
    expect(saved()).toBe('Magnolia (1)')
    expect(field().value).toBe('Magnolia')
  })

  test('empties the choice with 清除', async () => {
    const user = userEvent.setup()
    render(<Owner clearable />)
    await user.click(screen.getByRole('button', { name: '清除' }))
    expect(saved()).toBe('none (1)')
    expect(field().value).toBe('')
  })
})
