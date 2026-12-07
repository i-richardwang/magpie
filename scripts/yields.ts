// Whether a component's own size gives way to the class its caller places it by, read off a
// page of the workbench as React and the browser hold it. Wherever a component is given a
// `className`, the element that class lands on is found, and every other class there is the
// component's own; any of those that sets a width or a height (or their least or most) in a
// rule a caller's utility could not beat, Tailwind's utilities layer itself or no layer at all,
// is named. A component draws such a size in a layer beneath the utilities instead (laper's
// `own:` variant, wren's component sheets), so the caller's wins whatever order the stylesheet
// writes the two in. Every component is held to it, the workbench's own helpers among them.
// Only what a page shows is read: a component no demo gives a class to is not checked.
//
// `bun scripts/yields.ts --at http://localhost:5391` reads every page of every style from a
// server already running; pages named after the options are the only ones read.

import { parseArgs } from 'node:util'
import type { Page } from 'playwright'
import { chromium } from 'playwright'

import { STYLES } from '../styles'
import { openPage, pagesOf, show } from './workbench'

/** A class of a component's own, set where its caller's class goes, that sets a size the caller's could not beat. */
interface Unyielding {
  /** The component given the class, by its name. */
  component: string
  /** The element the class lands on. */
  element: string
  /** Each class of the component's own there that sets a size, and the properties it sets. */
  classes: { name: string; sets: string[] }[]
}

/** Read in the page: every component given a class, where that class lands, and the sizes of its own there. */
function unyieldingIn(): Unyielding[] {
  const SIZES = [
    'width',
    'height',
    'min-width',
    'min-height',
    'max-width',
    'max-height',
    'inline-size',
    'block-size',
    'min-inline-size',
    'min-block-size',
    'max-inline-size',
    'max-block-size',
  ]
  /** The sizes each class sets, as the subject of a rule in the utilities layer itself or in none. */
  const unbeaten = new Map<string, Set<string>>()
  const record = (selectors: string, style: CSSStyleDeclaration, layer: string) => {
    if (layer !== 'utilities' && layer !== '') return
    const sets = SIZES.filter((property) => style.getPropertyValue(property) !== '')
    if (sets.length === 0) return
    for (const selector of selectors.split(',')) {
      const subject = selector.trim().match(/^\.((?:\\.|[\w-])+)/)
      // What sizes a part the element draws (its ::before, its placeholder) is not the size it is placed by.
      if (!subject || selector.includes('::')) continue
      const name = subject[1]!.replace(/\\(.)/g, '$1')
      const known = unbeaten.get(name) ?? new Set<string>()
      for (const property of sets) known.add(property)
      unbeaten.set(name, known)
    }
  }
  const visit = (rules: CSSRuleList, layer: string, parent: string | null) => {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) visit(rule.cssRules, layer ? `${layer}.${rule.name}` : rule.name, parent)
      else if (rule instanceof CSSStyleRule) {
        const selector = parent ? rule.selectorText.replaceAll('&', parent) : rule.selectorText
        record(selector, rule.style, layer)
        visit(rule.cssRules, layer, selector)
      } else if (rule instanceof CSSNestedDeclarations) {
        if (parent) record(parent, rule.style, layer)
      } else if ('cssRules' in rule) visit((rule as CSSGroupingRule).cssRules, layer, parent)
    }
  }
  for (const sheet of document.styleSheets) {
    try {
      visit(sheet.cssRules, '', null)
    } catch {
      // A sheet from elsewhere cannot be read, and the workbench loads none.
    }
  }

  interface Fiber {
    tag: number
    type: unknown
    memoizedProps: { className?: unknown } | null
    stateNode: unknown
    child: Fiber | null
    sibling: Fiber | null
  }
  /** React's host elements: an element, and the ones it hoists or keeps single (`<head>`, `<body>`). */
  const HOST = new Set([5, 26, 27])
  const keyed = (node: object, prefix: string) => {
    const key = Object.keys(node).find((each) => each.startsWith(prefix))
    return key ? ((node as Record<string, unknown>)[key] as Fiber) : null
  }
  const root = [...document.querySelectorAll('body, body *')]
    .map((element) => keyed(element, '__reactContainer$'))
    .find(Boolean)
  if (!root) return []
  const below = function* (fiber: Fiber): Generator<Fiber> {
    const stack = fiber.child ? [fiber.child] : []
    while (stack.length > 0) {
      const each = stack.pop()!
      yield each
      if (each.sibling) stack.push(each.sibling)
      if (each.child) stack.push(each.child)
    }
  }
  const nameOf = (type: unknown): string => {
    if (typeof type === 'function') return (type as { displayName?: string }).displayName || type.name || 'a component'
    if (type && typeof type === 'object') {
      const { render, type: inner } = type as { render?: unknown; type?: unknown }
      return nameOf(render ?? inner)
    }
    return String(type)
  }
  const describe = (element: Element) => {
    const label = element.getAttribute('aria-label') ?? element.textContent?.replace(/\s+/g, ' ').trim().slice(0, 40)
    return `${element.tagName.toLowerCase()}${label ? ` "${label}"` : ''}`
  }

  const found = new Map<string, Unyielding>()
  for (const fiber of below(root)) {
    if (HOST.has(fiber.tag) || typeof fiber.memoizedProps?.className !== 'string') continue
    const given = fiber.memoizedProps.className.split(/\s+/).filter(Boolean)
    if (given.length === 0) continue
    let lands: Element | null = null
    for (const each of below(fiber))
      if (HOST.has(each.tag) && each.stateNode instanceof Element) {
        const element = each.stateNode
        if (given.every((name) => element.classList.contains(name))) {
          lands = element
          break
        }
      }
    if (!lands) continue
    const classes = [...lands.classList]
      .filter((name) => !given.includes(name) && unbeaten.has(name))
      .map((name) => ({ name, sets: [...unbeaten.get(name)!] }))
    if (classes.length === 0) continue
    const component = nameOf(fiber.type)
    const key = `${component} ${classes.map((each) => each.name).join(' ')}`
    if (!found.has(key)) found.set(key, { component, element: describe(lands), classes })
  }
  return [...found.values()]
}

