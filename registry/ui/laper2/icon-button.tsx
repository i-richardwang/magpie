import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'

import { useBusyName } from '../contract/busy'
import type { IconButtonLinkProps, IconButtonProps, IconButtonSize } from '../contract/icon-button'
import { BUTTON_ICON, GLYPH_BUTTON } from './button'
import { Spinner } from './spinner'
import { Tooltip } from './tooltip'

// A button shown as an icon alone, as Laper's (its IconButton), drawn by
// styles/laper2/components/icon-button.css: the icon square on the bare key (parts/button.css),
// 24, 28 or 32px round an icon of 14 or 16px, its name in Laper's tooltip.

const SIZES: Record<IconButtonSize, string> = {
  sm: 'laper2-icon-button-sm',
  md: 'laper2-icon-button-md',
  lg: 'laper2-icon-button-lg',
}

const look = (size: IconButtonSize) => clsx(GLYPH_BUTTON, SIZES[size])

/**
 * Disabled or loading, it is dimmed as Laper's, and stays where focus and the pointer reach it,
 * so its tooltip still shows; loading, Laper's pixel loader stands in the icon's place. A toggle
 * that is on (`pressed`) stands in the brand, as Laper's lit icon buttons do.
 */
export function IconButton(props: IconButtonProps) {
  const { label, icon, size = 'md', side, keys, loading = false, pressed, disabled = false, className, ...rest } = props
  const busy = useBusyName(loading, { ...rest, 'aria-label': label })
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <BaseButton
        {...rest}
        {...busy.button}
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled || loading}
        focusableWhenDisabled
        className={clsx(look(size), className)}
      >
        <span className={BUTTON_ICON}>{loading ? <Spinner /> : icon}</span>
        {busy.status && <span className="sr-only" {...busy.status} />}
      </BaseButton>
    </Tooltip>
  )
}

/**
 * A link in an IconButton's look: an `<a>`, or the router's link drawn in its place (`render`),
 * named in the same tooltip. Laper's IconButton is never a link; this is its look on one.
 */
export function IconButtonLink(props: IconButtonLinkProps) {
  const { label, icon, size = 'md', side, keys, className, render, ...rest } = props
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        'aria-label': label,
        className: clsx(look(size), className),
        children: <span className={BUTTON_ICON}>{icon}</span>,
      },
      rest,
    ),
  })
  return (
    <Tooltip content={label} side={side} keys={keys}>
      {link}
    </Tooltip>
  )
}
