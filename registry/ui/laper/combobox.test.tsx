import { cleanup, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, describe, expect, test } from 'vitest'

import type { ComboboxOption } from '../contract/combobox'
import { Combobox, TreeSelect } from './combobox'
import type { TreeOption } from './tree'

afterEach(cleanup)

/** Made-up things a search answers with: those whose name holds the term. */
const TREES = ['Maple', 'Magnolia', 'Oak']

/**
 * An owner as the app's are: the choice saves as it changes, and the choice and what was found
 * are built afresh on every render.
 */
function Owner({ pill = false, clearable = false }: { pill?: boolean; clearable?: boolean }) {
  const [chosen, setChosen] = useState<string | null>('Oak')
  const [saves, setSaves] = useState(0)
  const [term, setTerm] = useState('')
  const found = term ? TREES.filter((tree) => tree.toLowerCase().includes(term.toLowerCase())) : []
  const search = {
    'aria-label': 'Tree',
    value: chosen === null ? null : { value: chosen, label: chosen },
    options: found.map((tree) => ({ value: tree, label: tree })),
    onSearch: setTerm,
    onValueChange: (next: ComboboxOption | null) => {
      setChosen(next?.value ?? null)
      setSaves((count) => count + 1)
    },
    placeholder: 'Any tree',
    empty: 'Nothing found',
  }
  return (
    <>
      {pill ? (
        <Combobox {...search} variant="pill" hint="Name" clearable />
      ) : (
        <Combobox {...search} clearable={clearable} />
      )}
      <output data-testid="saved">{`${chosen ?? 'none'} (${saves})`}</output>
      <output data-testid="term">{term}</output>
    </>
  )
}

const field = () => screen.getByRole<HTMLInputElement>('combobox', { name: 'Tree' })
/** The choice, and how many times one was saved. */
const saved = () => screen.getByTestId('saved').textContent
const term = () => screen.getByTestId('term').textContent
/** The options listed, each as it reads, once the list holds `first`. */
const listed = async (first: string) => {
  await screen.findByRole('option', { name: new RegExp(first) })
  return screen.getAllByRole('option').map((option) => option.textContent)
}

describe('a combobox drawn as a field', () => {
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

  test('empties the choice with Clear', async () => {
    const user = userEvent.setup()
    render(<Owner clearable />)
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(saved()).toBe('none (1)')
    expect(field().value).toBe('')
  })
})

describe('a combobox drawn as a pill', () => {
  test('searches through its owner, what matched marked, and keeps the choice listed', async () => {
    const user = userEvent.setup()
    render(<Owner pill />)
    await user.click(screen.getByRole('combobox', { name: 'Tree: Oak' }))
    await user.type(await screen.findByRole('combobox', { name: 'Search Tree' }), 'ma')
    expect(term()).toBe('ma')
    expect(await listed('Maple')).toEqual(['Oak', 'Maple', 'Magnolia'])
    expect([...document.querySelectorAll('mark')].map((each) => each.textContent)).toEqual(['Ma', 'Ma'])
  })

  test('empties the choice and the search alike with the button at its end', async () => {
    const user = userEvent.setup()
    render(<Owner pill />)
    await user.click(screen.getByRole('combobox', { name: 'Tree: Oak' }))
    const search = await screen.findByRole<HTMLInputElement>('combobox', { name: 'Search Tree' })
    await user.type(search, 'ma')
    await user.click(screen.getByRole('button', { name: 'Clear' }))
    expect(saved()).toBe('none (1)')
    expect(term()).toBe('')
    expect(search.value).toBe('')
  })
})

const area = (value: string, label: string, parent: string | null): TreeOption => ({ value, label, parent })

/** A made-up tree: two roots, one holding two levels. */
const AREAS = [
  area('n', 'North', null),
  area('n1', 'North Bay', 'n'),
  area('n1a', 'Harbour', 'n1'),
  area('n1b', 'Old Town', 'n1'),
  area('n2', 'North Hills', 'n'),
  area('s', 'South', null),
]

