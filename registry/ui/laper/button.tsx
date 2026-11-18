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
import { hasContent } from '../contract/content'
import { Spinner } from './spinner'

// Buttons, as Laper's (its Pt): Laper's squircle in the looks and sizes the pages use. The
// brand's green is kept for the one action a screen leads to. Only the filled looks (primary,
// danger) grow under the pointer and give under a press (press); the edged, the ghost and the
// header pill stay still, as Laper's do.

/** The contract's looks, and one of Laper's own: the pill of a page's header. */
type Variant = ButtonVariant | 'pill'

const VARIANTS: Record<Variant, string> = {
  /** In the brand's green. */
  primary: 'emphasis press cursor-pointer',
  /** Held in the hover grey while the popup it opens is open, as Laper's popover triggers are. */
  secondary:
    'cursor-pointer border border-line bg-page text-ink shadow-sm not-data-disabled:hover:bg-hover data-popup-open:bg-hover',
  ghost: 'cursor-pointer text-ink not-data-disabled:hover:bg-hover data-popup-open:bg-hover',
  /** Filled in Laper's destructive red. */
  danger: 'emphasis emphasis-danger press cursor-pointer',
  /** In a page's header, as Laper's are: the pill recipe, and the arrow kept over it. */
  pill: 'pill',
}

interface Geometry {
  box: string
  pad: string
  padIcon: string
  padAlone: string
  icon: string
  spinner: number
  room: string
  shift: string
}

/**
 * Laper's sizes: the box, its padding without an icon, with a leading one and with an icon
 * alone, the icon's size, the spinner's in pixels, and, for words with no icon while loading,
 * the room the spinner and its gap take before them (drawn into the padding) and how far the
 * two move over, half that, to stay centred.
 */
const SIZES: Record<ButtonSize, Geometry> = {
  /** Laper's small. */
  sm: {
    box: 'h-7 gap-1.5 text-caption',
    pad: 'px-3',
    padIcon: 'pl-2.5 pr-3.5',
    padAlone: 'px-2.5',
    icon: 'size-3.5',
    spinner: 14,
    room: '-ml-5',
    shift: 'translate-x-2.5',
  },
  /** Laper's medium. */
  md: {
    box: 'h-8 gap-2 text-body',
    pad: 'px-4',
    padIcon: 'pl-3 pr-5',
    padAlone: 'px-3',
    icon: 'size-4',
    spinner: 16,
    room: '-ml-6',
    shift: 'translate-x-3',
  },
  /** Laper's large. */
  lg: {
    box: 'h-9 gap-2 text-body xl:h-10',
    pad: 'px-4 xl:px-5',
    padIcon: 'pl-3.5 pr-5 xl:pl-4 xl:pr-6',
    padAlone: 'px-3.5 xl:px-4',
    icon: 'size-4 xl:size-4.5',
    spinner: 18,
    room: '-ml-6.5',
    shift: 'translate-x-3.25',
  },
}

/** The edged look, for a control drawn as a button that opens something: the colour picker. */
export const EDGED_BUTTON = VARIANTS.secondary

/** A header pill's own geometry (Laper's credits and Desktop pills, which are not its Pt): one size, the icon kept in the even padding. */
const PILL: Geometry = {
  box: 'h-8 gap-1.5 text-caption',
  pad: 'px-3',
  padIcon: 'px-3',
  padAlone: 'px-3',
  icon: 'size-4',
  spinner: 16,
  room: '-ml-5.5',
  shift: 'translate-x-2.75',
}

/** A header pill's box, look and motion, for a control drawn as one: the pill select. */
export const PILL_BUTTON = `${PILL.box} ${PILL.pad} rounded-full font-medium button-motion ${VARIANTS.pill}`

/** The contract's looks in their sizes, or Laper's header pill, which has one size of its own. */
type Look = { variant?: ButtonVariant | undefined; size?: ButtonSize | undefined } | { variant: 'pill'; size?: never }

/** What a button holds, which sets its padding: words alone, an icon before them, or an icon alone. */
type Content = 'words' | 'icon' | 'alone'

/** A look's geometry, and the classes that draw it, padded for what it holds. */
function drawLook(look: Look, content: Content) {
  const variant = look.variant ?? 'secondary'
  const geometry = look.variant === 'pill' ? PILL : SIZES[look.size ?? 'md']
  const pad = { words: geometry.pad, icon: geometry.padIcon, alone: geometry.padAlone }[content]
  const shape = variant === 'pill' ? 'rounded-full' : 'squircle'
  const className = `relative inline-flex shrink-0 items-center justify-center ${shape} font-medium whitespace-nowrap button-motion select-none ${geometry.box} ${pad} ${VARIANTS[variant]}`
  return { geometry, className }
}

export type ButtonProps = Omit<ContractProps, 'variant' | 'size'> & Look

/**
 * The icon is sized and padded for the button's size as Laper's are, an icon alone in even
 * padding with no room kept for words. Loading, as Laper's: the spinner stands in the icon's
 * place (before the words where there is no icon), the words at half, a faint band sweeping
 * across; the button keeps its width (D8), the spinner and words taking the padding's room.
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
  const words = hasContent(children)
  const content: Content = icon ? (words ? 'icon' : 'alone') : 'words'
  const { geometry, className: looks } = drawLook(props, content)
  const shaking = useShake()
  const busy = useBusyName(loading, rest)
  const looksDisabled = disabled && !loading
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
        if (looksDisabled) shaking.start()
        onClickCapture?.(event)
      }}
      className={`${looks} data-disabled:cursor-not-allowed ${looksDisabled ? 'opacity-60' : ''} ${shaking.on ? 'animate-shake' : ''} ${className}`}
    >
      {icon && (
        <span className={`flex shrink-0 items-center justify-center [&>svg]:size-full ${geometry.icon}`}>
          {loading ? <Spinner size={geometry.spinner} /> : icon}
        </span>
      )}
      {words && (
        <span
          {...busy.label}
          className={`inline-flex items-center gap-[inherit] ${loading && !icon ? geometry.shift : ''}`}
        >
          {loading && !icon && (
            <span className={`flex ${geometry.room}`}>
              <Spinner size={geometry.spinner} />
            </span>
          )}
          <span className={`inline-flex items-center gap-[inherit] ${loading ? 'opacity-50' : ''}`}>{children}</span>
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

export type ButtonLinkProps = Omit<ContractLinkProps, 'variant' | 'size'> & Look

/** A link in a Button's looks and sizes: an `<a>`, or the router's link drawn in its place (`render`). */
export function ButtonLink(props: ButtonLinkProps) {
  const { variant, size, render, ...rest } = props
  return useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: drawLook(props, 'words').className }, rest),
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
