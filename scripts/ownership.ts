// Who draws each element of a style that draws its components from sheets (wren). A component's
// module and its sheet share a name (`ui/wren/tabs.tsx`, `styles/wren/components/tabs.css`); a
// drawing more than one component wears is a part (`styles/wren/parts/track.css`), which its
// wearers extend and which a module of the same name may hand them (`ui/wren/track.tsx`). The
// entry imports the parts into a layer under the components', so a component's sheet outranks
// every part it extends by the cascade alone. Four rules hold the drawing together, so that a
// change to one component reaches another only through what that one offers:
//
// 1. A class is drawn by one sheet: it is the subject of that sheet's selectors alone.
// 2. A module names its own sheet's classes and the parts', no other component's.
// 3. A class a module puts on another component places it, as an app's class does: where it
//    stands and how big, the custom properties that component reads, and `wren-reveal`. What
//    is inside that component is drawn by that component.
// 4. The entry imports every part into the parts layer, then every component into the
//    components layer, each after the sheets of what its module renders and otherwise by name,
//    so that order is read from the code and never chosen.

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
export const PARTS_LAYER = 'components.parts'
export const COMPONENTS_LAYER = 'components'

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

/** What a class put on another component may apply: showing only while what holds it is hovered or focused. */
const PLACEMENT_UTILITIES = new Set(['wren-reveal'])

/** A class a module names; one ending in `-` is the start of names the module completes. Not a custom property's name. */
const CLASS_NAME = /(?<![\w-])wren-[a-z0-9]+(?:-[a-z0-9]+)*-?/g

const isWren = (name: string) => name.startsWith('wren-')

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
            nesting.replaceWith(...selectorParser().astSync(parent).first.nodes.map((node) => node.clone()))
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
 * The classes of the element a selector styles (its last compound's, through `:is()` and
 * `:where()`, not what it negates or holds), and those of what it stands in.
 */
function classesOf(selector: string) {
  const subject = new Set<string>()
  const context = new Set<string>()
  const visit = (branch: selectorParser.Selector, inSubject: boolean) => {
    const nodes = branch.nodes
    let last = nodes.length
    while (last > 0 && nodes[last - 1]?.type !== 'combinator') last -= 1
    nodes.forEach((node, index) => {
      const here = inSubject && index >= last
      if (node.type === 'class' && isWren(node.value)) (here ? subject : context).add(node.value)
      else if (node.type === 'pseudo' && MATCHES_ANY.has(node.value.toLowerCase()))
        for (const inner of node.nodes) visit(inner, here)
    })
  }
  for (const branch of selectorParser().astSync(selector).nodes) visit(branch, true)
  return { subject, context }
}

interface Drawn {
  rule: Rule
  selectors: string[]
  subject: Set<string>
  context: Set<string>
}

