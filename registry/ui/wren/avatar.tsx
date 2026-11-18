import { Avatar as BaseAvatar } from '@base-ui/react/avatar'
import { clsx } from 'clsx'

import type { AvatarProps } from '../contract/avatar'
import { initialsOf } from '../contract/avatar'

/**
 * The contract's Avatar, drawn by styles/wren/components/avatar.css: a 28px rounded square on
 * the line colour, holding the initials of the name in bold.
 */
export function Avatar({ name, className }: AvatarProps) {
  return (
    <BaseAvatar.Root aria-hidden="true" className={clsx('wren-avatar', className)}>
      <BaseAvatar.Fallback>{initialsOf(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
