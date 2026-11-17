import { Avatar as BaseAvatar } from '@base-ui/react/avatar'

import type { AvatarProps } from '../contract/avatar'
import { initialsOf } from '../contract/avatar'

// Who is signed in, drawn as Laper draws its user: a round disc with their initials.

/**
 * How big a disc is, as Laper's: 36px on the sidebar's account card (`md`, 40px once the
 * sidebar is folded to its icons), 40px in the account menu's header and the mobile menu's account
 * row (`lg`).
 */
const AVATAR_SIZE = { md: 'size-9 collapsed:size-10', lg: 'size-10' }

/**
 * A round disc holding someone's initials, in the selected grey. Laper's own: its `size`, and
 * what the app draws in the initials' place (`children`).
 */
export function Avatar(props: AvatarProps & { size?: keyof typeof AVATAR_SIZE; children?: React.ReactNode }) {
  const { name, size = 'md', children, className = '' } = props
  return (
    <BaseAvatar.Root
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-selected text-caption font-semibold text-ink select-none ${AVATAR_SIZE[size]} ${className}`}
    >
      <BaseAvatar.Fallback>{children ?? initialsOf(name)}</BaseAvatar.Fallback>
    </BaseAvatar.Root>
  )
}
