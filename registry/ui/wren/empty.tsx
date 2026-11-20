import { clsx } from 'clsx'

import type { EmptyProps as ContractProps } from '../contract/empty'

// What stands where there is no content, drawn by styles/wren/components/empty.css: the icon
// given, bare, then a title over a line under it and the way forward. At `md` they stand in a
// centred column; at `lg` the icon stands beside them.

const SIZES = {
  md: 'wren-empty-md',
  lg: 'wren-empty-lg',
}

/** The contract's Empty, with what only wren's takes. */
export type EmptyProps = ContractProps & {
  /**
   * `md` (unless given) in the place of a table's, a list's or a panel's content;
   * `lg` for a whole pane, its icon larger and beside a larger title, all set at the start.
   */
  size?: keyof typeof SIZES | undefined
}

/** The contract's Empty. */
export function Empty(props: EmptyProps) {
  const { title, description, icon, size = 'md', className, children } = props
  return (
    <div className={clsx('wren-empty', SIZES[size], className)}>
      {icon && (
        <span aria-hidden="true" className="wren-empty-icon">
          {icon}
        </span>
      )}
      <div className="wren-empty-body">
        <p className="wren-empty-title">{title}</p>
        {description && <p className="wren-empty-description">{description}</p>}
        {children && <div className="wren-empty-action">{children}</div>}
      </div>
    </div>
  )
}
