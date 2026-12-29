// What a change of state leaves where it was, measured on the workbench's own demos as a person
// changes them there: a box ticked, a word typed, a field emptied and left (geometry.ts). Each
// is measured in a demo of a page; a page a style does not list is not measured in that style,
// and a style left out where it lists the page is named, with why, beside the demo.

import type { Locator, Page } from 'playwright'

/** Where an element lies, from the top left of the demo it stands in. */
interface Rect {
  x: number
  y: number
  width: number
  height: number
}

/** A demo, by the address of its page and its title, and the styles it is measured in where not every one. */
interface Demo {
  page: string
  title: string
  styles?: readonly string[] | undefined
}

export interface Invariant {
  /** What is held, as the report names it. */
  name: string
  demos: readonly Demo[]
  /** Changes the demo's state as a person would, and says what moved and by how much. */
  check: (demo: Locator, page: Page) => Promise<string[]>
}

/** Less than this is no move: the same state lays out the same, to the pixel's fraction. */
const EXACT = 0.01

/** Long enough, in the page's own time, for what a change sets off to have run: a frame, a check as a field is left. */
const RUN_ON = 1000

const rectsOf = (elements: Locator) =>
  elements.evaluateAll((all) =>
    all.map((element) => {
      const demo = element.closest('section:has(> h2)')?.getBoundingClientRect() ?? new DOMRect()
      const { x, y, width, height } = element.getBoundingClientRect()
      return { x: x - demo.x, y: y - demo.y, width, height }
    }),
  )

const namesOf = (elements: Locator) =>
  elements.evaluateAll((all) =>
    all.map((element) => (element.getAttribute('aria-label') ?? element.textContent ?? '').replace(/\s+/g, ' ').trim()),
  )

/** Lets what a change set off run, and ends what it set moving, as reduced motion would within a frame. */
async function settle(page: Page) {
  await page.clock.runFor(RUN_ON)
  await page.evaluate(() => window.geometry.settle())
}

/** Ticks or unticks a demo's box named `name`, from the keyboard. */
async function tick(demo: Locator, name: string) {
  await demo.getByRole('checkbox', { name, exact: true }).press('Space')
  await settle(demo.page())
}

const px = (value: number) => `${Math.round(value * 100) / 100}px`

/** Each of `keys` of `then` not as it was in `before`, as a line of the report. */
function moves(what: string, before: Rect, then: Rect, when: string, keys: readonly (keyof Rect)[]) {
  return keys
    .filter((key) => Math.abs(then[key] - before[key]) > EXACT)
    .map((key) => {
      const by = then[key] - before[key]
      return `${what}: its ${key} ${px(before[key])} → ${px(then[key])} (${by > 0 ? '+' : ''}${px(by)}) ${when}`
    })
}