function drawingsOf(sheet: Sheet) {
  const memo = new Map<Rule, string[]>()
  const drawings: Drawn[] = []
  sheet.css.walkRules((rule) => {
    if (inKeyframes(rule)) return
    const selectors = resolved(rule, memo)
    const subject = new Set<string>()
    const context = new Set<string>()
    for (const selector of selectors) {
      const classes = classesOf(selector)
      for (const name of classes.subject) subject.add(name)
      for (const name of classes.context) context.add(name)
    }
    drawings.push({ rule, selectors, subject, context })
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
function namedIn(node: unknown, constants: Constants, found = new Set<string>()) {
  if (!node || typeof node !== 'object') return found
  if (Array.isArray(node)) {
    for (const each of node) namedIn(each, constants, found)
    return found
  }
  const { type } = node as { type?: string }
  if (type === 'StringLiteral' || type === 'JSXText')
    for (const [name] of (node as { value: string }).value.matchAll(CLASS_NAME)) found.add(name)
  else if (type === 'TemplateElement')
    for (const [name] of (node as { value: { raw: string } }).value.raw.matchAll(CLASS_NAME)) found.add(name)
  else if (type === 'Identifier')
    for (const name of constants.get((node as { name: string }).name) ?? []) found.add(name)
  for (const [key, value] of Object.entries(node)) if (!NOT_CODE.has(key)) namedIn(value, constants, found)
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
}

/** A module as the rules read it, given what its siblings' constants name. */
function read(module: Module, exported: (from: string, name: string) => Set<string> | undefined): Read {
  const program = parse(module.code, { sourceType: 'module', plugins: ['typescript', 'jsx'] }).program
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
          const classes = namedIn(each.init, constants)
          if (classes.size > 0) constants.set(each.id.name, classes)
        }
  }
  const placed: Read['placed'] = []
  const visit = (node: unknown) => {
    if (!node || typeof node !== 'object') return
    if (Array.isArray(node)) {
      for (const each of node) visit(each)
      return
    }
    const element = node as { type?: string; name?: { type: string; name?: unknown }; attributes?: unknown[] }
    const component =
      element.type === 'JSXOpeningElement' && element.name?.type === 'JSXIdentifier' ? String(element.name.name) : ''
    const on = sources.get(component)
    if (on)
      for (const attribute of element.attributes ?? []) {
        const { type, name, value } = attribute as { type: string; name?: { name?: unknown }; value?: unknown }
        if (type === 'JSXAttribute' && typeof name?.name === 'string' && /^className$|ClassName$/.test(name.name)) {
          const classes = namedIn(value, constants)
          if (classes.size > 0) placed.push({ on, component, classes })
        }
      }
    for (const [key, value] of Object.entries(node)) if (!NOT_CODE.has(key)) visit(value)
  }
  visit(program)
  return { named: namedIn(program, constants), constants, imports: new Set(sources.values()), placed }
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

const listed = (classes: Iterable<string>) => [...classes].map((name) => `.${name}`).join(', ')

/** Every way a style's sheets, its modules and its entry (`index.css` as read) break the rules above, each said in a line. */
export function ownershipBreaks({
  sheets,
  modules,
  base,
  entry,
}: {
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
  const drawings = new Map(sheets.map((sheet) => [sheet, drawingsOf(sheet)]))
  const drawers = new Map<string, Set<string>>()
  for (const [sheet, drawn] of drawings)
    for (const { subject } of drawn)
      for (const name of subject) drawers.set(name, (drawers.get(name) ?? new Set()).add(sheet.name))
  const owners = new Map<string, string>()
  for (const [name, by] of [...drawers].sort(([a], [b]) => a.localeCompare(b))) {
    const own = [...by]
      .filter((sheet) => name === `wren-${sheet}` || name.startsWith(`wren-${sheet}-`))
      .sort((a, b) => b.length - a.length)[0]
    const owner = own ?? [...by].sort()[0]!
    owners.set(name, owner)
    const others = [...by].filter((sheet) => sheet !== owner).sort()
    if (others.length > 0)
      breaks.push(`.${name} is ${owner}.css's, and ${others.map((sheet) => `${sheet}.css`).join(' and ')} draw${others.length > 1 ? '' : 's'} it too`)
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
  const byName = new Map(modules.map((module) => [module.name, module]))
  const importsOf = (name: string) =>
    [...(byName.get(name)?.code.matchAll(/from '\.\/([\w-]+)'/g) ?? [])].map(([, from]) => from!)
  for (const name of ordered([...byName.keys()], (name) => importsOf(name).filter((from) => byName.has(from))))
    reads.set(name, read(byName.get(name)!, (from, constant) => reads.get(from)?.constants.get(constant)))
  for (const [name, { named }] of reads) {
    const foreign = new Map<string, Set<string>>()
    for (const each of named)
      for (const owner of ownersOf(each))
        if (owner !== name && !isPart(owner)) foreign.set(owner, (foreign.get(owner) ?? new Set()).add(each))
    for (const [owner, classes] of [...foreign].sort(([a], [b]) => a.localeCompare(b)))
      breaks.push(`${name}.tsx names ${owner}.css's ${listed(classes)}`)
  }

  // 3. A class put on another component places it.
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
    for (const { rule, selectors, subject, context } of drawn) {
      const inside = [...context].find((name) => placing.has(name))
      if (inside && ![...subject].some((name) => owners.get(name) === sheet.name)) {
        const { by, component } = placing.get(inside)!
        breaks.push(`${sheet.name}.css draws inside ${component}, which ${by}.tsx puts .${inside} on: ${selectors[0]}`)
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
            if (!PLACEMENT_UTILITIES.has(utility)) breaks.push(`${where} applies ${utility}`)
    }

  //    A part, under every component, would place a component's root in vain: it renders parts.
  for (const [name, { imports }] of reads)
    if (isPart(name))
      for (const from of [...imports].sort())
        if (sheetNamed.has(from) && !isPart(from)) breaks.push(`${name}.tsx, a part's, renders ${from}, a component`)

  // 4. The entry imports the parts, then the components, each after what its module renders.
  const imports = entry.nodes.flatMap((node) => {
    if (node.type !== 'atrule' || node.name !== 'import') return []
    const [, name, layer] = /^'\.\/(?:parts|components)\/([\w-]+)\.css'(?:\s+layer\(([\w.]+)\))?$/.exec(node.params) ?? []
    return name ? [{ name, layer }] : []
  })
  for (const part of [true, false]) {
    const layer = part ? PARTS_LAYER : COMPONENTS_LAYER
    const names = sheets.filter((sheet) => sheet.part === part).map((sheet) => sheet.name)
    const order = ordered(names, (name) =>
      [...(reads.get(name)?.imports ?? [])].filter((from) => from !== name && names.includes(from)),
    )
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
