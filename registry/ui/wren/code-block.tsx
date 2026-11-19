import { clsx } from 'clsx'

import { CopyButton } from './copy-button'
import { Tag } from './tag'

// Code or a command shown as it is written, drawn by styles/wren/components/code-block.css: the
// text in the code face at the small size, line under line, on the faintest fill 8px rounded,
// with no colouring of its words. While the pointer or the focus is in it, the button that
// copies it shows in its top corner and the name of its language in its bottom corner, each
// on a blur of what is under it. A line too long for the block scrolls it sideways unless it
// wraps. What it copies is what it shows: the code without the blank lines round it.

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

/** The code's lines, each with where it starts in the code, which tells it apart from a line written the same. */
function lines(code: string) {
  let at = 0
  return code.split('\n').map((line) => {
    const start = at
    at += line.length + 1
    return { at: start, line }
  })
}

export function CodeBlock(props: CodeBlockProps) {
  const { children, label, language, variant = 'filled', wrap = false, className } = props
  const code = children.replace(/^\s*\n|\n\s*$/g, '')
  return (
    <div className={clsx('wren-code-block', VARIANTS[variant], wrap && 'wren-code-block-wrap', className)}>
      <div className="wren-code-block-actions">
        <CopyButton value={code} label={label} className="wren-code-block-copy" />
      </div>
      {language && <Tag className="wren-code-block-language">{language}</Tag>}
      <pre className="wren-code-block-body">
        <code className="wren-code-block-code">
          {lines(code).map(({ at, line }) => (
            <span key={at} className="wren-code-block-line">
              {line}
            </span>
          ))}
        </code>
      </pre>
    </div>
  )
}
