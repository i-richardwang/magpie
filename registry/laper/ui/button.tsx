import { Button as BaseButton } from '@base-ui/react/button'
import type { LinkComponentProps } from '@tanstack/react-router'
import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'

import { Spinner } from './spinner'

// Buttons, as Laper's (its Pt): a pill in the looks and sizes the pages use. The brand's green
// is kept for the one action a screen leads to. Only the filled looks (primary, danger) grow
// under the pointer and give under a press (press); the edged, the ghost and the header pill
// stay still, as Laper's do.

const VARIANTS = {
  /** The one action a screen leads to, in the brand's green. At most one in view. */
  primary: 'emphasis press cursor-pointer',
  secondary: 'cursor-pointer border border-line bg-page text-ink shadow-sm not-data-disabled:hover:bg-hover',
  /** For actions repeated on every row, which would crowd the card if each stood out. */
  ghost: 'cursor-pointer text-ink not-data-disabled:hover:bg-hover',
  /** Only for an action that cannot be undone: filled in Laper's destructive red. */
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
const SIZES = {
  /** In rows and the foot of a dialog (Laper's small). */
  sm: { box: 'h-7 gap-1.5 text-caption', pad: 'px-3', padIcon: 'pl-2.5 pr-3.5', icon: 'size-3.5', spinner: 14 },
  /** In a page's or a section's header, and a form's Save (Laper's medium). */
  md: { box: 'h-8 gap-2 text-body', pad: 'px-4', padIcon: 'pl-3 pr-5', icon: 'size-4', spinner: 16 },
  /** In a form that has the screen to itself, the login (Laper's large). */
  lg: {
    box: 'h-9 gap-2 text-body xl:h-10',
    pad: 'px-4 xl:px-5',
    padIcon: 'pl-3.5 pr-5 xl:pl-4 xl:pr-6',
    icon: 'size-4 xl:size-4.5',
    spinner: 16,
  },
} satisfies Record<string, Geometry>

/** The edged look, for a control drawn as a button that opens something: the colour picker. */
export const EDGED_BUTTON = VARIANTS.secondary

/** A header pill's own geometry (Laper's credits and Desktop pills, which are not its Pt): one size, the icon kept in the even padding. */
const PILL: Geometry = { box: 'h-8 gap-1.5 text-caption', pad: 'px-3', padIcon: 'px-3', icon: 'size-4', spinner: 16 }

/** A header pill's box, look and motion, for a control drawn as one: the pill select. */
export const PILL_BUTTON = `${PILL.box} ${PILL.pad} rounded-full font-medium button-motion ${VARIANTS.pill}`

/** How a button looks, whether it acts (Button) or takes the viewer elsewhere (ButtonLink). */
interface ButtonLook {
  variant?: keyof typeof VARIANTS
  /** A header pill has one size of its own, so size is ignored for it. */
  size?: keyof typeof SIZES
}

/** A look's geometry, and the classes that draw it, padded for a leading icon or not. */
function drawLook({ variant = 'secondary', size = 'md' }: ButtonLook, withIcon: boolean) {
  const geometry = variant === 'pill' ? PILL : SIZES[size]
  const className = `relative inline-flex shrink-0 items-center justify-center rounded-full font-medium whitespace-nowrap button-motion select-none ${geometry.box} ${withIcon ? geometry.padIcon : geometry.pad} ${VARIANTS[variant]}`
  return { geometry, className }
}

export type ButtonProps = React.ComponentProps<'button'> &
  ButtonLook & {
    /** The leading icon, sized and padded for the button's size as Laper's are; while loading, the spinner takes its place. */
    icon?: React.ReactNode
    /** Shows a spinner and blocks further clicks, keeping the button's width (D8). */
    loading?: boolean
  }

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
  const refused = disabled && !loading
  return (
    // A disabled button stays where focus and the pointer can reach it, as Laper's does (it
    // never sets `disabled`): it does nothing, shows the not-allowed cursor, and shakes when
    // clicked. It fades to 60% too (D12); a loading one keeps its colours.
    <BaseButton
      type="button"
      {...rest}
      disabled={disabled || loading}
      focusableWhenDisabled
      aria-busy={loading}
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
      <span className={`inline-flex items-center gap-[inherit] ${loading ? (icon ? 'opacity-50' : 'opacity-0') : ''}`}>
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
    </BaseButton>
  )
}

/**
 * A link drawn as a Button, for an action that takes the viewer to another page: the same
 * looks and sizes, and none of a button's states for work under way, as a link starts none.
 */
export function ButtonLink(
  props: Omit<LinkComponentProps<'a'>, 'className' | 'children'> & ButtonLook & { children: React.ReactNode },
) {
  const { variant, size, children, ...link } = props
  return (
    <Link {...link} className={drawLook({ variant, size }, false).className}>
      {children}
    </Link>
  )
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
