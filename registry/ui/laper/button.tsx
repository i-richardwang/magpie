import { Button as BaseButton } from '@base-ui/react/button'
import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import { createContext, use, useState } from 'react'

import { useBusyName } from '../contract/busy'
import type {
  ButtonSize,
  ButtonVariant,
  ButtonLinkProps as ContractLinkProps,
  ButtonProps as ContractProps,
} from '../contract/button'
import { hasContent } from '../contract/content'
import { SpinnerArc } from './spinner'

// Buttons, as Laper's (its Pt): Laper's squircle in the looks and sizes the pages use. The
// brand's green is kept for the one action a screen leads to. Only the filled looks (primary,
// danger) grow under the pointer and give under a press (press); the edged, the ghost and the
// header pill stay still, as Laper's do.

/** The contract's looks, and two of Laper's own: the pill of a page's header, and a notice's link. */
type Variant = ButtonVariant | 'pill' | 'link'

const VARIANTS: Record<Variant, string> = {
  /** In the brand's green. */
  primary: 'emphasis press cursor-pointer',
  /** Held in the hover grey while the popup it opens is open, as Laper's popover triggers are. */
  secondary:
    'cursor-pointer border border-line bg-page text-ink shadow-sm not-data-disabled:hover:bg-hover data-popup-open:bg-hover',
  ghost: 'cursor-pointer text-ink not-data-disabled:hover:bg-hover data-popup-open:bg-hover',
  /** Filled in Laper's destructive red. */
  danger: 'emphasis emphasis-danger press cursor-pointer',
  /** In a page's header, as Laper's are: the pill recipe, the arrow kept over it, held darker while its popup is open. */
  pill: 'pill data-popup-open:bg-selected',
  /** A notice's way forward as words (Laper's hint link): semibold, underlined, in the notice's ink, fading a little under the pointer. */
  link: 'cursor-pointer font-semibold text-(--notice-ink) underline underline-offset-2 transition-opacity duration-(--duration-fast) ease-standard not-data-disabled:hover:opacity-80',
}

/**
 * How a notice draws an action of its own, as Laper's hints draw their way forward: `fill`, a
 * filled button in the notice's colour (the --emphasis the notice sets), or `link`, its
 * underlined words. A danger button stays the destructive red.
 */
export const NoticeAction = createContext<'fill' | 'link' | null>(null)

function inNotice(variant: ButtonVariant | undefined, drawn: 'fill' | 'link'): Variant {
  if (variant === 'danger') return 'danger'
  return drawn === 'fill' ? 'primary' : 'link'
}

interface Geometry {
  box: string
  pad: string
  padIcon: string
  padAlone: string
  icon: string
  spinner: number
}

/**
 * Laper's sizes: the box (its height its own, so one its caller gives wins), its padding without
 * an icon, with a leading one and with an icon alone, the icon's size, and the spinner's in
 * pixels (its ES), where there is no icon for it to stand in place of.
 */
const SIZES: Record<ButtonSize, Geometry> = {
  /** Laper's small. */
  sm: {
    box: 'own:h-7 gap-1.5 text-caption',
    pad: 'px-3',
    padIcon: 'pl-2.5 pr-3.5',
    padAlone: 'px-2.5',
    icon: 'size-3.5',
    spinner: 14,
  },
  /** Laper's medium. */
  md: {
    box: 'own:h-8 gap-2 text-body',
    pad: 'px-4',
    padIcon: 'pl-3 pr-5',
    padAlone: 'px-3',
    icon: 'size-4',
    spinner: 16,
  },
  /** Laper's large. */
  lg: {
    box: 'own:h-9 gap-2 text-body own:xl:h-10',
    pad: 'px-4 xl:px-5',
    padIcon: 'pl-3.5 pr-5 xl:pl-4 xl:pr-6',
    padAlone: 'px-3.5 xl:px-4',
    icon: 'size-4 xl:size-4.5',
    spinner: 18,
  },
}

/** The edged look, for a control drawn as a button that opens something: the colour picker. */
export const EDGED_BUTTON = VARIANTS.secondary

/** A header pill's own geometry (Laper's credits and Desktop pills, which are not its Pt): one size, the icon kept in the even padding. */
const PILL: Geometry = {
  box: 'own:h-8 gap-1.5 text-caption',
  pad: 'px-3',
  padIcon: 'px-3',
  padAlone: 'px-3',
  icon: 'size-4',
  spinner: 16,
}

