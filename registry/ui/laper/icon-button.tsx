import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'

import { useBusyName } from '../contract/busy'
import type { IconButtonLinkProps, IconButtonProps, IconButtonSize } from '../contract/icon-button'
import { Spinner } from './spinner'
import { Tooltip } from './tooltip'

// A button shown as an icon alone, as Laper's (its IconButton, To): the icon in ink on a 12px
// corner, lit in the hover grey under the pointer, its name in Laper's tooltip. A toolbar's
// buttons are drawn the same (toolbar.tsx).

/** Laper's sizes: the padding round the icon, and the icon (14, 16 and 18px). */
const SIZES: Record<IconButtonSize, { pad: string; icon: string; spinner: number }> = {
  sm: { pad: 'p-1', icon: 'size-3.5', spinner: 14 },
  md: { pad: 'p-1.5', icon: 'size-4', spinner: 16 },
  lg: { pad: 'p-2', icon: 'size-4.5', spinner: 18 },
}

/**
 * The box of an icon button in a size: lit in the hover grey under the pointer over 200ms, the
 * grey gone with the pointer though a menu it opened is open. A toggle's icon is in the
 * secondary ink while it is off and in the brand while it is on, as Laper's keep and pin
 * toggles are. What is disabled is lit by nothing.
 */
export const iconButtonLook = (size: IconButtonSize) =>
  `inline-flex shrink-0 items-center justify-center rounded-xl text-ink transition-colors duration-(--duration-quick) ease-standard not-data-disabled:hover:bg-hover aria-[pressed=false]:text-ink-2 aria-pressed:text-brand data-disabled:cursor-not-allowed ${SIZES[size].pad}`

/** The icon's slot, sizing what the caller passes. */
export function IconButtonGlyph({ size, children }: { size: IconButtonSize; children: React.ReactNode }) {
  return (
    <span className={`flex shrink-0 items-center justify-center [&>svg]:size-full ${SIZES[size].icon}`}>
      {children}
    </span>
  )
}

/**
 * Disabled, it fades to half, as Laper's does, and stays where focus and the pointer reach it
 * (the contract's; Laper's leaves the Tab order, D78). Loading, Laper's arc turns in the icon's
 * place at the icon's size, and the button keeps its colours, as Laper's Button does (D79).
 */
export function IconButton(props: IconButtonProps) {
  const {
    label,
    icon,
    size = 'md',
    side,
    keys,
    loading = false,
    pressed,
    disabled = false,
    type = 'button',
    className = '',
    ...rest
  } = props
  const busy = useBusyName(loading, { ...rest, 'aria-label': label })
  return (
    <Tooltip content={label} side={side} keys={keys}>
      <BaseButton
        type={type}
        {...rest}
        {...busy.button}
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled || loading}
        focusableWhenDisabled
        className={`${iconButtonLook(size)} ${disabled && !loading ? 'opacity-50' : ''} ${className}`}
      >
        {loading ? <Spinner size={SIZES[size].spinner} /> : <IconButtonGlyph size={size}>{icon}</IconButtonGlyph>}
        {busy.status && <span className="sr-only" {...busy.status} />}
      </BaseButton>
    </Tooltip>
  )
}

/** A link in an IconButton's look: an `<a>`, or the router's link drawn in its place (`render`), named in the same tooltip. */
export function IconButtonLink(props: IconButtonLinkProps) {
  const { label, icon, size = 'md', side, keys, className = '', render, ...rest } = props
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        'aria-label': label,
        className: `${iconButtonLook(size)} ${className}`,
        children: <IconButtonGlyph size={size}>{icon}</IconButtonGlyph>,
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
