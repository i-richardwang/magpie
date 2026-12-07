import { hasContent } from '../contract/content'
import type { EmptyProps } from '../contract/empty'
import { EmptyDrawing } from './empty-drawing'

/**
 * The contract's Empty, drawn as Laper's EmptyState (its md size: the Trash's empty panel, a
 * market with nothing in it): a centred stack in a gutter of 24px by 40px, Laper's empty
 * drawing on top at 256px (no wider than its place), the title under it in ink, the line under
 * that in grey at a relaxed leading, no wider than 320px, and the way forward under them all.
 * It rises into place as it arrives (empty-rise), and the drawing's top tray slides out under
 * the pointer. A height its caller gives it is the least it takes, as Laper gives its empties
 * a least height (min-h-52): it fills that height with the stack on its middle, and grows past
 * it rather than let the stack run out of it.
 *
 * The drawing is the mark, whatever is missing, as Laper's EmptyState draws its spot over
 * every empty place: an icon the caller gives is not drawn beside it. A card's own "nothing
 * here" is a SectionEmpty: Laper's settings cards' one grey line.
 */
export function Empty(props: EmptyProps) {
  const { title, description, className = '', children } = props
  return (
    <div
      className={`empty-rise flex own:min-h-fit own:w-full flex-col items-center justify-center gap-3 px-6 py-10 text-center ${className}`}
    >
      <EmptyDrawing className="w-64 max-w-full shrink-0" />
      <div className="text-title font-medium text-ink">{title}</div>
      {hasContent(description) && <p className="max-w-80 text-caption leading-relaxed text-ink-2">{description}</p>}
      {hasContent(children) && <div className="mt-1 flex flex-wrap items-center justify-center gap-2">{children}</div>}
    </div>
  )
}
