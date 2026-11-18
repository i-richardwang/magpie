import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'
import { clsx } from 'clsx'

import type { ToolbarButtonProps, ToolbarProps } from '../contract/toolbar'
import { GLYPH_BUTTON, usePressScale } from './button'
import { Tooltip, TooltipGroup } from './tooltip'

// A few controls kept together, drawn by styles/wren/components/toolbar.css: a row on an
// outlined surface with a raised edge, floating where the caller puts it (over an image, over
// a list). Its buttons share one tooltip (TooltipGroup), which glides from button to button.

export function Toolbar(props: ToolbarProps) {
  const { className, children, ...rest } = props
  return (
    <BaseToolbar.Root {...rest} className={clsx('wren-toolbar', className)}>
      <TooltipGroup>{children}</TooltipGroup>
    </BaseToolbar.Root>
  )
}

/**
 * wren's bare icon square (button.css): a borderless square of 24px with a 14px icon, its name
 * in the toolbar's tooltip above it, giving under a press on the spring a Button gives on. The tooltip's trigger is drawn as the
 * toolbar's button, as Base UI asks of a tooltip in a toolbar.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const { label, icon, keys, type = 'button', ...rest } = props
  const pressRef = usePressScale<HTMLButtonElement>(!rest.disabled)
  return (
    <Tooltip content={label} keys={keys}>
      <BaseToolbar.Button
        {...rest}
        aria-label={label}
        // The element is Base UI's to draw; this only hands it the ref a press is felt through.
        render={<button type={type} ref={pressRef} />}
        className={clsx(GLYPH_BUTTON, 'wren-toolbar-button')}
      >
        <span className="wren-button-icon">{icon}</span>
      </BaseToolbar.Button>
    </Tooltip>
  )
}

/** A line between groups of its controls, Base UI's Separator, said by a screen reader as one. */
export function ToolbarSeparator(props: Omit<BaseToolbar.Separator.Props, 'className' | 'style' | 'render'>) {
  return <BaseToolbar.Separator {...props} className="wren-toolbar-separator" />
}
