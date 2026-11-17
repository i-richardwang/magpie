import { clsx } from 'clsx'

import type { EmptyProps as ContractProps } from '../contract/empty'

// What stands where there is no content, drawn by styles/wren/components/empty.css: a mark, a
// title over a line under it, and the way forward, in a centred column. The mark is the icon
// given, in a 48px outlined box, or else wren's own picture of an empty card.

const SIZES = {
  md: 'wren-empty-md',
  lg: 'wren-empty-lg',
}

export interface EmptyProps extends ContractProps {
  /**
   * wren's own: `md` (unless given) in the place of a table's, a list's or a panel's content;
   * `lg` for a whole pane, roomier, its icon bare and larger.
   */
  size?: keyof typeof SIZES
}

/** The contract's Empty. */
export function Empty(props: EmptyProps) {
  const { title, description, icon, size = 'md', className, children } = props
  return (
    <div className={clsx('wren-empty', SIZES[size], className)}>
      {icon ? (
        <span aria-hidden="true" className="wren-empty-icon">
          {icon}
        </span>
      ) : (
        <EmptyPicture />
      )}
      <div className="wren-empty-text">
        <p className="wren-empty-title">{title}</p>
        {description && <p className="wren-empty-description">{description}</p>}
      </div>
      {children && <div className="wren-empty-action">{children}</div>}
    </div>
  )
}

/** An empty card with three placeholder bars, standing on its shadow. Drawn only: the title says what is missing. */
function EmptyPicture() {
  return (
    <svg aria-hidden="true" className="wren-empty-picture" width="64" height="41" viewBox="0 0 64 41">
      <ellipse className="wren-empty-picture-shadow" cx="32" cy="35" rx="26" ry="5" />
      <rect className="wren-empty-picture-card" x="14" y="2.5" width="36" height="30" rx="4" />
      <rect className="wren-empty-picture-bar" x="21" y="10" width="22" height="3" rx="1.5" />
      <rect className="wren-empty-picture-bar" x="21" y="16" width="22" height="3" rx="1.5" />
      <rect className="wren-empty-picture-bar" x="21" y="22" width="13" height="3" rx="1.5" />
    </svg>
  )
}
