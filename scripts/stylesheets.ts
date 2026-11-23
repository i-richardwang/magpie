import type { Node, Root } from 'postcss'
import { AtRule, Rule } from 'postcss'
import selectorParser from 'postcss-selector-parser'

/** Tailwind utility suffixes reserved for built-in values. */
const FIXED = /-(full|none|auto|px|screen|inherit|current|transparent|initial|linear)$/

/** Quoted imports from a registry entry sheet, in the order the browser reads them. */
export function stylesheetImports(sheet: Root) {
  return sheet.nodes.flatMap((node) => {
    if (node.type !== 'atrule' || node.name.toLowerCase() !== 'import') return []
    const path = /^(['"])(.*?)\1/.exec(node.params)?.[2]
    if (!path) throw node.error('Expected a quoted stylesheet import')
    return [path]
  })
}

export function themeNames(sheet: Root) {
  const names = new Set<string>()
  sheet.walkAtRules('theme', (theme) => {
    theme.walkDecls(/^--[\w-]+$/, (decl) => {
      names.add(decl.prop)
    })
  })
  return names
}

interface Scope {
  /** The selector can match only in the active style's document. */
  scoped: boolean
  /** The subject is the document root, or carries the exact style attribute, respectively. */
  root: boolean
  styleAttribute: boolean
}
const unscoped: Scope = { scoped: false, root: false, styleAttribute: false }

function everyBranch(branches: Scope[]): Scope {
  if (!branches.length) return unscoped
  return {
    scoped: branches.every((branch) => branch.scoped),
    root: branches.every((branch) => branch.root),
    styleAttribute: branches.every((branch) => branch.styleAttribute),
  }
}

const isRootPseudo = (node: selectorParser.Node) => node.type === 'pseudo' && node.value.toLowerCase() === ':root'

/** A combinator changes the subject. Only the guarantee about the whole document carries across it. */
function selectorScope(selector: selectorParser.Selector, style: string, parent: Scope): Scope {
  let root = false
  let styleAttribute = false
  let scoped = false
  let pseudoElement = false
  for (const part of selector.nodes) {
    if (part.type === 'combinator') {
      root = styleAttribute = pseudoElement = false
    } else if (
      part.type === 'nesting' ||
      (part.type === 'pseudo' && [':is', ':where'].includes(part.value.toLowerCase()))
    ) {
      const match =
        part.type === 'nesting' ? parent : everyBranch(part.nodes.map((branch) => selectorScope(branch, style, parent)))
      root ||= match.root
      styleAttribute ||= match.styleAttribute
      scoped ||= match.scoped
    } else if (isRootPseudo(part)) {
      root = true
    } else if (
      part.type === 'attribute' &&
      !part.namespace &&
      part.attribute === 'data-style' &&
      part.operator === '=' &&
      part.value === style &&
      !part.insensitive
    ) {
      styleAttribute = true
    } else if (
      part.type === 'pseudo' &&
      (part.value.startsWith('::') ||
        [':before', ':after', ':first-line', ':first-letter'].includes(part.value.toLowerCase()))
    ) {
      pseudoElement = true
    }
    scoped ||= root && styleAttribute
  }
  return { scoped, root: root && !pseudoElement, styleAttribute: styleAttribute && !pseudoElement }
}

function enclosingRule(node: Node): Rule | undefined {
  for (let parent = node.parent; parent; parent = parent.parent) if (parent instanceof Rule) return parent
  return undefined
}

function inBaseLayer(node: Node) {
  let outerLayer: AtRule | undefined
  for (let parent = node.parent; parent; parent = parent.parent) {
    if (!(parent instanceof AtRule)) continue
    // A keyframe step selects an animation offset, independently of the enclosing layer.
    if (parent.name.toLowerCase() === 'keyframes') return false
    if (parent.name.toLowerCase() === 'layer') outerLayer = parent
  }
  return outerLayer?.params.split('.')[0]?.trim() === 'base'
}

/** Verify each selector branch, then return the tokens assigned on this style's root. */
export function scopedTokens(style: string, sheet: Root, names: ReadonlySet<string>) {
  const scopes = new Map<Rule, Scope>()
  sheet.walkRules((rule) => {
    const outer = enclosingRule(rule)
    const parent = (outer && scopes.get(outer)) ?? unscoped
    const selectors = selectorParser().astSync(rule.selector)
    let mentionsRoot = false
    selectors.walk((part) => {
      if (isRootPseudo(part) || (part.type === 'tag' && part.value.toLowerCase() === 'html')) mentionsRoot = true
    })
    const branches = selectors.nodes.map((branch) => {
      const scope = selectorScope(branch, style, parent)
      // CSS inserts an implicit descendant of the parent when a nested branch has no &.
      let nested = false
      branch.walkNesting(() => {
        nested = true
      })
      if (parent.scoped && !nested) scope.scoped = true
      return scope
    })
    const scope = everyBranch(branches)
    if ((mentionsRoot || parent.scoped || inBaseLayer(rule)) && !scope.scoped)
      throw rule.error(`Every branch of ${rule.selector} must be scoped to the ${style} root`)
    scopes.set(rule, scope)
  })

  sheet.walkAtRules('theme', (theme) => {
    if (theme.parent !== sheet || theme.params !== 'inline reference')
      throw theme.error('A style declares token names in a top-level @theme inline reference block')
    for (const node of theme.nodes ?? []) {
      if (node.type === 'comment') continue
      if (
        node.type !== 'decl' ||
        !/^--[\w-]+$/.test(node.prop) ||
        node.value !== `var(${node.prop})` ||
        FIXED.test(node.prop)
      )
        throw node.error('A style may only declare a token as a reference to its own custom property in @theme')
    }
  })
  const assigned = new Set<string>()
  sheet.walkDecls(/^--/, (decl) => {
    if (decl.parent?.type === 'atrule' && decl.parent.name === 'theme') return
    if (names.has(decl.prop)) {
      const rule = enclosingRule(decl)
      const scope = rule && scopes.get(rule)
      if (!scope?.scoped || !scope.root) throw decl.error(`${decl.prop} must be set on the ${style} root`)
      assigned.add(decl.prop)
    }
  })
  return assigned
}
