import { Separator as BaseSeparator } from '@base-ui/react/separator'
import { clsx } from 'clsx'

import type { SeparatorProps } from '../contract/separator'

/**
 * A line between content, drawn by styles/wren/components/separator.css: a hairline across or
 * upright, solid or dashed; words in a line across sit in its middle.
 */
export function Separator(props: SeparatorProps) {
  const { orientation = 'horizontal', dashed = false, children, className } = props
  if (orientation === 'horizontal' && children != null) {
    // The lines either side are drawn by the root's ::before and ::after: the words alone are read.
    return (
      <div className={clsx('wren-separator-labelled', dashed && 'wren-separator-dashed', className)}>
        <span className="wren-separator-text">{children}</span>
      </div>
    )
  }
  return (
    <BaseSeparator
      orientation={orientation}
      className={clsx('wren-separator', `wren-separator-${orientation}`, dashed && 'wren-separator-dashed', className)}
    />
  )
}
