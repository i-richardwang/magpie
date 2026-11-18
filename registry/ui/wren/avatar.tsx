import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import { clsx } from 'clsx'

import type { AvatarProps as ContractProps } from '../contract/avatar'
import { initialsOf } from '../contract/avatar'

/** The contract's Avatar, and what wren's draws in place of the initials. */
export interface AvatarProps extends ContractProps {
  /** Drawn in the initials' place, filling the square: their picture, the mark of their workspace. */
  children?: React.ReactNode | undefined
}

/**
 * The contract's Avatar, drawn by styles/wren/components/avatar.css: a 28px rounded square on
 * the line colour, holding the initials of the name in bold, or what it is given in their place.
 */
export function Avatar({ name, className, children }: AvatarProps) {
  return (
    <BaseAvatar.Root aria-hidden="true" className={clsx('wren-avatar', className)}>
      {children ?? <BaseAvatar.Fallback>{initialsOf(name)}</BaseAvatar.Fallback>}
    </BaseAvatar.Root>
  )
}
