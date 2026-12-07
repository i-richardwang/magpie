import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'

import type { ToolbarButtonProps, ToolbarProps } from '../contract/toolbar'
import { IconButtonGlyph, iconButtonLook } from './icon-button'
import { Tooltip } from './tooltip'

// The few controls floating over a drawing, as Laper's canvas toolbar floats over its boards
// (fit, zoom out, zoom in): each an icon, named in a tip. Base UI's Toolbar gives it one stop
// for Tab and the arrow keys between its buttons.

/** Laper's canvas toolbar: 44px high on its squircle, the page's colour in a faint edge, shadow-md, its buttons 2px apart. Where it floats is the caller's. */
export function Toolbar(props: ToolbarProps) {
  const { className = '', ...rest } = props
  return (
    <BaseToolbar.Root
      {...rest}
      className={`squircle flex own:h-11 items-center gap-0.5 border border-line-soft bg-page px-1 shadow-md ${className}`}
    />
  )
}

/**
 * One of its buttons, drawn as an IconButton of the middle size (a 16px icon inset 6px), its
 * name in a tip under it. Disabled, it stays in reach of the arrow keys, faded.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const { label, icon, keys, ...rest } = props
  return (
    <Tooltip content={label} side="bottom" keys={keys}>
      <BaseToolbar.Button {...rest} aria-label={label} className={`${iconButtonLook('md')} data-disabled:opacity-50`}>
        <IconButtonGlyph size="md">{icon}</IconButtonGlyph>
      </BaseToolbar.Button>
    </Tooltip>
  )
}
