import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'

import type { ToolbarButtonProps, ToolbarProps } from '../contract/toolbar'
import { Tooltip } from './tooltip'

// A few controls kept together, drawn by styles/wren/components/toolbar.css: a row on an
// outlined surface with a raised edge, floating where the caller puts it (over an image, over
// a list). Its tooltips are grouped by UiProvider, so passing from one button to the next
// shows the next name at once.

export function Toolbar(props: ToolbarProps) {
  const { className, ...rest } = props
  return <BaseToolbar.Root {...rest} className={clsx('wren-toolbar', className)} />
}

/**
 * A borderless square of 36px with a 20px icon, its name in a tooltip above it. The tooltip's
 * trigger is drawn as the toolbar's button, as Base UI asks of a tooltip in a toolbar.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const { label, icon, ...rest } = props
  return (
    <Tooltip content={label}>
      <BaseToolbar.Button {...rest} aria-label={label} className="wren-toolbar-button">
        {icon}
      </BaseToolbar.Button>
    </Tooltip>
  )
}

/** A line between groups of its controls, Base UI's Separator, said by a screen reader as one. */
export function ToolbarSeparator(props: Omit<BaseToolbar.Separator.Props, 'className' | 'style' | 'render'>) {
  return <BaseToolbar.Separator {...props} className="wren-toolbar-separator" />
}
