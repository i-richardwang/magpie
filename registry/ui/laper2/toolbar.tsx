import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'

import type { ToolbarButtonProps, ToolbarProps } from '../contract/toolbar'
import { BUTTON_ICON, GLYPH_BUTTON } from './button'
import { Tooltip } from './tooltip'

// The few controls floating over a drawing, as Laper's canvas toolbar floats over its boards
// (fit, zoom out, zoom in), drawn by styles/laper2/components/toolbar.css: a strip of Laper's
// paper chassis, each control an icon square named in a tooltip under it. Base UI's Toolbar gives
// it one stop for Tab and the arrow keys between its buttons.

export function Toolbar(props: ToolbarProps) {
  const { className, ...rest } = props
  return <BaseToolbar.Root {...rest} className={clsx('laper2-chassis laper2-toolbar', className)} />
}

/**
 * One of its buttons, drawn as an IconButton of the middle size, as Laper's canvas toolbar's
 * are, its name in a tooltip under it with its keys, as Laper's. Disabled, it is dimmed and
 * stays in reach of the arrow keys.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const { label, icon, keys, ...rest } = props
  return (
    <Tooltip content={label} side="bottom" keys={keys}>
      <BaseToolbar.Button {...rest} aria-label={label} className={clsx(GLYPH_BUTTON, 'laper2-toolbar-button')}>
        <span className={BUTTON_ICON}>{icon}</span>
      </BaseToolbar.Button>
    </Tooltip>
  )
}
