import { clsx } from 'clsx'

import { hasContent } from '../contract/content'
import type { EmptyProps } from '../contract/empty'
import { EmptyDrawing } from './empty-drawing'

/**
 * The contract's Empty, drawn by styles/laper2/components/empty.css as Laper's EmptyState at its
 * `md` size: a centred stack 12px apart in a gutter of 24px by 40px, Laper's empty spot on top at
 * 256px (no wider than its place), the title under it 14px at 500 in the ink, the line under that
 * 12px in the secondary ink at a relaxed leading, no wider than 320px, and the way forward 4px
 * further under them all. It rises 6px into place as it arrives, and the spot's top tray slides
 * out under the pointer. A height its caller gives it is the least it takes: it fills that height
 * with the stack on its middle, and grows past it rather than let the stack run out of it.
 *
 * The spot is the mark, whatever is missing, as Laper's EmptyState draws one over every empty
 * place: an icon the caller gives is not drawn beside it.
 */
export function Empty(props: EmptyProps) {
  const { title, description, className, children } = props
  return (
    <div className={clsx('laper2-empty', className)}>
      <EmptyDrawing className="laper2-empty-spot" />
      <p className="laper2-empty-title">{title}</p>
      {hasContent(description) && <p className="laper2-empty-description">{description}</p>}
      {hasContent(children) && <div className="laper2-empty-action">{children}</div>}
    </div>
  )
}