/** The contract's looks in their sizes, or Laper's header pill, which has one size of its own. */
type Look = { variant?: ButtonVariant | undefined; size?: ButtonSize | undefined } | { variant: 'pill'; size?: never }

/** A look as it is drawn, a notice's link among them. */
type Drawn = { variant?: Variant | undefined; size?: ButtonSize | undefined }

/** What a button holds, which sets its padding: words alone, an icon before them, or an icon alone. */
type Content = 'words' | 'icon' | 'alone'

/**
 * A look's geometry, and the classes that draw its face: its shape, weight, motion, box,
 * padding for what it holds, and colours.
 */
function faceOf(look: Drawn, content: Content) {
  const variant = look.variant ?? 'secondary'
  const geometry = look.variant === 'pill' ? PILL : SIZES[look.size ?? 'md']
  const pad =
    variant === 'link' ? 'px-1' : { words: geometry.pad, icon: geometry.padIcon, alone: geometry.padAlone }[content]
  const shape = variant === 'pill' ? 'rounded-full' : 'squircle'
  // A link's words fade under the pointer by their own transition (VARIANTS.link).
  const [weight, motion] = variant === 'link' ? ['', ''] : ['font-medium', 'button-motion']
  return { geometry, className: `${shape} ${weight} ${motion} ${geometry.box} ${pad} ${VARIANTS[variant]}` }
}

/** A look's geometry, and the classes that draw it: its face, what it holds in a row on one line. */
function drawLook(look: Drawn, content: Content) {
  const { geometry, className } = faceOf(look, content)
  return {
    geometry,
    className: `relative inline-flex shrink-0 items-center justify-center whitespace-nowrap select-none ${className}`,
  }
}

/** A header pill's face, for a control laid out by its owner: the pill select's, a pill trigger's. */
export const PILL_BUTTON = faceOf({ variant: 'pill' }, 'words').className

export type ButtonProps = Omit<ContractProps, 'variant' | 'size'> & Look

/**
 * The icon is sized and padded for the button's size as Laper's are, an icon alone in even
 * padding with no room kept for words. Loading, as Laper's (its ButtonContent): the arc stands
 * in the icon's slot, drawn at the icon's size, so a button with an icon keeps its size (D120);
 * where there is none, it stands before the words at its own, widening the button by itself
 * and the gap. The words at half; a faint band sweeping across beneath them.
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
    onAnimationEnd,
    ...rest
  } = props
  const words = hasContent(children)
  const content: Content = icon ? (words ? 'icon' : 'alone') : 'words'
  const notice = use(NoticeAction)
  const look: Drawn = notice && variant !== 'pill' ? { variant: inNotice(variant, notice), size } : props
  const { geometry, className: looks } = drawLook(look, content)
  // Laper's shake for a disabled button clicked (its SHAKE_DURATION), held until it has run.
  const [shaking, setShaking] = useState(false)
  const busy = useBusyName(loading, rest)
  const looksDisabled = disabled && !loading
  return (
    // A disabled button stays where focus and the pointer can reach it, as Laper's does (it
    // never sets `disabled`): it does nothing, shows the not-allowed cursor, and shakes when
    // clicked. It fades to 60% too (D12); a loading one keeps its colours.
    <BaseButton
      {...rest}
      {...busy.button}
      disabled={disabled || loading}
      focusableWhenDisabled
      onClickCapture={(event) => {
        if (looksDisabled) setShaking(true)
        onClickCapture?.(event)
      }}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) setShaking(false)
        onAnimationEnd?.(event)
      }}
      className={`${looks} data-disabled:cursor-not-allowed ${looksDisabled ? 'opacity-60' : ''} ${shaking ? 'animate-shake' : ''} ${className}`}
    >
      {loading && (
        <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]">
          <span className="shimmer-band absolute inset-0" />
        </span>
      )}
      {icon ? (
        <span className={`relative flex shrink-0 items-center justify-center [&>svg]:size-full ${geometry.icon}`}>
          {loading ? <SpinnerArc /> : icon}
        </span>
      ) : (
        loading && (
          <span className="relative flex shrink-0 items-center justify-center">
            <SpinnerArc size={geometry.spinner} />
          </span>
        )
      )}
      {words && (
        <span
          {...busy.label}
          className={`relative inline-flex items-center gap-[inherit] ${loading ? 'opacity-50' : ''}`}
        >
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
    props: mergeProps<'a'>({ className: drawLook(props, 'words').className }, rest),
  })
}
