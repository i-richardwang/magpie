// Who draws each element of a style that draws its components from sheets (wren, laper2, cromma),
// its classes named for it (`wren-tabs-tab`). A component's module and its sheet share a name
// (`ui/wren/tabs.tsx`, `styles/wren/components/tabs.css`); a drawing more than one component
// wears is a part (`styles/wren/parts/track.css`), which its wearers extend and which a module
// of the same name may hand them (`ui/wren/track.tsx`). The entry imports the parts into a
// layer under the components', so a component's sheet outranks every part it extends by the
// cascade alone. Five rules hold the drawing together, so that a change to one component
// reaches another only through what that one offers, and nothing rests on which sheet comes
// first:
//
// 1. A class is drawn by one sheet: it is the subject of that sheet's selectors alone.
// 2. A module names its own sheet's classes and the parts', no other component's.
// 3. A class a module puts on another component places it, as an app's class does: where it
//    stands and how big, the custom properties that component reads, and the style's `reveal`
//    where it has one (`wren-reveal`). What is inside that component is drawn by that
//    component. A part, under every component, could not place one, so a part's module may
//    render a component but puts no class on it.
// 4. Two parts' classes on one element set nothing in common, since between two parts only
//    their order would decide.
// 5. The entry imports every part into the parts layer, then every component into the
//    components layer, each after the sheets of what its module renders (through any module
//    with no sheet of its own) and otherwise by name, so that order is read from the code and
//    never chosen.

import { parse } from '@babel/parser'
import type { AtRule, Node, Root, Rule } from 'postcss'
import selectorParser from 'postcss-selector-parser'

export interface Sheet {
  /** The sheet's file name without `.css`: a component's (`tabs`) or a part's (`track`). */
  name: string
  /** It is a part's, in `parts/`, and not a component's, in `components/`. */
  part: boolean
  css: Root
}

export interface Module {
  /** The module's file name without its extension. */
  name: string
  code: string
}

/** The layers the entry imports parts and components into. */
const PARTS_LAYER = 'components.parts'
const COMPONENTS_LAYER = 'components'

/** What a class put on another component may set: where it stands and how big. */
const PLACEMENT = new Set([
  ...['position', 'z-index', 'order', 'vertical-align'],
  ...['inset', 'inset-block', 'inset-block-start', 'inset-block-end'],
  ...['inset-inline', 'inset-inline-start', 'inset-inline-end', 'top', 'right', 'bottom', 'left'],
  ...['margin', 'margin-block', 'margin-block-start', 'margin-block-end'],
  ...['margin-inline', 'margin-inline-start', 'margin-inline-end'],
  ...['margin-top', 'margin-right', 'margin-bottom', 'margin-left'],
  ...['align-self', 'justify-self', 'place-self', 'grid-area'],
  ...['grid-column', 'grid-column-start', 'grid-column-end', 'grid-row', 'grid-row-start', 'grid-row-end'],
  ...['flex', 'flex-grow', 'flex-shrink', 'flex-basis'],
  ...['width', 'min-width', 'max-width', 'inline-size', 'min-inline-size', 'max-inline-size'],
  ...['height', 'min-height', 'max-height', 'block-size', 'min-block-size', 'max-block-size'],
])

/** A style's class a module names; one ending in `-` is the start of names the module completes. Not a custom property's name. */
const classNames = (style: string) => new RegExp(`(?<![\\w-])${style}-[a-z0-9]+(?:-[a-z0-9]+)*-?`, 'g')

function enclosingRule(node: Node): Rule | undefined {
  for (let parent = node.parent; parent; parent = parent.parent) if (parent.type === 'rule') return parent as Rule
  return undefined
}

function inKeyframes(node: Node) {
  for (let parent = node.parent; parent; parent = parent.parent)
    if (parent.type === 'atrule' && /keyframes$/i.test((parent as AtRule).name)) return true
  return false
}

/** A rule's selectors with every `&` resolved against the rules it is nested in, one branch each. */
function resolved(rule: Rule, memo: Map<Rule, string[]>): string[] {
  const known = memo.get(rule)
  if (known) return known
  const outer = enclosingRule(rule)
  const branches = selectorParser().astSync(rule.selector).nodes
  const selectors = outer
    ? resolved(outer, memo).flatMap((parent) =>
        branches.map((branch) => {
          const copy = branch.clone()
          let nested = false
          copy.walkNesting((nesting) => {
            nested = true
            nesting.replaceWith(
              ...selectorParser()
                .astSync(parent)
                .first.nodes.map((node) => node.clone()),
            )
          })
          return nested ? copy.toString().trim() : `${parent} ${copy.toString().trim()}`
        }),
      )
    : branches.map((branch) => branch.toString().trim())
  memo.set(rule, selectors)
  return selectors
}

