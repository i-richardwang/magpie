import { act, render, screen, within } from '@testing-library/react'
import { describe, expect, test } from 'vitest'

import { advance, clockedUser, fakeClock } from '../../../testing/clock'
import { gone } from '../../../testing/queries'
import { EACH_STYLE } from '../../../testing/styles'
import type { TruncateAnchor } from './truncate'
import { TruncateRoot, truncateProps } from './truncate'

// Words are cut where they run past their box, which jsdom never lays out: a test says how wide
// (or tall) the words would run and how much room they have, as a browser would measure them.
fakeClock()

/** Longer than any style's rest before a tooltip opens. */
const rest = () => advance(1000)

/** A name in Chinese, fifteen characters long, which loses its sense once a few are cut. */
const CJK = '欧阳明远司马长风诸葛云帆上官燕'
/** A name in Latin letters, forty-eight characters long. */
const LATIN = 'Bartholomew Alexander Fitzwilliam-Montgomery III'

/** Gives the words held by `element` a box `room` wide and as wide again as they run (`runs`). */
function layOutAcross(element: HTMLElement, runs: number, room: number) {
  Object.defineProperty(element, 'scrollWidth', { configurable: true, get: () => runs })
  Object.defineProperty(element, 'clientWidth', { configurable: true, get: () => room })
}

/** Gives the words held by `element` a box `room` tall and as tall again as they run (`runs`). */
function layOutDown(element: HTMLElement, runs: number, room: number) {
  Object.defineProperty(element, 'scrollHeight', { configurable: true, get: () => runs })
  Object.defineProperty(element, 'clientHeight', { configurable: true, get: () => room })
}

/**
 * What holds the words `element` is or is in, which a style cuts them in: what the Truncate
 * draws, or the one element its words are (a link), where the style cuts them in that.
 */
const holderOf = (element: HTMLElement) => element.closest('[data-truncate]') as HTMLElement

/** How many times the words are drawn: once in the page, and again in the tooltip while it shows them whole. */
const drawn = (words: string) => screen.queryAllByText(words).length

/** Presses Tab until `element` has the focus, as a reader with a keyboard reaches it. */
async function tabTo(user: ReturnType<typeof clockedUser>, element: HTMLElement) {
  for (let presses = 0; document.activeElement !== element && presses < 20; presses++) await user.tab()
  expect(document.activeElement).toBe(element)
}

describe.each(EACH_STYLE)('a Truncate drawn by %s', (_, { Truncate }) => {
  test('shows words cut short whole once the pointer has rested on them, Chinese as Latin', async () => {
    const user = clockedUser()
    render(
      <>
        <Truncate>{CJK}</Truncate>
        <Truncate>{LATIN}</Truncate>
      </>,
    )
    for (const words of [CJK, LATIN]) {
      const shown = screen.getByText(words)
      layOutAcross(shown, 480, 120)
      await user.hover(shown)
      await rest()
      expect(drawn(words)).toBe(2)
      await user.unhover(shown)
      await rest()
      expect(drawn(words)).toBe(1)
    }
  })

  test('shows nothing more for words that fit their line', async () => {
    const user = clockedUser()
    render(<Truncate>{CJK}</Truncate>)
    const shown = screen.getByText(CJK)
    layOutAcross(shown, 120, 120)
    await user.hover(shown)
    await rest()
    expect(drawn(CJK)).toBe(1)
  })

  test('is measured as it would open, so words cut since they were drawn are shown whole', async () => {
    const user = clockedUser()
    render(<Truncate>{LATIN}</Truncate>)
    const shown = screen.getByText(LATIN)
    layOutAcross(shown, 120, 120)
    await user.hover(shown)
    await rest()
    expect(drawn(LATIN)).toBe(1)
    await user.unhover(shown)
    layOutAcross(shown, 480, 120)
    await user.hover(shown)
    await rest()
    expect(drawn(LATIN)).toBe(2)
  })

  test('given lines, is cut where its words run down past them, not across', async () => {
    const user = clockedUser()
    render(<Truncate lines={2}>{LATIN}</Truncate>)
    const shown = screen.getByText(LATIN)
    layOutAcross(shown, 120, 120)
    layOutDown(shown, 44, 44)
    await user.hover(shown)
    await rest()
    expect(drawn(LATIN)).toBe(1)
    await user.unhover(shown)
    layOutDown(shown, 66, 44)
    await user.hover(shown)
    await rest()
    expect(drawn(LATIN)).toBe(2)
  })

  test('leaves its words in the page whole and read once: no description, and no stop for Tab', async () => {
    const user = clockedUser()
    render(
      <>
        <Truncate>{CJK}</Truncate>
        <button type="button">After</button>
      </>,
    )
    const shown = screen.getByText(CJK)
    layOutAcross(shown, 480, 120)
    expect(shown.textContent).toBe(CJK)
    await user.hover(shown)
    await rest()
    expect(drawn(CJK)).toBe(2)
    for (let at = shown; at !== document.body; at = at.parentElement as HTMLElement) {
      expect(at.hasAttribute('aria-describedby')).toBe(false)
      expect(at.hasAttribute('tabindex')).toBe(false)
    }
    await user.tab()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }))
  })

  test('shows them whole as a link among its words takes the keyboard’s focus, and not after Escape', async () => {
    const user = clockedUser()
    render(
      <Truncate>
        <a href="#/people/1">{CJK}</a>
      </Truncate>,
    )
    const link = screen.getByRole('link', { name: CJK })
    layOutAcross(holderOf(link), 480, 120)
    await tabTo(user, link)
    expect(drawn(CJK)).toBe(2)
    await user.keyboard('{Escape}')
    await rest()
    expect(drawn(CJK)).toBe(1)
    expect(document.activeElement).toBe(link)
  })

  test('stays quiet when focus is given without moving keys, as on focus return or a script’s focus()', async () => {
    render(
      <Truncate>
        <a href="#/people/1">{CJK}</a>
      </Truncate>,
    )
    const link = screen.getByRole('link', { name: CJK })
    layOutAcross(holderOf(link), 480, 120)
    act(() => link.focus())
    await rest()
    expect(document.activeElement).toBe(link)
    expect(drawn(CJK)).toBe(1)
  })
})

