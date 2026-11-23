// The registry ships TypeScript as source, so type imports are dependencies too.
import { parse } from '@babel/parser'

const statements = async (path: string) =>
  parse(await Bun.file(path).text(), {
    sourceFilename: path,
    sourceType: 'module',
    plugins: path.endsWith('.tsx') ? ['typescript', 'jsx'] : ['typescript'],
  }).program.body

/** Static source dependencies, including module augmentations, side effects and re-exports. */
export async function importsOf(path: string) {
  return (await statements(path)).flatMap((node) => {
    if (node.type === 'TSModuleDeclaration' && node.id.type === 'StringLiteral') return [node.id.value]
    if (node.type === 'ImportDeclaration' || node.type === 'ExportAllDeclaration') return [node.source.value]
    if (node.type === 'ExportNamedDeclaration' && node.source) return [node.source.value]
    return []
  })
}

/** The named re-exports of a style or app index, in source order. */
export async function exportsOf(path: string) {
  return (await statements(path)).map((node) => {
    if (node.type !== 'ExportNamedDeclaration' || !node.source || node.exportKind === 'type')
      throw new Error(`${path}: expected a named re-export`)
    const names = node.specifiers.map((part) => {
      if (
        part.type !== 'ExportSpecifier' ||
        part.exportKind === 'type' ||
        part.exported.type !== 'Identifier' ||
        part.local.name !== part.exported.name
      )
        throw new Error(`${path}: re-export components and helpers by their declared names`)
      return part.exported.name
    })
    return { from: node.source.value, names }
  })
}
