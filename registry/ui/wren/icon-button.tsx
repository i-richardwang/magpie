import { clsx } from 'clsx'

import type { IconButtonLinkProps, IconButtonProps, IconButtonSize } from '../contract/icon-button'
import { Button, ButtonLink } from './button'
import { Tooltip } from './tooltip'

// A button shown as an icon alone, drawn by styles/wren/components/icon-button.css: wren's bare
// icon square (button.css), its icon in ink-3 until the pointer is over it, in three sizes,
// its name in a tooltip, giving under a press on a Button's spring.

/** The sizes past a small Button's square, which `sm` is as it stands. */
const SIZES: Record<IconButtonSize, string | undefined> = {
  sm: undefined,
  md: 'wren-icon-button-md',
  lg: 'wren-icon-button-lg',
}

/** The bare icon square's classes, in a size: a ghost Button with an icon alone, which the sizes redraw. */
const look = (size: IconButtonSize, className: string | undefined) =>
  clsx('wren-button-icon-only wren-button-glyph wren-icon-button', SIZES[size], className)

/**
 * A Button of the ghost look holding its icon alone, so a press gives as a Button's does and,
 * loading, the turning ring takes the icon's place. Pressed, it stands on the secondary fill.
 */
export function IconButton(props: IconButtonProps) {
  const { label, icon, size = 'md', side, keys, pressed, className, ...rest } = props
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <Button
        {...rest}
        variant="ghost"
        size="sm"
        icon={icon}
        aria-label={label}
        aria-pressed={pressed}
        className={look(size, className)}
      />
    </Tooltip>
  )
}

/** A link in an IconButton's look: an `<a>`, or the router's link drawn in its place (`render`), named in the same tooltip. */
export function IconButtonLink(props: IconButtonLinkProps) {
  const { label, icon, size = 'md', side, keys, className, ...rest } = props
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <ButtonLink {...rest} variant="ghost" size="sm" aria-label={label} className={look(size, className)}>
        <span className="wren-button-icon">{icon}</span>
      </ButtonLink>
    </Tooltip>
  )
}