/** Gives `element` a box at `left` and `top`, `width` by `height`, as a browser would lay it out. */
function placeAt(element: Element, left: number, top: number, width: number, height: number) {
  element.getBoundingClientRect = () => new DOMRect(left, top, width, height)
  Object.defineProperty(element, 'clientWidth', { configurable: true, get: () => width })
  Object.defineProperty(element, 'clientHeight', { configurable: true, get: () => height })
}

describe('the card of words cut', () => {
  test('stands across at the first words cut, as far as what holds them shows them, and down at what it opens from', async () => {
    const user = clockedUser()
    let anchor: TruncateAnchor | undefined
    render(
      <div data-testid="frame" style={{ overflowX: 'auto', overflowY: 'hidden' }}>
        <TruncateRoot
          card={(_, at) => {
            anchor = at
            return null
          }}
        >
          <button type="button">
            <span {...truncateProps(1, false)}>{CJK}</span>
            <span {...truncateProps(1, false)}>{LATIN}</span>
          </button>
        </TruncateRoot>
      </div>,
    )
    const latin = screen.getByText(LATIN)
    layOutAcross(screen.getByText(CJK), 120, 120)
    layOutAcross(latin, 480, 120)
    placeAt(screen.getByTestId('frame'), 0, 0, 200, 100)
    placeAt(screen.getByRole('button'), 0, 30, 400, 40)
    placeAt(latin, 150, 40, 120, 20)
    await user.hover(screen.getByRole('button'))
    await rest()
    expect(anchor?.contextElement).toBe(latin)
    expect(anchor?.getBoundingClientRect()).toMatchObject({ left: 150, right: 200, width: 50, top: 30, bottom: 70 })
    placeAt(latin, 240, 40, 120, 20)
    placeAt(screen.getByRole('button'), 0, 10, 400, 40)
    expect(anchor?.getBoundingClientRect()).toMatchObject({ left: 240, right: 360, top: 10, bottom: 50 })
  })

  test('passes over words cut that what holds them has scrolled out of view', async () => {
    const user = clockedUser()
    let anchor: TruncateAnchor | undefined
    let listed: readonly string[] = []
    render(
      <div data-testid="frame" style={{ overflowX: 'auto', overflowY: 'hidden' }}>
        <TruncateRoot
          card={(words, at) => {
            listed = words
            anchor = at
            return null
          }}
        >
          <button type="button">
            <span {...truncateProps(1, false)}>{CJK}</span>
            <span {...truncateProps(1, false)}>{LATIN}</span>
          </button>
        </TruncateRoot>
      </div>,
    )
    const [cjk, latin] = [screen.getByText(CJK), screen.getByText(LATIN)]
    layOutAcross(cjk, 480, 120)
    layOutAcross(latin, 480, 120)
    placeAt(screen.getByTestId('frame'), 0, 0, 200, 100)
    placeAt(cjk, -200, 40, 120, 20)
    placeAt(latin, 40, 40, 120, 20)
    await user.hover(screen.getByRole('button'))
    await rest()
    expect(anchor?.contextElement).toBe(latin)
    expect(listed).toEqual([CJK, LATIN])
  })
})

