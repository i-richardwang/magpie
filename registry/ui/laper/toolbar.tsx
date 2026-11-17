import { Toolbar as BaseToolbar } from '@base-ui/react/toolbar'

import type { ToolbarButtonProps, ToolbarProps } from '../contract/toolbar'
import { Tooltip } from './tooltip'

// The few controls floating over a drawing, as Laper's canvas toolbar floats over its boards
// (fit, zoom out, zoom in): each an icon, named in a tip. Base UI's Toolbar gives it one stop
// for Tab and the arrow keys between its buttons.

/** Laper's canvas toolbar: 44px high on 24px corners, the page's colour in a faint edge, shadow-md, its buttons 2px apart. Where it floats is the caller's. */
export function Toolbar(props: ToolbarProps) {
  const { className = '', ...rest } = props
  return (
    <BaseToolbar.Root
      {...rest}
      className={`flex h-11 items-center gap-0.5 rounded-2xl border border-line-soft bg-page px-1 shadow-md ${className}`}
    />
  )
}

/**
 * One of its buttons: a 16px icon inset 6px on 12px corners, lit in the hover grey over 200ms,
 * its name in a tip under it. Disabled, it stays in reach of the arrow keys, faded.
 */
export function ToolbarButton(props: ToolbarButtonProps) {
  const { label, icon, ...rest } = props
  return (
    <Tooltip content={label} side="bottom">
      <BaseToolbar.Button
        {...rest}
        aria-label={label}
        className="flex rounded-xl p-1.5 text-ink transition-colors duration-(--duration-quick) ease-standard not-data-disabled:hover:bg-hover data-disabled:cursor-not-allowed data-disabled:opacity-50 [&>svg]:size-4"
      >
        {icon}
      </BaseToolbar.Button>
    </Tooltip>
  )
}
