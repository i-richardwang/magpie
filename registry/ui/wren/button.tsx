import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { clsx } from 'clsx'
import { animate, press } from 'motion'
import { useEffect, useRef } from 'react'

import { useBusyName } from '../contract/busy'
import type {
  ButtonSize,
  ButtonVariant,
  ButtonLinkProps as ContractLinkProps,
  ButtonProps as ContractProps,
} from '../contract/button'
import { hasContent } from '../contract/content'
import { springTransition } from './transitions'

// Buttons, drawn by styles/wren/components/button.css: a quiet box with a hairline edge, the
// primary filled in the neutral primary colour. Every look gives a little under a press, on a
// spring, a button and a link alike.

/** The contract's looks, and one of wren's own: a dashed edge, for adding one more of what is listed above it. */
type Variant = ButtonVariant | 'dashed'

const VARIANTS: Record<Variant, string> = {
  primary: 'wren-button-primary',
  secondary: 'wren-button-secondary',
  ghost: 'wren-button-ghost',
  danger: 'wren-button-danger',
  dashed: 'wren-button-dashed',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'wren-button-sm',
  md: 'wren-button-md',
  lg: 'wren-button-lg',
}

/** The contract's looks with wren's dashed one, and what only wren's takes. */
interface Look {
  variant?: Variant | undefined
  size?: ButtonSize | undefined
  /** As wide as what holds it. */
  block?: boolean | undefined
}

const drawLook = ({ variant = 'secondary', size = 'md', block = false }: Look) =>
  clsx('wren-button', SIZES[size], VARIANTS[variant], block && 'wren-button-block')

/**
 * The bare icon square's classes, `wren-button-glyph` over the ghost look at the small size,
 * for a button that is Base UI's own part and not a Button: a toolbar's. Its icon goes in a
 * `wren-button-icon` box.
 */
export const GLYPH_BUTTON = clsx(drawLook({ variant: 'ghost', size: 'sm' }), 'wren-button-icon-only wren-button-glyph')

const PRESSED = { scale: 0.98 }
const RELEASED = { scale: 1 }
const PRESS_SPRING = { damping: 26, mass: 0.6, stiffness: 600 }

/** A ref to the element that gives under a press while `enabled`, and springs back when let go: every pressable wren control's. */
export function usePressScale<E extends HTMLElement>(enabled: boolean) {
  const ref = useRef<E>(null)
  useEffect(() => {
    const element = ref.current
    if (!element || !enabled) return
    return press(element, (target) => {
      animate(target, PRESSED, springTransition(PRESS_SPRING))
      return () => animate(target, RELEASED, springTransition(PRESS_SPRING))
    })
  }, [enabled])
  return ref
}

export type ButtonProps = Omit<ContractProps, 'variant'> &
  Look & {
    /** The side of the label the icon is on: `start` unless given. */
    iconPosition?: 'start' | 'end' | undefined
  }

/**
 * The icon is drawn at 14px whatever the button's size, and alone, with no label, makes the
 * button a square. Loading, a turning ring grows into the icon's place. Disabled or loading,
 * it stays where focus and the pointer reach it, so a tooltip on it still shows, and takes no
 * press.
 */
export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    block,
    icon,
    iconPosition = 'start',
    loading = false,
    disabled = false,
    type = 'button',
    className,
    children,
    ...rest
  } = props
  const pressable = !disabled && !loading
  const busy = useBusyName(loading, rest)
  const pressRef = usePressScale<HTMLButtonElement>(pressable)
  const labelled = hasContent(children)
  return (
    <BaseButton
      {...rest}
      {...busy.button}
      disabled={!pressable}
      focusableWhenDisabled
      // The element is Base UI's to draw; this only hands it the ref a press is felt through.
      render={<button type={type} ref={pressRef} />}
      className={clsx(
        drawLook({ variant, size, block }),
        iconPosition === 'end' && 'wren-button-icon-end',
        !labelled && (icon || loading) && 'wren-button-icon-only',
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={clsx('wren-button-icon wren-button-spinner-slot', loading && 'wren-button-spinner-slot-show')}
      >
        <span className="wren-button-spinner" />
      </span>
      {icon && !loading && <span className="wren-button-icon">{icon}</span>}
      {labelled && (
        <span {...busy.label} className="wren-button-label">
          {children}
        </span>
      )}
      {busy.status && <span className="sr-only" {...busy.status} />}
    </BaseButton>
  )
}

export type ButtonLinkProps = Omit<ContractLinkProps, 'variant'> & Look

/** A link in a Button's looks and sizes: an `<a>`, or the router's link drawn in its place (`render`). */
export function ButtonLink(props: ButtonLinkProps) {
  const { variant, size, block, render, ref, ...rest } = props
  const pressRef = usePressScale<HTMLAnchorElement>(true)
  return useRender({
    defaultTagName: 'a',
    render,
    ref: ref ? [pressRef, ref] : pressRef,
    props: mergeProps<'a'>({ className: drawLook({ variant, size, block }) }, rest),
  })
}