const MATCHES_ANY = new Set([':is', ':where', ':matches'])

/**
 * The style's classes of the element a selector styles (its last compound's, through `:is()`
 * and `:where()`, not what it negates or holds), and those of what it stands in.
 */
function classesOf(selector: string, style: string) {
  const subject = new Set<string>()
  const context = new Set<string>()
  const visit = (branch: selectorParser.Selector, inSubject: boolean) => {
    const nodes = branch.nodes
    let last = nodes.length
    while (last > 0 && nodes[last - 1]?.type !== 'combinator') last -= 1
    nodes.forEach((node, index) => {
      const here = inSubject && index >= last
      if (node.type === 'class' && node.value.startsWith(`${style}-`)) (here ? subject : context).add(node.value)
      else if (node.type === 'pseudo' && MATCHES_ANY.has(node.value.toLowerCase()))
        for (const inner of node.nodes) visit(inner, here)
    })
  }
  for (const branch of selectorParser().astSync(selector).nodes) visit(branch, true)
  return { subject, context }
}

interface Drawn {
  rule: Rule
  selector: string
  subject: Set<string>
  context: Set<string>
}

function drawingsOf(sheet: Sheet, style: string) {
  const memo = new Map<Rule, string[]>()
  const drawings: Drawn[] = []
  sheet.css.walkRules((rule) => {
    if (inKeyframes(rule)) return
    for (const selector of resolved(rule, memo)) drawings.push({ rule, selector, ...classesOf(selector, style) })
  })
  return drawings
}

/** The custom properties a sheet reads. */
function knobsOf(css: Root) {
  const read = new Set<string>()
  css.walkDecls((decl) => {
    for (const [, name] of decl.value.matchAll(/var\(\s*(--[\w-]+)/g)) read.add(name!)
  })
  return read
}

type Constants = Map<string, Set<string>>

const NOT_CODE = new Set(['loc', 'start', 'end', 'extra', 'leadingComments', 'trailingComments', 'innerComments'])

/** Every class named under a node of a module's tree, and through the constants it names. */
function namedIn(node: unknown, names: RegExp, constants: Constants, found = new Set<string>()) {
  if (!node || typeof node !== 'object') return found
  if (Array.isArray(node)) {
    for (const each of node) namedIn(each, names, constants, found)
    return found
  }
  const { type } = node as { type?: string }
  if (type === 'StringLiteral' || type === 'JSXText')
    for (const [name] of (node as { value: string }).value.matchAll(names)) found.add(name)
  else if (type === 'TemplateElement')
    for (const [name] of (node as { value: { raw: string } }).value.raw.matchAll(names)) found.add(name)
  else if (type === 'Identifier')
    for (const name of constants.get((node as { name: string }).name) ?? []) found.add(name)
  for (const [key, value] of Object.entries(node)) if (!NOT_CODE.has(key)) namedIn(value, names, constants, found)
  return found
}

/** A value that renders or computes, not a list of names: a component, a hook, a helper. */
function draws(node: unknown): boolean {
  if (!node || typeof node !== 'object') return false
  if (Array.isArray(node)) return node.some(draws)
  const { type } = node as { type?: string }
  if (type && /Function|^JSX(Element|Fragment)$/.test(type)) return true
  return Object.entries(node).some(([key, value]) => !NOT_CODE.has(key) && draws(value))
}

interface Read {
  /** Every class the module names. */
  named: Set<string>
  /** The classes each of its top-level constants names. */
  constants: Constants
  /** The sibling modules it imports from. */
  imports: Set<string>
  /** Classes it puts on another module's component, through `className` or a prop named for one. */
  placed: { on: string; component: string; classes: Set<string> }[]
  /** The classes it puts on each element, by the line that puts them. */
  worn: { line: number; classes: Set<string> }[]
}

type Program = ReturnType<typeof parse>['program']

/** A module as the rules read it, given what its siblings' constants name. */
function read(
  program: Program,
  names: RegExp,
  exported: (from: string, name: string) => Set<string> | undefined,
): Read {
  const sources = new Map<string, string>()
  const constants: Constants = new Map()
  for (const statement of program.body)
    if (statement.type === 'ImportDeclaration' && statement.source.value.startsWith('./'))
      for (const specifier of statement.specifiers)
        if (specifier.type === 'ImportSpecifier') {
          const from = statement.source.value.slice(2)
          const name = specifier.imported.type === 'Identifier' ? specifier.imported.name : specifier.imported.value
          sources.set(specifier.local.name, from)
          const classes = exported(from, name)
          if (classes) constants.set(specifier.local.name, classes)
        }
  for (const statement of program.body) {
    const declaration = statement.type === 'ExportNamedDeclaration' ? statement.declaration : statement
    if (declaration?.type === 'VariableDeclaration')
      for (const each of declaration.declarations)
        if (each.id.type === 'Identifier' && !draws(each.init)) {
          const classes = namedIn(each.init, names, constants)
          if (classes.size > 0) constants.set(each.id.name, classes)
        }
  }
  const placed: Read['placed'] = []
  const worn: Read['worn'] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const each of node) visit(each)
      return
    }
    const element = node as {
      type?: string
      name?: { type: string; name?: unknown }
      attributes?: unknown[]
      loc?: { start: { line: number } }
    }
    if (element.type === 'JSXOpeningElement') {
      const component = element.name?.type === 'JSXIdentifier' ? String(element.name.name) : ''
      const on = sources.get(component)
      for (const attribute of element.attributes ?? []) {
        const { type, name, value } = attribute as { type: string; name?: { name?: unknown }; value?: unknown }
        if (type !== 'JSXAttribute' || typeof name?.name !== 'string') continue
        const classes = /^className$|ClassName$/.test(name.name) ? namedIn(value, names, constants) : new Set<string>()
        if (classes.size === 0) continue
        if (on) placed.push({ on, component, classes })
        if (name.name === 'className') worn.push({ line: element.loc?.start.line ?? 0, classes })
      }
    }
    for (const [key, value] of Object.entries(node)) if (!NOT_CODE.has(key)) visit(value)
  }
  visit(program)
  return { named: namedIn(program, names, constants), constants, imports: new Set(sources.values()), placed, worn }
}