export const INVARIANTS: readonly Invariant[] = [
  {
    name: "A full page column moves as one while its form's footer still spans the panel",
    demos: [{ page: 'form', title: 'Nothing changed', styles: ['laper'] }],
    async check(demo) {
      // Give the panel the room a desktop sidebar leaves it, even in the phone workbench.
      const samples = await demo.locator('form').evaluate((form) => {
        const panel = form.closest('main')!
        const header = panel.querySelector('header')!
        const column = form.parentElement!
        const footer = form.lastElementChild!
        return [1200, 1368, 640].map((width) => {
          panel.style.width = `${width}px`
          const head = header.getBoundingClientRect()
          const body = column.getBoundingClientRect()
          const fields = form.getBoundingClientRect()
          const foot = footer.getBoundingClientRect()
          return {
            width,
            column: body.width,
            inset: fields.left - head.left - Number.parseFloat(getComputedStyle(header).paddingLeft),
            centre: (fields.left + fields.right - head.left - head.right) / 2,
            start: foot.left - head.left,
            end: head.right - foot.right,
          }
        })
      })
      const problems = samples.flatMap(({ width, column, ...gaps }) =>
        Object.entries(gaps)
          .filter(([, gap]) => Math.abs(gap) > 0.1)
          .map(([edge, gap]) => `at ${width}px, ${edge} out by ${px(gap)}`),
      )
      const [open, folded, narrow] = samples
      if (open!.column !== folded!.column) problems.push('the full column changes width with the panel')
      if (narrow!.column >= open!.column) problems.push('the column does not narrow with the panel')
      return problems
    },
  },
  {
    name: 'A Segmented as wide as its block, narrowed past its labels, scrolls with each option as wide as its row shows',
    demos: [{ page: 'segmented', title: 'Long labels in a narrow space' }],
    async check(demo, page) {
      const row = demo.getByRole('radiogroup')
      // Narrower than either label, so the options can share it no longer: the row scrolls, and
      // each takes its whole words, as far as the row's own box.
      await row.evaluate((element) => {
        element.style.maxWidth = '110px'
      })
      await page.evaluate(() => window.geometry.quiet())
      const { scrolls, shows, options } = await row.evaluate((element) => {
        const { paddingLeft, paddingRight } = getComputedStyle(element)
        return {
          scrolls: element.hasAttribute('data-overflows'),
          shows: element.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight),
          options: [...element.querySelectorAll('[role="radio"]')].map((option) => ({
            name: option.textContent ?? '',
            width: option.getBoundingClientRect().width,
          })),
        }
      })
      if (!scrolls) return ['narrowed past its labels, the row does not scroll']
      return options
        .filter(({ width }) => width < shows - EXACT)
        .map(({ name, width }) => `"${name}": ${px(width)} wide, short of the ${px(shows)} its row shows`)
    },
  },
  {
    name: 'A Button and an IconButton keep their box as they start and stop work',
    demos: [
      // laper's button shows its spinner before its words, as Laper's does (docs/laper.md).
      {
        page: 'button',
        title: 'Loading in each look and size, with an icon and without',
        styles: ['cromma', 'laper2', 'wren'],
      },
      { page: 'icon-button', title: 'Loading' },
      { page: 'button-looks', title: 'Dashed, and the icon after the words', styles: ['laper2', 'wren'] },
      { page: 'button-looks', title: 'In each size', styles: ['cromma'] },
    ],
    async check(demo) {
      const buttons = demo.getByRole('button')
      const busy = demo.locator('[aria-busy="true"]')
      const names = await namesOf(buttons)
      const before = await rectsOf(buttons)
      await tick(demo, 'Loading')
      if ((await busy.count()) === 0) return ['ticking Loading put no button to work']
      const working = await rectsOf(buttons)
      await tick(demo, 'Loading')
      if ((await busy.count()) > 0) return ['unticking Loading left a button at work']
      const after = await rectsOf(buttons)
      const box = ['x', 'y', 'width', 'height'] as const
      return before.flatMap((rect, index) => {
        const what = `button ${index + 1} of ${before.length}, "${names[index]}"`
        return [
          ...moves(what, rect, working[index] ?? rect, 'as it starts work', box),
          ...moves(what, rect, after[index] ?? rect, 'once it stops', box),
        ]
      })
    },
  },
  {
    name: "Pagination's controls keep their place from page to page",
    demos: [{ page: 'pagination', title: 'Many pages, at the first, the middle and the last' }],
    async check(demo) {
      const shown = demo.locator('xpath=./div[last()]/*')
      const controls = (at: number) => shown.nth(at).locator('button, input, a[href]')
      const names = await namesOf(controls(0))
      const first = await rectsOf(controls(0))
      const ends = (rects: Rect[]) => rects.map((rect) => ({ ...rect, x: rect.x + rect.width }))
      const firstEnds = ends(first)
      const problems: string[] = []
      const pages = await shown.count()
      for (let at = 1; at < pages; at++) {
        const then = await rectsOf(controls(at))
        const when = `on ${at === pages - 1 ? 'the last page' : 'a middle page'}, from the first`
        if (then.length !== first.length) {
          problems.push(`${first.length} controls on the first page, ${then.length} ${when}`)
          continue
        }
        const thenEnds = ends(then)
        for (const [index, rect] of first.entries()) {
          const what = `control ${index + 1}, "${names[index]}"`
          problems.push(...moves(what, rect, then[index]!, when, ['x']))
          problems.push(...moves(`${what}, at its end,`, firstEnds[index]!, thenEnds[index]!, when, ['x']))
        }
      }
      return problems
    },
  },
  {
    name: 'A SearchInput and an Autocomplete keep their width empty, focused, typed and searching',
    demos: [
      { page: 'search', title: 'Given no width' },
      // wren's keys, shown at the field's end while it is empty and the focus is elsewhere.
      { page: 'search-keys', title: 'Given no width, with keys' },
      { page: 'autocomplete', title: 'Given no width' },
    ],
    async check(demo, page) {
      const field = demo.locator('xpath=./div[last()]/*[1]')
      const width = async () => (await rectsOf(field))[0]!
      const empty = await width()
      await field.locator('input').focus()
      await settle(page)
      const focused = await width()
      await page.keyboard.type('weekly')
      await settle(page)
      const typed = await width()
      // Tab leaves the field for the box after it, closing a list it opened.
      await page.keyboard.press('Tab')
      await tick(demo, 'Searching')
      const searching = await width()
      return [
        ...moves('the field', empty, focused, 'as the focus comes into it', ['width']),
        ...moves('the field', empty, typed, 'once "weekly" is typed', ['width']),
        ...moves('the field', empty, searching, 'while it searches', ['width']),
      ]
    },
  },
  {
    name: "A table's rows are one height, whether they hold words, small controls or fields being edited",
    demos: [{ page: 'table', title: 'Words, small controls, and a row being edited' }],
    async check(demo) {
      const rows = demo.locator('tbody > tr')
      const names = await rows.evaluateAll((all) =>
        all.map((row) => {
          const cell = row.querySelector('td')
          return (cell?.querySelector('input')?.value ?? cell?.textContent ?? '').trim()
        }),
      )
      const [first, ...rest] = await rectsOf(rows)
      if (!first) return ['the table has no rows']
      return rest.flatMap((rect, index) =>
        moves(`row ${index + 2}, "${names[index + 1]}"`, first, rect, `beside row 1, "${names[0]}"`, ['height']),
      )
    },
  },
  {
    name: 'A table leaves its secondary columns out only where it has no room for them all, and the last column it shows, and its foot, end as far in from its card as its first column starts',
    demos: [{ page: 'table', title: 'Secondary columns' }],
    async check(demo) {
      const tables = await demo.locator('table').evaluateAll((all) =>
        all.map((table) => {
          const card = table.parentElement!.closest('[data-frame]')!.getBoundingClientRect()
          const rows = [...table.querySelectorAll('tr')].map((row) =>
            [...row.children].filter((cell) => cell.getClientRects().length > 0),
          )
          const steps = table.closest('section')!.querySelector('nav')!.getBoundingClientRect()
          // How far the table runs past what scrolls it with every column, the mark it carries taken off for the asking.
          let scroller = table.parentElement!
          while (!['auto', 'scroll'].includes(getComputedStyle(scroller).overflowX)) scroller = scroller.parentElement!
          const marked = table.hasAttribute('data-narrow')
          table.removeAttribute('data-narrow')
          const past = scroller.scrollWidth - scroller.clientWidth
          table.toggleAttribute('data-narrow', marked)
          return {
            past,
            foot: card.right - steps.right,
            leftOut: table.querySelectorAll('thead th').length - rows[0]!.length,
            ends: rows.map((cells) => {
              const [first, last] = [cells[0]!, cells.at(-1)!]
              const start = Number.parseFloat(getComputedStyle(first).paddingLeft)
              const end = Number.parseFloat(getComputedStyle(last).paddingRight)
              return {
                start: first.getBoundingClientRect().left + start - card.left,
                end: card.right - last.getBoundingClientRect().right + end,
              }
            }),
          }
        }),
      )
      return tables.flatMap(({ past, foot, leftOut, ends }, index) => {
        const short = past > 1
        const what = `table ${index + 1} of ${tables.length}, ${short ? `${px(past)} short of room for every column` : 'with room for every column'},`
        if (short !== leftOut > 0) return [`${what} leaves out ${leftOut} columns`]
        const uneven = ends.find(({ start, end }) => Math.abs(start - end) > EXACT)
        if (uneven) return [`${what} starts ${px(uneven.start)} in and ends ${px(uneven.end)} in`]
        const { start } = ends[0]!
        return Math.abs(foot - start) > EXACT ? [`${what} starts ${px(start)} in and its foot ends ${px(foot)} in`] : []
      })
    },
  },
  {
    name: 'A column that says its least keeps that much for what its cells hold, whatever its table has room for',
    demos: [{ page: 'table', title: 'A column that says its least' }],
    async check(demo) {
      const tables = await demo.locator('table').evaluateAll((all) =>
        all.map((table) => {
          const head = table.querySelector<HTMLElement>('th[data-least]')!
          // The length it asks, as the browser reads it where it is asked.
          const asked = document.createElement('div')
          asked.style.width = head.style.getPropertyValue([...head.style].find((name) => name.startsWith('--'))!)
          head.append(asked)
          const least = asked.getBoundingClientRect().width
          asked.remove()
          const cell = table.querySelector('tbody td')!
          const { paddingLeft, paddingRight } = getComputedStyle(cell)
          return {
            least,
            held: cell.getBoundingClientRect().width - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight),
          }
        }),
      )
      return tables.flatMap(({ least, held }, index) =>
        held < least - EXACT
          ? [
              `table ${index + 1} of ${tables.length} keeps ${px(held)} for what its cells hold, of the ${px(least)} asked`,
            ]
          : [],
      )
    },
  },
  {
    name: 'The rows of a table stay in sight as they are put in another order',
    demos: [{ page: 'table', title: 'Sorted by a column' }],
    async check(demo, page) {
      await settle(page)
      const rows = demo.locator('tbody > tr')
      const before = await namesOf(rows)
      await demo.getByRole('button', { name: 'Report' }).press('Enter')
      const arriving = await rows.evaluateAll((all) => all.filter((row) => row.getAnimations().length > 0).length)
      if ((await namesOf(rows)).join() === before.join()) return ['pressing a column name sorted nothing']
      return arriving > 0 ? [`${arriving} of ${before.length} rows arrive again`] : []
    },
  },
  {
    name: 'A field in a row keeps its name where it stands as an error comes',
    demos: [
      { page: 'field-in-a-row', title: 'Required and left empty' },
      { page: 'setting-row', title: 'Required and left empty' },
    ],
    async check(demo, page) {
      const input = demo.getByRole('textbox')
      const where = () =>
        input.evaluate((control: HTMLInputElement) => {
          const demo = control.closest('section:has(> h2)')?.getBoundingClientRect() ?? new DOMRect()
          const named = control.labels?.[0] ?? document.getElementById(control.getAttribute('aria-labelledby') ?? '')
          const at = (element: Element) => {
            const { x, y, width, height } = element.getBoundingClientRect()
            return { x: x - demo.x, y: y - demo.y, width, height }
          }
          return { control: at(control), name: named ? at(named) : null }
        })
      const before = await where()
      if (!before.name) return ['its control has no name drawn beside it']
      await input.fill('')
      await input.press('Tab')
      await settle(page)
      if ((await demo.locator('[aria-invalid="true"]').count()) === 0) return ['emptied and left, it shows no error']
      const after = await where()
      return [
        ...moves('its name', before.name, after.name ?? before.name, 'once the error shows', ['y']),
        ...moves('its control', before.control, after.control, 'once the error shows', ['y']),
      ]
    },
  },
]
