import { clsx } from 'clsx'

import type { TagProps } from '../contract/tag'
import { Truncate } from './truncate'

// A short word beside a name, drawn by styles/laper2/components/tag.css as Laper's Tag is, in
// its photon material: a fully round pill edged in its tone, lit along its top and glowing
// faintly in it, the words in the tone. Words longer than its room are cut short, and shown
// whole on demand (Truncate).

/** The contract's Tag: a `<span>` that passes on what a `<span>` takes. */
export function Tag(props: TagProps) {
  const { tone = 'neutral', icon, className, children, ...rest } = props
  return (
    <span {...rest} className={clsx('laper2-tag', `laper2-tag-${tone}`, className)}>
      {icon && (
        <span aria-hidden="true" className="laper2-tag-icon">
          {icon}
        </span>
      )}
      <span className="laper2-tag-words">
        <Truncate>{children}</Truncate>
      </span>
    </span>
  )
}
