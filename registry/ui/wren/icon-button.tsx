import { clsx } from 'clsx'

import type { IconButtonProps as ContractProps, IconButtonLinkProps, IconButtonSize } from '../contract/icon-button'
import { Button, ButtonLink } from './button'
import { Tooltip } from './tooltip'

// A button shown as an icon alone, drawn by styles/wren/components/icon-button.css: wren's bare
// icon square (parts/button.css), its icon in ink-3 until the pointer is over it, in three sizes,
// its name in a tooltip.

/** The sizes past a small Button's square, which `sm` is as it stands. */
const SIZES: Record<IconButtonSize, string | undefined> = {
  sm: undefined,
  md: 'wren-icon-button-md',
  lg: 'wren-icon-button-lg',
}

/** The bare icon square's classes, in a size: a ghost Button with an icon alone, which the sizes redraw. */
const look = (size: IconButtonSize) => clsx('wren-button-icon-only wren-button-glyph wren-icon-button', SIZES[size])

/** The contract's IconButton, with what only wren's takes. */
export type IconButtonProps = ContractProps & {
  /**
   * Drawn on, as a toggle that is pressed is, without being one: a mark that what it does has
   * just been done (a CopyButton's copy, while it is fresh). A screen reader hears nothing of
   * it, so what was done is told otherwise (a toast).
   */
  lit?: boolean | undefined
  /** On a blur of what is under it, for one laid over content that runs on under it (a code block's lines). */
  glass?: boolean | undefined
}

/**
 * A Button of the ghost look holding its icon alone, so it keeps a Button's states and, loading,
 * the turning ring stands in the icon's box at the icon's size. Pressed, or lit, it stands on
 * the secondary fill with its icon in the ink.
 */
export function IconButton(props: IconButtonProps) {
  const { label, icon, size = 'md', side, keys, pressed, lit = false, glass, className, ...rest } = props
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <Button
        {...rest}
        variant="ghost"
        size="sm"
        icon={icon}
        aria-label={label}
        aria-pressed={pressed}
        className={clsx(
          look(size),
          (pressed || lit) && 'wren-icon-button-lit',
          glass && 'wren-icon-button-glass',
          className,
        )}
      />
    </Tooltip>
  )
}

/** A link in an IconButton's look: an `<a>`, or the router's link drawn in its place (`render`), named in the same tooltip. */
export function IconButtonLink(props: IconButtonLinkProps) {
  const { label, icon, size = 'md', side, keys, className, ...rest } = props
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <ButtonLink {...rest} variant="ghost" size="sm" aria-label={label} className={clsx(look(size), className)}>
        <span className="wren-button-icon">{icon}</span>
      </ButtonLink>
    </Tooltip>
  )
}