function AreaOwner(props: { initial?: string | null; options?: TreeOption[] }) {
  const [value, setValue] = useState<string | null>(props.initial ?? null)
  return (
    <>
      <TreeSelect
        aria-label="Area"
        options={props.options ?? AREAS}
        value={value}
        onValueChange={setValue}
        placeholder="Everywhere"
        root="All"
        hint="Search areas"
        empty="Nothing found"
      />
      <span data-testid="value">{value ?? 'none'}</span>
    </>
  )
}

/** The pill, read as what it chooses and then the choice. */
const pill = () => screen.getByRole('combobox', { name: /^Area: / })
const pillName = () => pill().getAttribute('aria-label')
const searchField = () => screen.getByRole('combobox', { name: 'Search Area' })
const chosen = () => screen.getByTestId('value').textContent
/** What the card says to assistive technology. */
const announced = () =>
  screen
    .getAllByRole('status')
    .map((each) => each.textContent?.replace('\u2060', ''))
    .filter(Boolean)
const path = () =>
  within(screen.getByRole('navigation', { name: 'Path' }))
    .getAllByText(/./)
    .map((each) => each.textContent)
/** Opens the card, as a press on the pill does, once it is there. */
const open = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(pill())
  await screen.findByRole('listbox')
}

describe('a tree select', () => {
  test('browses from the roots, a choice with options in it opening them, one without closing the card', async () => {
    const user = userEvent.setup()
    render(<AreaOwner />)
    expect(pillName()).toBe('Area: Everywhere')

    await open(user)
    expect(await listed('North')).toEqual(['North', 'South'])

    await user.click(screen.getByRole('option', { name: 'North' }))
    expect(chosen()).toBe('n')
    expect(await listed('North Bay')).toEqual(['North Bay', 'North Hills'])
    expect(path()).toEqual(['All', 'North'])

    await user.click(screen.getByRole('option', { name: 'North Bay' }))
    await user.click(await screen.findByRole('option', { name: 'Old Town' }))
    expect(chosen()).toBe('n1b')
    await waitFor(() => expect(screen.queryByRole('listbox')).toBeNull())
    expect(pillName()).toBe('Area: North · North Bay · Old Town')
  })

  test('opens on the level of the choice, each step of the path choosing what it names', async () => {
    const user = userEvent.setup()
    render(<AreaOwner initial="n1a" />)
    await open(user)
    expect(await listed('Harbour')).toEqual(['Harbour', 'Old Town'])
    expect(screen.getByRole('option', { name: 'Harbour', selected: true })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'North' }))
    expect(chosen()).toBe('n')
    await user.click(screen.getByRole('button', { name: 'All' }))
    expect(chosen()).toBe('none')
  })

  test('searches every level at once, each result under its path', async () => {
    const user = userEvent.setup()
    render(<AreaOwner />)
    await open(user)
    await user.type(searchField(), 'north')
    // The shallowest first; each deeper one under its path.
    expect(await listed('NorthNorth Bay')).toEqual(['North', 'NorthNorth Bay', 'NorthNorth Hills'])
    expect(screen.queryByRole('navigation', { name: 'Path' })).toBeNull()

    await user.clear(searchField())
    await user.type(searchField(), 'HARB')
    expect(await listed('Harbour')).toEqual(['NorthNorth BayHarbour'])
    expect(announced()).toEqual(['1 result'])
    await user.type(searchField(), 'xyz')
    expect(await screen.findByText('Nothing found')).toBeTruthy()
  })

  test('lists the shallowest fifty of many, saying how many it found', async () => {
    const user = userEvent.setup()
    const spots = Array.from({ length: 60 }, (_, index) => area(`s${index}`, `Spot ${index}`, 's'))
    render(<AreaOwner options={[...AREAS, ...spots]} />)
    await open(user)
    await user.type(searchField(), 'o')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(50))
    expect(
      screen
        .getAllByRole('option')
        .slice(0, 3)
        .map((each) => each.textContent),
    ).toEqual(['North', 'South', 'NorthNorth Bay'])
    expect(announced()).toEqual(['66 results, the first 50 shown'])
  })

  test('goes up a level on Backspace in the empty search', async () => {
    const user = userEvent.setup()
    render(<AreaOwner initial="n1a" />)
    await open(user)
    await user.type(searchField(), '{Backspace}')
    expect(chosen()).toBe('n1')
    await user.type(searchField(), '{Backspace}')
    expect(chosen()).toBe('n')
  })
})
