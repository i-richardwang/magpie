import { clsx } from 'clsx'

import { CopyButton } from './copy-button'
import { ScrollArea } from './scroll-area'

// Code or a command shown as it is written, drawn by styles/wren/components/code-block.css: the
// text in the code face at the small size, line under line, on the faintest fill 8px rounded, its
// words coloured by what they are where its language is one it reads (a script, JSON, a shell's
// commands) and in the ink otherwise; inside a framed surface, rounded concentric with it and
// never edged (docs/contract.md, Frames). While the pointer or the keyboard's focus is in it, the
// button that copies it shows in its top corner and the name of its language in its bottom
// corner, or beside the button where the block is too low for both, each on a blur of what is
// under it. A line too long for the block scrolls the code sideways, in a ScrollArea the
// keyboard reaches while it does, unless it wraps. What it copies is what it shows: the code
// without the blank lines round it.

const VARIANTS = {
  filled: 'wren-code-block-filled',
  outlined: 'wren-code-block-outlined',
  borderless: 'wren-code-block-borderless',
}

export interface CodeBlockProps {
  /** The code; blank lines at its start and end are neither shown nor copied. */
  children: string
  /** What it is, which its copy button is named by and the toast says was copied ("Install command"). */
  label: string
  /** The name of its language as a reader knows it ("TypeScript", "Log"), shown in its corner. */
  language?: string | undefined
  /** On the faintest fill (unless given), edged on the page, or with neither. */
  variant?: keyof typeof VARIANTS | undefined
  /** A line too long for the block goes on under itself, rather than the block scrolling sideways. */
  wrap?: boolean | undefined
  /** Where it sits in a layout (a width, a margin), never how it looks. */
  className?: string | undefined
}

/** What a word of code is, which its colour says; a declaring word and a boolean share one (`storage`). */
type Kind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'keyword'
  | 'storage'
  | 'constant'
  | 'type'
  | 'function'
  | 'property'
  | 'punctuation'

interface Token {
  at: number
  text: string
  kind: Kind
}

const SCRIPT =
  /\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`|\b\d[\d_]*(?:\.\d+)?\b|[A-Za-z_$][\w$]*|[{}()[\];,.:=<>|&+\-*/!?%^~]+|\s+|./g
const SHELL = /#[^\n]*|"(?:[^"\\]|\\.)*"|'[^']*'|\|\||&&|[|;<>]|[^\s|;<>&"'#]+|\s+|./g

const STORAGE = new Set([
  'const',
  'let',
  'var',
  'function',
  'class',
  'type',
  'interface',
  'enum',
  'namespace',
  'declare',
  'async',
])
const KEYWORDS = new Set([
  'import',
  'export',
  'default',
  'from',
  'as',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'new',
  'typeof',
  'instanceof',
  'in',
  'of',
  'extends',
  'implements',
  'satisfies',
  'await',
  'yield',
  'throw',
  'try',
  'catch',
  'finally',
  'delete',
  'keyof',
])
const CONSTANTS = new Set(['null', 'undefined', 'this'])
const PRIMITIVES = new Set([
  'string',
  'number',
  'boolean',
  'object',
  'any',
  'unknown',
  'never',
  'void',
  'bigint',
  'symbol',
])

/** What a word of a script is, read from the word and from what comes next. */
function scriptKind(text: string, next: string): Kind {
  if (text.startsWith('//') || text.startsWith('/*')) return 'comment'
  if (/^["'`]/.test(text)) return /^\s*:/.test(next) ? 'property' : 'string'
  if (/^\d/.test(text)) return 'number'
  if (/^[A-Za-z_$]/.test(text)) {
    if (STORAGE.has(text) || text === 'true' || text === 'false') return 'storage'
    if (KEYWORDS.has(text)) return 'keyword'
    if (CONSTANTS.has(text)) return 'constant'
    if (PRIMITIVES.has(text)) return 'type'
    if (/^\s*\(/.test(next)) return 'function'
    if (/^\??:(?!:)/.test(next.trimStart())) return 'property'
    if (/^[A-Z][a-z]/.test(text)) return 'type'
    return 'plain'
  }
  return /^\s/.test(text) ? 'plain' : 'punctuation'
}

/** What a word of a shell's line is: the command each line or pipe starts with stands out. */
function shellTokens(code: string): Token[] {
  let command = true
  return [...code.matchAll(SHELL)].map((match) => {
    const text = match[0]
    let kind: Kind = 'plain'
    if (text.startsWith('#')) kind = 'comment'
    else if (/^["']/.test(text)) kind = 'string'
    else if (/^(\|\||&&|[|;<>])$/.test(text)) kind = 'punctuation'
    else if (!/^\s/.test(text) && command) kind = 'function'
    if (text.includes('\n') || kind === 'punctuation') command = true
    else if (!/^\s/.test(text)) command = false
    return { at: match.index, text, kind }
  })
}

/** The code cut into words by what they are, for the languages it reads; one plain word for any other. */
function tokens(code: string, language: string | undefined): Token[] {
  const name = language?.toLowerCase() ?? ''
  if (/^(typescript|javascript|tsx|jsx|ts|js|json)$/.test(name)) {
    const words = [...code.matchAll(SCRIPT)]
    return words.map((match, index) => {
      const next = words
        .slice(index + 1, index + 3)
        .map((word) => word[0])
        .join('')
      return { at: match.index, text: match[0], kind: scriptKind(match[0], next) }
    })
  }
  if (/^(shell|bash|sh|zsh)$/.test(name)) return shellTokens(code)
  return [{ at: 0, text: code, kind: 'plain' }]
}

/** The code's lines, each with where it starts in the code (which tells it apart from a line written the same) and its words. */
function lines(code: string, language: string | undefined) {
  const result: { at: number; words: Token[] }[] = [{ at: 0, words: [] }]
  for (const token of tokens(code, language)) {
    let at = token.at
    token.text.split('\n').forEach((text, index) => {
      if (index > 0) result.push({ at, words: [] })
      if (text) result.at(-1)!.words.push({ at, text, kind: token.kind })
      at += text.length + 1
    })
  }
  return result
}

export function CodeBlock(props: CodeBlockProps) {
  const { children, label, language, variant = 'filled', wrap = false, className } = props
  const code = children.replace(/^\s*\n|\n\s*$/g, '')
  return (
    <div className={clsx('wren-code-block', VARIANTS[variant], wrap && 'wren-code-block-wrap', className)}>
      <div className="wren-code-block-corner">
        <CopyButton glass value={code} label={label} className="wren-code-block-copy" />
        {language && <span className="wren-code-block-language">{language}</span>}
      </div>
      <ScrollArea orientation="horizontal" className="wren-code-block-scroll">
        <pre className="wren-code-block-body">
          <code className="wren-code-block-code">
            {lines(code, language).map((line) => (
              <span key={line.at} className="wren-code-block-line">
                {line.words.map((word) =>
                  word.kind === 'plain' ? (
                    word.text
                  ) : (
                    <span key={word.at} className={`wren-code-block-${word.kind}`}>
                      {word.text}
                    </span>
                  ),
                )}
              </span>
            ))}
          </code>
        </pre>
      </ScrollArea>
    </div>
  )
}
