import { describe, expect, test } from 'vitest'

import type { TreeOption } from './tree'
import { browsedLevel, pathTo, searchTree, treeOf } from './tree'

const option = (value: string, label: string, parent: string | null): TreeOption => ({ value, label, parent })

const TREE = treeOf([
  option('a', 'Alpha', null),
  option('a1', 'Alpha One', 'a'),
  option('a2', 'Alpha Two', 'a'),
  option('b', 'Beta', null),
  option('b1', 'Beta One', 'b'),
  option('b1x', 'Beta One X', 'b1'),
])

const values = (options: TreeOption[]) => options.map((each) => each.value)

describe('a tree of options', () => {
  test('gives an option’s path from its root down, none for one not offered', () => {
    expect(values(pathTo(TREE, 'b1x'))).toEqual(['b', 'b1', 'b1x'])
    expect(pathTo(TREE, 'missing')).toEqual([])
    expect(pathTo(TREE, null)).toEqual([])
  })

  test('browses what lies in the chosen, or beside it where nothing does', () => {
    expect(browsedLevel(TREE, null)).toBeNull()
    expect(browsedLevel(TREE, 'b')).toBe('b')
    expect(browsedLevel(TREE, 'b1')).toBe('b1')
    expect(browsedLevel(TREE, 'a2')).toBe('a')
    expect(browsedLevel(TREE, 'missing')).toBeNull()
  })

  test('searches every level for every word, whatever its case, the shallowest first', () => {
    expect(values(searchTree(TREE, 'one'))).toEqual(['a1', 'b1', 'b1x'])
    expect(values(searchTree(TREE, 'beta x'))).toEqual(['b1x'])
    expect(searchTree(TREE, 'gamma')).toEqual([])
  })
})
