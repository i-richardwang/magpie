import { Separator as BaseSeparator } from '@base-ui/react/separator'
import { clsx } from 'clsx'

import type { SeparatorProps } from '../contract/separator'

/**
 * A line between content, CrommaCode's hairline (styles/cromma/components/separator.css), across or
 * upright, solid or dashed. Words in a line across stand in its middle.
 */
export function Separator(props: SeparatorProps) {
  const { orientation = 'horizontal', dashed = false, children, className } = props
  if (orientation === 'horizontal' && children != null) {
    // The lines either side are drawn only: the words alone are read.
    const line = <span aria-hidden="true" className="cromma-separator-line" />
    return (
      <div className={clsx('cromma-separator-labelled', dashed && 'cromma-separator-dashed', className)}>
        {line}
        <span className="cromma-separator-text">{children}</span>
        {line}
      </div>
    )
  }
  return (
    <BaseSeparator
      orientation={orientation}
      className={clsx(
        'cromma-separator',
        `cromma-separator-${orientation}`,
        dashed && 'cromma-separator-dashed',
        className,
      )}
    />
  )
}
