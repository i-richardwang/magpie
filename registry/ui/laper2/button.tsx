import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { useState } from 'react'

import { useBusyName } from '../contract/busy'
import type {
  ButtonSize,
  ButtonVariant,
  ButtonLinkProps as ContractLinkProps,
  ButtonProps as ContractProps,
} from '../contract/button'
import { hasContent } from '../contract/content'
import { Spinner } from './spinner'

// Buttons, as Laper's (its Button), drawn by styles/laper2/parts/button.css on Laper's
// materials: the secondary a cream plaque, the primary and danger a filled face that grows a
// little under the pointer, the ghost a bare key; each sinks a pixel under a press.

/** The contract's looks, and two of Laper's own: a page header's pill, and a dashed edge for adding one more. */
type Variant = ButtonVariant | 'pill' | 'dashed'

const VARIANTS: Record<Variant, string> = {
  primary: 'laper2-button-primary',
  secondary: 'laper2-button-secondary',
  ghost: 'laper2-button-ghost',
  danger: 'laper2-button-danger',
  pill: 'laper2-button-pill',
  dashed: 'laper2-button-dashed',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'laper2-button-sm',
  md: 'laper2-button-md',
  lg: 'laper2-button-lg',
}

/** What a button holds, which sets its padding: words alone, an icon before or after them, or an icon alone. */
const CONTENT = {
  words: 'laper2-button-words',
  start: 'laper2-button-icon-start',
  end: 'laper2-button-icon-end',
  alone: 'laper2-button-icon-only',
}

/**
 * The contract's looks in their sizes, Laper's dashed one among them, or the header's pill,
 * which is the plaque at one size of its own.
 */
type Look =
  | { variant?: Exclude<Variant, 'pill'> | undefined; size?: ButtonSize | undefined }
  | { variant: 'pill'; size?: never }

const drawLook = (look: Look, content: keyof typeof CONTENT) =>
  clsx(
    'laper2-button',
    SIZES[look.variant === 'pill' ? 'sm' : (look.size ?? 'md')],
    VARIANTS[look.variant ?? 'secondary'],
    CONTENT[content],
  )

/**
 * The icon square's classes, for a button that is Base UI's own part and not a Button (a
 * toolbar's), which its own class sizes (`--laper2-button-square`, `--laper2-button-corner`,
 * `--laper2-button-icon-size`). Its icon goes in a `BUTTON_ICON` box.
 */
export const GLYPH_BUTTON = 'laper2-button laper2-button-glyph'

/** The box an icon is drawn in, at its button's icon size. */
export const BUTTON_ICON = 'laper2-button-icon'

export type ButtonProps = Omit<ContractProps, 'variant' | 'size'> &
  Look & {
    /** The side of the words the icon is on: `start` unless given, as Laper's left and right icons. */
    iconPosition?: 'start' | 'end' | undefined
  }

/**
 * Loading, a band of the button's ink sweeps across it under its words, and it keeps its size.
 * Laper's pixel loader takes the icon's place and the words fade to half; with no icon, the
 * words stay where they are, as strong as Laper's under its shimmer, and the loader shows only
 * where the band stands still (for a reader who prefers less motion), small, before them.
 * Disabled, it is dimmed and stays where focus and the pointer reach it, so a tooltip on it
 * still shows; a press shakes it, as Laper's, and does nothing.
 */
export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    icon,
    iconPosition = 'start',
    loading = false,
    disabled = false,
    className,
    children,
    onClickCapture,
    onAnimationEnd,
    ...rest
  } = props
  const busy = useBusyName(loading, rest)
  const [shaking, setShaking] = useState(false)
  const labelled = hasContent(children)
  const content = icon ? (labelled ? iconPosition : 'alone') : 'words'
  return (
    <BaseButton
      {...rest}
      {...busy.button}
      disabled={disabled || loading}
      focusableWhenDisabled
      data-loading={loading || undefined}
      data-shake={shaking || undefined}
      onClickCapture={(event) => {
        if (disabled && !loading) setShaking(true)
        onClickCapture?.(event)
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setShaking(false)
        onAnimationEnd?.(event)
      }}
      className={clsx(drawLook(props, content), className)}
    >
      {loading && <span aria-hidden="true" className="laper2-button-band" />}
      {icon ? (
        <span className={BUTTON_ICON}>{loading ? <Spinner /> : icon}</span>
      ) : (
        loading && (
          <span className="laper2-button-busy">
            <Spinner size="sm" />
          </span>
        )
      )}
      {labelled && (
        <span {...busy.label} className="laper2-button-label">
          {children}
        </span>
      )}
      {busy.status && <span className="sr-only" {...busy.status} />}
    </BaseButton>
  )
}

export type ButtonLinkProps = Omit<ContractLinkProps, 'variant' | 'size'> & Look

/** A link in a Button's looks and sizes: an `<a>`, or the router's link drawn in its place (`render`). */
export function ButtonLink(props: ButtonLinkProps) {
  const { variant, size, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: drawLook(props, 'words') }, rest),
  })
}
