import { Separator as BaseSeparator } from '@base-ui/react/separator'
import { clsx } from 'clsx'

import type { Align } from '../contract/placement'
import type { SeparatorProps } from '../contract/separator'

/**
 * A line between content, as Laper's Separator and Divider draw it (styles/laper2/components/
 * separator.css): 1px of the border's grey, across or upright, solid or dashed. Words in a line
 * across are set small and grey with 12px either side, the line running from both edges to them,
 * or, by `align`, from one edge alone, as the Divider's `labelPosition` puts them.
 */
export function Separator(
  props: SeparatorProps & {
    /** Where the words sit along the line: in its middle, at its start or at its end. `center` unless given. */
    align?: Align | undefined
  },
) {
  const { orientation = 'horizontal', dashed = false, children, align = 'center', className } = props
  if (orientation === 'horizontal' && children != null) {
    // The lines either side are drawn only: the words alone are read.
    const line = <span aria-hidden="true" className="laper2-separator-line" />
    return (
      <div className={clsx('laper2-separator-labelled', dashed && 'laper2-separator-dashed', className)}>
        {align !== 'start' && line}
        <span className="laper2-separator-text">{children}</span>
        {align !== 'end' && line}
      </div>
    )
  }
  return (
    <BaseSeparator
      orientation={orientation}
      className={clsx(
        'laper2-separator',
        `laper2-separator-${orientation}`,
        dashed && 'laper2-separator-dashed',
        className,
      )}
    />
  )
}