/** Names in an order where each comes after those it depends on, and otherwise alphabetically. */
function ordered(names: string[], dependsOn: (name: string) => string[]) {
  const left = new Set(names)
  const order: string[] = []
  while (left.size > 0) {
    const next = [...left].sort().find((name) => dependsOn(name).every((other) => !left.has(other)))
    if (next === undefined) throw new Error(`${[...left].join(', ')} depend on each other`)
    order.push(next)
    left.delete(next)
  }
  return order
}

/** The longhands a shorthand sets, beyond those named by its own name and a `-` (`padding-block`). */
const LONGHANDS: Record<string, RegExp> = {
  inset: /^(top|right|bottom|left)$/,
  border: /^border-(width|style|color|top|right|bottom|left|block|inline)/,
  'border-radius': /^border-.+-radius$/,
  gap: /^(row|column)-gap$/,
  'place-items': /^(align|justify)-items$/,
  'place-content': /^(align|justify)-content$/,
  'place-self': /^(align|justify)-self$/,
  flex: /^flex-(grow|shrink|basis)$/,
  'flex-flow': /^flex-(direction|wrap)$/,
  font: /^font-|^line-height$/,
  transition: /^transition-/,
}

/** Whether setting one property sets some of what another sets. */
function meets(one: string, other: string): boolean {
  const named = (shorthand: string, longhand: string) =>
    longhand.startsWith(`${shorthand}-`) &&
    /^(padding|margin|inset|scroll-padding|scroll-margin|overflow|background|outline|grid-template|grid-area|text-decoration|border-(block|inline|top|right|bottom|left))/.test(
      shorthand,
    )
  return (
    one === other ||
    named(one, other) ||
    named(other, one) ||
    LONGHANDS[one]?.test(other) === true ||
    LONGHANDS[other]?.test(one) === true
  )
}

const listed = (classes: Iterable<string>) => [...classes].map((name) => `.${name}`).join(', ')

