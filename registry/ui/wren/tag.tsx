import { clsx } from 'clsx'

import type { TagProps as ContractProps } from '../contract/tag'
import { Truncate } from './truncate'

// A short word beside a name, drawn by styles/wren/components/tag.css: small grey type on a
// faint fill with 3px corners, or in a tone, its words in the tone's colour on a tint of it.
// Words longer than its room are cut short, and shown whole on demand (Truncate).

const SIZES = {
  sm: 'wren-tag-sm',
  md: 'wren-tag-md',
}

const VARIANTS = {
  filled: 'wren-tag-filled',
  outlined: 'wren-tag-outlined',
}

/** The contract's Tag, with what only wren's takes. */
export type TagProps = ContractProps & {
  /** `sm` (20px) in a dense row, `md` (22px) unless given. */
  size?: keyof typeof SIZES | undefined
  /** On a fill (unless given), or edged on the page, for a tag among filled controls. A tone always fills it. */
  variant?: keyof typeof VARIANTS | undefined
}

/** The contract's Tag: a `<span>` that passes on what a `<span>` takes. */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, size = 'md', variant = 'filled', className, children, ...rest } = props
  return (
    <span
      {...rest}
      className={clsx('wren-tag', SIZES[size], tone === 'neutral' ? VARIANTS[variant] : `wren-tag-${tone}`, className)}
    >
      {icon && (
        <span aria-hidden="true" className="wren-tag-icon">
          {icon}
        </span>
      )}
      <span className="wren-tag-words">
        <Truncate>{children}</Truncate>
      </span>
    </span>
  )
}
