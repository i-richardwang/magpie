// Options that lie within one another, as a TreeSelect offers them: each under its parent,
// the roots under none. Browsed, a level at a time; searched, all at once.

/** The words of `term`, in lower case: what a search looks for, each of them. */
export const termWords = (term: string) => term.toLowerCase().split(/\s+/).filter(Boolean)

/** An option and the one it lies in (null for a root). */
export interface TreeOption {
  value: string
  label: string
  parent: string | null
}

/** The options by value, and each one's children (the roots under null), in the order given. */
export interface Tree {
  byValue: Map<string, TreeOption>
  children: Map<string | null, TreeOption[]>
}

export function treeOf(options: readonly TreeOption[]): Tree {
  const byValue = new Map(options.map((option) => [option.value, option]))
  const children = new Map<string | null, TreeOption[]>()
  for (const option of options) {
    const siblings = children.get(option.parent)
    if (siblings) siblings.push(option)
    else children.set(option.parent, [option])
  }
  return { byValue, children }
}

/** An option and those it lies in, from its root down; none for a value not offered. */
export function pathTo(tree: Tree, value: string | null): TreeOption[] {
  const option = value === null ? undefined : tree.byValue.get(value)
  return option ? [...pathTo(tree, option.parent), option] : []
}

export const hasChildren = (tree: Tree, value: string) => (tree.children.get(value)?.length ?? 0) > 0

/** The level browsed with `value` chosen: what lies in it, or, where nothing does, what lies beside it. */
export function browsedLevel(tree: Tree, value: string | null): string | null {
  const option = value === null ? undefined : tree.byValue.get(value)
  if (!option) return null
  return hasChildren(tree, option.value) ? option.value : option.parent
}

/** The options whose label holds every word of `term`, whatever its case, the shallowest first. */
export function searchTree(tree: Tree, term: string): TreeOption[] {
  const words = termWords(term)
  const depth = (option: TreeOption) => pathTo(tree, option.value).length
  return [...tree.byValue.values()]
    .filter((option) => words.every((word) => option.label.toLowerCase().includes(word)))
    .sort((a, b) => depth(a) - depth(b))
}
