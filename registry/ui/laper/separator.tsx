import { Separator as BaseSeparator } from '@base-ui/react/separator'

import type { Align } from '../contract/placement'
import type { SeparatorProps } from '../contract/separator'

/**
 * A line between content, as Laper's Divider draws it: 1px of the border's grey, with Laper's
 * room either side of it (its `md`, 16px; a caller's margin replaces it), upright as tall as the
 * row it stands in. Words in it are set in small grey type with 12px either side, the line
 * running from both edges to them, or, by `align`, from one edge alone.
 */
export function Separator(
  props: SeparatorProps & {
    /** Where the words sit along the line: in its middle, at its start or at its end. `center` unless given. */
    align?: Align | undefined
  },
) {
  const { orientation = 'horizontal', dashed = false, children, align = 'center', className = '' } = props
  const style = dashed ? 'border-dashed' : 'border-solid'
  if (orientation === 'horizontal' && children != null) {
    const line = <span aria-hidden="true" className={`flex-1 border-t border-line ${style}`} />
    return (
      <div data-separator="" className={`flex items-center ${className}`}>
        {align !== 'start' && line}
        <span className="px-3 text-caption text-ink-2">{children}</span>
        {align !== 'end' && line}
      </div>
    )
  }
  return (
    <BaseSeparator
      data-separator=""
      orientation={orientation}
      className={`shrink-0 border-line ${style} ${orientation === 'horizontal' ? 'own:w-full border-t' : 'self-stretch border-l'} ${className}`}
    />
  )
}
