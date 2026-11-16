import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { useEffect, useRef, useState } from 'react'

import { useBusyName } from '../contract/busy'
import type {
  ButtonSize,
  ButtonVariant,
  ButtonLinkProps as ContractLinkProps,
  ButtonProps as ContractProps,
} from '../contract/button'
import { Spinner } from './spinner'

// Buttons, as Laper's (its Pt): a pill in the looks and sizes the pages use. The brand's green
// is kept for the one action a screen leads to. Only the filled looks (primary, danger) grow
// under the pointer and give under a press (press); the edged, the ghost and the header pill
// stay still, as Laper's do.

/** The contract's looks, and one of Laper's own: the pill of a page's header. */
type Variant = ButtonVariant | 'pill'

const VARIANTS: Record<Variant, string> = {
  /** In the brand's green. */
  primary: 'emphasis press cursor-pointer',
  secondary: 'cursor-pointer border border-line bg-page text-ink shadow-sm not-data-disabled:hover:bg-hover',
  ghost: 'cursor-pointer text-ink not-data-disabled:hover:bg-hover',
  /** Filled in Laper's destructive red. */
  danger: 'emphasis emphasis-danger press cursor-pointer',
  /** In a page's header, as Laper's are: the pill recipe, and the arrow kept over it. */
  pill: 'pill',
}

interface Geometry {
  box: string
  pad: string
  padIcon: string
  icon: string
  spinner: number
}

/** Laper's sizes: the box, its padding without and with a leading icon, the icon's size, and the spinner's in pixels. */
const SIZES: Record<ButtonSize, Geometry> = {
  /** Laper's small. */
  sm: { box: 'h-7 gap-1.5 text-caption', pad: 'px-3', padIcon: 'pl-2.5 pr-3.5', icon: 'size-3.5', spinner: 14 },
  /** Laper's medium. */
  md: { box: 'h-8 gap-2 text-body', pad: 'px-4', padIcon: 'pl-3 pr-5', icon: 'size-4', spinner: 16 },
  /** Laper's large. */
  lg: {
    box: 'h-9 gap-2 text-body xl:h-10',
    pad: 'px-4 xl:px-5',
    padIcon: 'pl-3.5 pr-5 xl:pl-4 xl:pr-6',
    icon: 'size-4 xl:size-4.5',
    spinner: 16,
  },
}

/** The edged look, for a control drawn as a button that opens something: the colour picker. */
export const EDGED_BUTTON = VARIANTS.secondary

/** A header pill's own geometry (Laper's credits and Desktop pills, which are not its Pt): one size, the icon kept in the even padding. */
const PILL: Geometry = { box: 'h-8 gap-1.5 text-caption', pad: 'px-3', padIcon: 'px-3', icon: 'size-4', spinner: 16 }

/** A header pill's box, look and motion, for a control drawn as one: the pill select. */
export const PILL_BUTTON = `${PILL.box} ${PILL.pad} rounded-full font-medium button-motion ${VARIANTS.pill}`

/** The contract's looks, and Laper's header pill, which has one size of its own, so size is ignored for it. */
interface Look {
  variant?: Variant
  size?: ButtonSize
}

/** A look's geometry, and the classes that draw it, padded for a leading icon or not. */
function drawLook({ variant = 'secondary', size = 'md' }: Look, withIcon: boolean) {
  const geometry = variant === 'pill' ? PILL : SIZES[size]
  const className = `relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap button-motion select-none ${geometry.box} ${withIcon ? geometry.padIcon : geometry.pad} ${VARIANTS[variant]}`
  return { geometry, className }
}

export type ButtonProps = Omit<ContractProps, 'variant'> & Look

/**
 * The icon is sized and padded for the button's size as Laper's are; loading, the spinner
 * takes its place and the button keeps its width (D8).
 */
export function Button(props: ButtonProps) {
  const {
    variant,
    size,
    icon,
    loading = false,
    disabled = false,
    className = '',
    children,
    onClickCapture,
    ...rest
  } = props
  const { geometry, className: looks } = drawLook({ variant, size }, Boolean(icon))
  const shaking = useShake()
  const busy = useBusyName(loading, rest)
  const refused = disabled && !loading
  return (
    // A disabled button stays where focus and the pointer can reach it, as Laper's does (it
    // never sets `disabled`): it does nothing, shows the not-allowed cursor, and shakes when
    // clicked. It fades to 60% too (D12); a loading one keeps its colours.
    <BaseButton
      type="button"
      {...rest}
      {...busy.button}
      disabled={disabled || loading}
      focusableWhenDisabled
      onClickCapture={(event) => {
        if (refused) shaking.start()
        onClickCapture?.(event)
      }}
      className={`${looks} data-disabled:cursor-not-allowed ${refused ? 'opacity-60' : ''} ${shaking.on ? 'animate-shake motion-reduce:animate-none' : ''} ${className}`}
    >
      {icon && (
        <span className={`flex shrink-0 items-center justify-center [&>svg]:size-full ${geometry.icon}`}>
          {loading ? <Spinner size={geometry.spinner} /> : icon}
        </span>
      )}
      {/*
        With an icon, the spinner takes its place and the label stays at half, as Laper's;
        without one, the label keeps its space unseen under a centred spinner, so the width
        never changes.
      */}
      <span
        {...busy.label}
        className={`inline-flex items-center gap-[inherit] ${loading ? (icon ? 'opacity-50' : 'opacity-0') : ''}`}
      >
        {children}
      </span>
      {loading && !icon && (
        <span className="absolute inset-0 flex items-center justify-center">
          <Spinner size={geometry.spinner} />
        </span>
      )}
      {loading && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="shimmer-band absolute inset-0" />
        </span>
      )}
      {busy.status && <span className="sr-only" {...busy.status} />}
    </BaseButton>
  )
}

export type ButtonLinkProps = Omit<ContractLinkProps, 'variant'> & Look

/** A link in a Button's looks and sizes: an `<a>`, or the router's link drawn in its place (`render`). */
export function ButtonLink(props: ButtonLinkProps) {
  const { variant, size, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: drawLook({ variant, size }, false).className }, rest),
  })
}

/** A disabled click's shake, for Laper's SHAKE_DURATION. */
function useShake() {
  const [on, setOn] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  return {
    on,
    start() {
      clearTimeout(timer.current)
      setOn(true)
      timer.current = setTimeout(() => setOn(false), 500)
    },
  }
}