/** Every way a style's sheets, its modules and its entry (`index.css` as read) break the rules above, each said in a line. */
export function ownershipBreaks({
  style,
  sheets,
  modules,
  base,
  entry,
}: {
  /** The style, whose classes start with its name (`wren-`). */
  style: string
  sheets: readonly Sheet[]
  modules: readonly Module[]
  /** The rules every component is drawn against, whose utilities' custom properties any class may set. */
  base: Root
  entry: Root
}) {
  const breaks: string[] = []
  const sheetNamed = new Map(sheets.map((sheet) => [sheet.name, sheet]))
  const isPart = (name: string) => sheetNamed.get(name)?.part === true

  // 1. A class is drawn by one sheet; where more draw it, it is the one named for it.
  const drawings = new Map(sheets.map((sheet) => [sheet, drawingsOf(sheet, style)]))
  const drawers = new Map<string, Set<string>>()
  for (const [sheet, drawn] of drawings)
    for (const { subject } of drawn)
      for (const name of subject) drawers.set(name, (drawers.get(name) ?? new Set()).add(sheet.name))
  const owners = new Map<string, string>()
  for (const [name, by] of [...drawers].sort(([a], [b]) => a.localeCompare(b))) {
    const own = [...by]
      .filter((sheet) => name === `${style}-${sheet}` || name.startsWith(`${style}-${sheet}-`))
      .sort((a, b) => b.length - a.length)[0]
    const owner = own ?? [...by].sort()[0]!
    owners.set(name, owner)
    const others = [...by].filter((sheet) => sheet !== owner).sort()
    if (others.length > 0)
      breaks.push(
        `.${name} is ${owner}.css's, and ${others.map((sheet) => `${sheet}.css`).join(' and ')} draw${others.length > 1 ? '' : 's'} it too`,
      )
  }
  const ownersOf = (name: string) =>
    name.endsWith('-')
      ? [...owners].filter(([drawn]) => drawn.startsWith(name)).map(([, owner]) => owner)
      : owners.has(name)
        ? [owners.get(name)!]
        : []

  // 2. A module names its own sheet's classes and the parts'. A module is read after those it
  //    imports, so the classes their constants name are known.
  const reads = new Map<string, Read>()
  const names = classNames(style)
  const programs = new Map(
    modules.map(
      ({ name, code }) =>
        [name, parse(code, { sourceType: 'module', plugins: ['typescript', 'jsx'] }).program] as const,
    ),
  )
  const dependencies = new Map(
    [...programs].map(
      ([name, program]) =>
        [
          name,
          program.body.flatMap((node) =>
            node.type === 'ImportDeclaration' && node.source.value.startsWith('./') ? [node.source.value.slice(2)] : [],
          ),
        ] as const,
    ),
  )
  for (const name of ordered([...programs.keys()], (name) => dependencies.get(name)!))
    reads.set(
      name,
      read(programs.get(name)!, names, (from, constant) => reads.get(from)?.constants.get(constant)),
    )
  for (const [name, { named }] of reads) {
    const foreign = new Map<string, Set<string>>()
    for (const each of named)
      for (const owner of ownersOf(each))
        if (owner !== name && !isPart(owner)) foreign.set(owner, (foreign.get(owner) ?? new Set()).add(each))
    for (const [owner, classes] of [...foreign].sort(([a], [b]) => a.localeCompare(b)))
      breaks.push(`${name}.tsx names ${owner}.css's ${listed(classes)}`)
  }

  // 3. A class put on another component places it, and may show only while what holds it is
  //    hovered or focused.
  const reveal = `${style}-reveal`
  const placing = new Map<string, { by: string; on: string; component: string }>()
  for (const [name, { placed }] of reads)
    for (const { on, component, classes } of placed)
      if (!isPart(on))
        for (const each of classes) if (owners.get(each) === name) placing.set(each, { by: name, on, component })
  const knobs = new Map(sheets.map((sheet) => [sheet.name, knobsOf(sheet.css)]))
  const everywhere = knobsOf(base)
  const offers = (on: string, knob: string) =>
    everywhere.has(knob) ||
    knobs.get(on)?.has(knob) ||
    sheets.some((sheet) => sheet.part && knobs.get(sheet.name)?.has(knob))
  for (const [sheet, drawn] of drawings)
    for (const { rule, selector, subject, context } of drawn) {
      const inside = [...context].find((name) => placing.has(name))
      if (inside && ![...subject].some((name) => owners.get(name) === sheet.name)) {
        const { by, component } = placing.get(inside)!
        breaks.push(`${sheet.name}.css draws inside ${component}, which ${by}.tsx puts .${inside} on: ${selector}`)
      }
      const placed = [...subject].find((name) => placing.has(name))
      if (!placed) continue
      const { by, on, component } = placing.get(placed)!
      const where = `.${placed}, which ${by}.tsx puts on ${component},`
      for (const node of rule.nodes ?? [])
        if (node.type === 'decl') {
          if (node.prop.startsWith('--')) {
            if (!offers(on, node.prop)) breaks.push(`${where} sets ${node.prop}, which ${on}.css does not read`)
          } else if (!PLACEMENT.has(node.prop.toLowerCase())) breaks.push(`${where} sets ${node.prop}`)
        } else if (node.type === 'atrule' && node.name === 'apply')
          for (const utility of node.params.split(/\s+/).filter(Boolean))
            if (utility !== reveal) breaks.push(`${where} applies ${utility}`)
    }

  //    A part, under every component, would place a component's root in vain.
  for (const [name, { placed }] of reads)
    if (isPart(name))
      for (const { on, component, classes } of placed)
        if (sheetNamed.has(on) && !isPart(on))
          breaks.push(`${name}.tsx, a part's, puts ${listed(classes)} on ${component}, a component, which outranks it`)

  // 4. Two parts' classes on one element set nothing in common.
  const setBy = new Map<string, Set<string>>()
  for (const drawn of drawings.values())
    for (const { rule, subject } of drawn)
      for (const name of subject)
        for (const node of rule.nodes ?? [])
          if (node.type === 'decl' && !node.prop.startsWith('--'))
            setBy.set(name, (setBy.get(name) ?? new Set()).add(node.prop.toLowerCase()))
  for (const [name, { worn }] of reads)
    for (const { line, classes } of worn) {
      const byPart = new Map<string, string[]>()
      for (const each of classes) {
        const owner = owners.get(each)
        if (owner && isPart(owner)) byPart.set(owner, [...(byPart.get(owner) ?? []), each])
      }
      const parts = [...byPart].sort(([a], [b]) => a.localeCompare(b))
      for (const [index, [one, ones]] of parts.entries())
        for (const [other, others] of parts.slice(index + 1)) {
          const set = (names: string[]) => names.flatMap((each) => [...(setBy.get(each) ?? [])])
          const shared = [...new Set(set(ones).filter((prop) => set(others).some((each) => meets(prop, each))))]
          if (shared.length > 0)
            breaks.push(
              `${name}.tsx:${line} puts ${one}.css's ${listed(ones)} and ${other}.css's ${listed(others)} on one element, and both set ${shared.sort().join(', ')}`,
            )
        }
    }

  // 5. The entry imports the parts, then the components, each after what its module renders.
  const imports = entry.nodes.flatMap((node) => {
    if (node.type !== 'atrule' || node.name !== 'import') return []
    const [, , name, layer] =
      /^(['"])\.\/(?:parts|components)\/([\w-]+)\.css\1(?:\s+layer\(([\w.]+)\))?$/.exec(node.params) ?? []
    return name ? [{ name, layer }] : []
  })
  /** The sheets drawing what a module renders: its imports', and through a module with no sheet, what that one renders. */
  const rendersSheets = (name: string, seen = new Set<string>()): string[] =>
    [...(reads.get(name)?.imports ?? [])].flatMap((from) => {
      if (seen.has(from)) return []
      seen.add(from)
      return sheetNamed.has(from) ? [from] : rendersSheets(from, seen)
    })
  for (const part of [true, false]) {
    const layer = part ? PARTS_LAYER : COMPONENTS_LAYER
    const names = sheets.filter((sheet) => sheet.part === part).map((sheet) => sheet.name)
    const order = ordered(names, (name) => rendersSheets(name).filter((from) => from !== name && names.includes(from)))
    const imported = imports.filter((each) => isPart(each.name) === part)
    const outside = imported.filter((each) => each.layer !== layer).map((each) => each.name)
    if (outside.length > 0) breaks.push(`index.css imports ${outside.join(', ')} outside layer(${layer})`)
    if (imported.map((each) => each.name).join() !== order.join())
      breaks.push(`index.css imports the ${part ? 'parts' : 'components'} in this order: ${order.join(', ')}`)
  }
  const firstComponent = imports.findIndex((each) => !isPart(each.name))
  if (firstComponent >= 0 && imports.slice(firstComponent).some((each) => isPart(each.name)))
    breaks.push('index.css imports every part before the components')
  return [...new Set(breaks)]
}