/** What on a page sets a component's own size where its caller's class goes, past that class's reach, as lines of a report. */
export async function unyielding(page: Page) {
  return (await page.evaluate(unyieldingIn)).map(
    ({ component, element, classes }) =>
      `${component} sets ${classes.map(({ name, sets }) => `${name} (${sets.join(', ')})`).join(', ')} on ${element}, where its caller's class goes, past that class's reach`,
  )
}

if (import.meta.main) {
  const options = parseArgs({ options: { at: { type: 'string' } }, allowPositionals: true })
  if (!options.values.at) throw new Error('Give the address of a workbench already running: --at http://localhost:5391')
  const origin = new URL(options.values.at).origin
  const browser = await chromium.launch()
  const problems: string[] = []
  let read = 0
  try {
    for (const style of Object.keys(STYLES)) {
      const page = await openPage(browser, origin, {
        viewport: { width: 1440, height: 900 },
        scheme: 'light',
        time: Date.now(),
      })
      try {
        for (const id of await pagesOf(style)) {
          if (options.positionals.length > 0 && !options.positionals.includes(id)) continue
          await show(page, `${origin}/${style}.html`, id)
          read += 1
          for (const problem of await unyielding(page)) problems.push(`${style} #/${id}: ${problem}`)
        }
      } finally {
        await page.context().close()
      }
    }
  } finally {
    await browser.close()
  }
  console.log(`${read} pages read`)
  if (problems.length > 0) {
    console.error([...new Set(problems)].join('\n'))
    process.exitCode = 1
  }
}