describe.each(EACH_STYLE)('words cut in a control drawn by %s', (_, ui) => {
  const {
    AppShell,
    Sidebar,
    NavLink,
    Select,
    DatePicker,
    Segmented,
    Table,
    TableHead,
    TableRow,
    TableCell,
    LegendItem,
    Legend,
  } = ui

  test('a place in the sidebar shows its words whole as it takes the keyboard’s focus, and under the pointer', async () => {
    const user = clockedUser()
    render(
      <AppShell
        sidebar={
          <Sidebar logo={<a href="#/">Acme</a>}>
            <NavLink href="#/people" icon={<svg aria-hidden="true" />}>
              {LATIN}
            </NavLink>
          </Sidebar>
        }
      >
        <h1>People</h1>
      </AppShell>,
    )
    const [navigation] = screen.getAllByRole('navigation', { name: 'Navigation' })
    const place = within(navigation as HTMLElement).getByRole('link', { name: LATIN })
    layOutAcross(within(place).getByText(LATIN), 480, 120)
    const before = drawn(LATIN)
    await tabTo(user, place)
    expect(drawn(LATIN)).toBe(before + 1)
    await user.keyboard('{Escape}')
    await rest()
    expect(drawn(LATIN)).toBe(before)
    await user.hover(place)
    await rest()
    expect(drawn(LATIN)).toBe(before + 1)
  })

  test('a Select’s trigger shows the choice whole as it takes the keyboard’s focus', async () => {
    const user = clockedUser()
    render(
      <Select
        aria-label="Owner"
        value="long"
        options={[
          { value: 'long', label: CJK },
          { value: 'short', label: '周明' },
        ]}
      />,
    )
    const trigger = screen.getByRole('combobox', { name: 'Owner' })
    layOutAcross(within(trigger).getByText(CJK), 480, 120)
    const before = drawn(CJK)
    await tabTo(user, trigger)
    expect(drawn(CJK)).toBe(before + 1)
  })

  test('a DatePicker’s trigger shows its words whole as it takes the keyboard’s focus, and is drawn open only for its calendar', async () => {
    const user = clockedUser()
    render(<DatePicker aria-label="Joined" placeholder={LATIN} />)
    const trigger = screen.getByRole('combobox', { name: 'Joined' })
    layOutAcross(within(trigger).getByText(LATIN), 480, 120)
    await tabTo(user, trigger)
    expect(drawn(LATIN)).toBe(2)
    expect(trigger.hasAttribute('data-popup-open')).toBe(false)
    await user.keyboard('{Enter}')
    expect(trigger.hasAttribute('data-popup-open')).toBe(true)
    await user.keyboard('{Escape}')
    await gone('dialog')
    await rest()
    expect(document.activeElement).toBe(trigger)
    expect(drawn(LATIN)).toBe(1)
  })

  test('a sortable column’s name shows it whole as its button takes the keyboard’s focus', async () => {
    const user = clockedUser()
    render(
      <Table
        aria-label="People"
        empty="No one"
        head={
          <>
            <TableHead sort="none" onSort={() => {}}>
              {LATIN}
            </TableHead>
            <TableHead width="120px">Joined</TableHead>
          </>
        }
      >
        <TableRow>
          <TableCell>{CJK}</TableCell>
          <TableCell>2026-12-03</TableCell>
        </TableRow>
      </Table>,
    )
    const sort = screen.getByRole('button', { name: LATIN })
    layOutAcross(within(sort).getByText(LATIN), 480, 120)
    await tabTo(user, sort)
    expect(drawn(LATIN)).toBe(2)
  })

  test('a cell’s words are cut and shown whole under the pointer', async () => {
    const user = clockedUser()
    render(
      <Table aria-label="People" empty="No one" head={<TableHead>Name</TableHead>}>
        <TableRow>
          <TableCell>{CJK}</TableCell>
        </TableRow>
      </Table>,
    )
    const cell = screen.getByRole('cell', { name: CJK })
    const shown = within(cell).getByText(CJK)
    layOutAcross(shown, 480, 120)
    await user.hover(shown)
    await rest()
    expect(drawn(CJK)).toBe(2)
  })

  test('a legend’s entry that picks its series out shows its name whole as it takes the keyboard’s focus', async () => {
    const user = clockedUser()
    render(
      <Legend aria-label="Series">
        <LegendItem color="var(--color-chart-1)" label={LATIN} onPressedChange={() => {}} />
      </Legend>,
    )
    const toggle = screen.getByRole('button', { name: LATIN })
    layOutAcross(within(toggle).getByText(LATIN), 480, 120)
    await tabTo(user, toggle)
    expect(drawn(LATIN)).toBe(2)
  })

  test('a segment’s label is shown whole as its option takes the keyboard’s focus, never in a title', async () => {
    const user = clockedUser()
    render(
      <Segmented
        aria-label="Shown"
        block
        value="latin"
        onValueChange={() => {}}
        options={[
          { value: 'latin', label: LATIN },
          { value: 'all', label: 'All' },
        ]}
      />,
    )
    const option = screen.getByRole('radio', { name: LATIN })
    layOutAcross(within(option).getByText(LATIN), 480, 120)
    expect(option.hasAttribute('title')).toBe(false)
    await tabTo(user, option)
    expect(drawn(LATIN)).toBe(2)
  })
})

describe.each(EACH_STYLE)('words cut under a link stretched over what holds them, drawn by %s', (_, ui) => {
  const { CardGrid, Card, CardLink } = ui

  test('a card’s quiet line, which its title’s link covers, is shown whole as the pointer rests on the card', async () => {
    const user = clockedUser()
    render(
      <CardGrid aria-label="Reports">
        <Card title={<CardLink href="#/reports/1">Weekly numbers</CardLink>} description={CJK} />
      </CardGrid>,
    )
    const line = screen.getByText(CJK)
    layOutAcross(line, 480, 120)
    await user.hover(line)
    await rest()
    expect(drawn(CJK)).toBe(2)
  })

  test('and as its title’s link takes the keyboard’s focus', async () => {
    const user = clockedUser()
    render(
      <CardGrid aria-label="Reports">
        <Card title={<CardLink href="#/reports/1">Weekly numbers</CardLink>} description={CJK} />
      </CardGrid>,
    )
    layOutAcross(screen.getByText(CJK), 480, 120)
    await tabTo(user, screen.getByRole('link', { name: 'Weekly numbers' }))
    expect(drawn(CJK)).toBe(2)
  })

  test('lists every cut line of the card in the order it is read, and shows nothing where none is cut', async () => {
    const user = clockedUser()
    render(
      <CardGrid aria-label="Reports">
        <Card title={<CardLink href="#/reports/1">{LATIN}</CardLink>} description={CJK} />
      </CardGrid>,
    )
    const title = holderOf(screen.getByRole('link', { name: LATIN }))
    const line = screen.getByText(CJK)
    layOutDown(title, 44, 44)
    layOutAcross(line, 120, 120)
    await user.hover(line)
    await rest()
    expect(drawn(LATIN) + drawn(CJK)).toBe(2)
    await user.unhover(line)
    await rest()
    layOutDown(title, 66, 44)
    layOutAcross(line, 480, 120)
    await user.hover(line)
    await rest()
    const [, wholeTitle] = screen.getAllByText(LATIN)
    const [, wholeLine] = screen.getAllByText(CJK)
    expect(wholeTitle?.compareDocumentPosition(wholeLine as Node)).toBe(Node.DOCUMENT_POSITION_FOLLOWING)
  })
})

describe.each(EACH_STYLE)('words cut where nothing can hover, drawn by %s', (_, ui) => {
  const { Truncate, Select, Table, TableHead, TableRow, TableCell, Legend, LegendItem, Segmented } = ui

  /** Whether the words wrap whole where nothing can hover, as the style's sheet draws those so marked. */
  const wraps = (words: HTMLElement) => words.hasAttribute('data-truncate-wraps')

  test('wrap whole standing alone, in a cell, and in a control that leads nowhere and opens nothing', () => {
    render(
      <>
        <Truncate>{CJK}</Truncate>
        <Table
          aria-label="People"
          empty="No one"
          head={
            <TableHead sort="none" onSort={() => {}}>
              {LATIN}
            </TableHead>
          }
        >
          <TableRow>
            <TableCell>{CJK}</TableCell>
          </TableRow>
        </Table>
        <Legend aria-label="Series">
          <LegendItem color="var(--color-chart-1)" label={LATIN} onPressedChange={() => {}} />
        </Legend>
      </>,
    )
    for (const words of screen.getAllByText(CJK)) expect(wraps(words)).toBe(true)
    expect(wraps(within(screen.getByRole('button', { name: LATIN, pressed: false })).getByText(LATIN))).toBe(true)
    expect(wraps(within(screen.getByRole('columnheader')).getByText(LATIN))).toBe(true)
  })

  test('keep the line of a control that opens what shows them, and of a segment’s track', () => {
    render(
      <>
        <Select aria-label="Owner" value="long" options={[{ value: 'long', label: CJK }]} />
        <Segmented
          aria-label="Shown"
          value="latin"
          onValueChange={() => {}}
          options={[{ value: 'latin', label: LATIN }]}
        />
      </>,
    )
    expect(wraps(within(screen.getByRole('combobox', { name: 'Owner' })).getByText(CJK))).toBe(false)
    expect(wraps(within(screen.getByRole('radio', { name: LATIN })).getByText(LATIN))).toBe(false)
  })
})
