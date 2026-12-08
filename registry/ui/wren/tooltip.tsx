import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, use, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react'

import { keyShortcuts } from '../contract/kbd'
import { prefersReducedMotion } from '../contract/motion'
import type { Side } from '../contract/placement'
import type { TooltipProps } from '../contract/tooltip'
import { useTooltipParts } from '../contract/tooltip'
import { Kbd } from './kbd'

// A short label, drawn by styles/wren/components/tooltip.css: a small card on the raised
// surface, 6px off what it describes, that rises from that side on a spring as it opens and
// sinks back faster as it goes. Inside a TooltipGroup the tooltips share one card, which glides
// from one to the next. A shortcut follows the words in one cap. It opens on the pointer's rest
// or as the keys bring the focus there, not on a focus given back (D78).

/**
 * How long the pointer rests before it opens, and lingers after leaving before it goes. Each
 * trigger is given both (a Truncate's too), as Base UI takes the linger after leaving the card
 * from its trigger and not from a Tooltip.Provider.
 */
export const TOOLTIP_DELAYS = { delay: 400, closeDelay: 100 }

/** What a tooltip in a group hands the card they share: its words and shortcut, and the side to show them on. */
type Shown = Pick<TooltipProps, 'content' | 'keys'> & { side: NonNullable<TooltipProps['side']> }

type GroupHandle = ReturnType<typeof BaseTooltip.createHandle<Shown>>

const GROUP = createContext<GroupHandle | null>(null)

/**
 * The element it describes is Base UI's trigger, drawn as that element (`render`), so it keeps
 * its own role, name and behaviour and gains only what opens the tooltip. A tooltip opened
 * within a moment of another closing skips the wait, where a Base UI Tooltip.Provider is
 * around them. In a TooltipGroup, it is one more trigger of the group's card.
 */
export function Tooltip(props: TooltipProps) {
  const { content, side = 'top', keys, children } = props
  const group = use(GROUP)
  if (!group) return <SingleTooltip {...props} />
  return (
    <BaseTooltip.Trigger
      handle={group}
      payload={{ content, side, keys }}
      {...TOOLTIP_DELAYS}
      aria-keyshortcuts={keys && keyShortcuts(keys)}
      render={children}
    />
  )
}

/** A Tooltip outside a TooltipGroup: a Root and a card of its own. */
function SingleTooltip(props: TooltipProps) {
  const { content, side = 'top', keys, children } = props
  const { root } = useTooltipParts()
  return (
    <BaseTooltip.Root {...root}>
      <BaseTooltip.Trigger {...TOOLTIP_DELAYS} aria-keyshortcuts={keys && keyShortcuts(keys)} render={children} />
      <TooltipCard side={side}>
        <Words content={content} keys={keys} />
      </TooltipCard>
    </BaseTooltip.Root>
  )
}

/**
 * The card a tooltip shows, and a Truncate's words whole: what it says, on `side` of what it
 * describes, or of `anchor` where that is not all of it (the words cut in a row).
 */
export function TooltipCard(props: {
  side?: Side | undefined
  anchor?: BaseTooltip.Positioner.Props['anchor']
  children: React.ReactNode
}) {
  const { side = 'top', anchor, children } = props
  return (
    <BaseTooltip.Portal>
      <BaseTooltip.Positioner side={side} anchor={anchor} sideOffset={6} className="wren-tooltip-positioner">
        <BaseTooltip.Popup className="wren-tooltip">
          <div className="wren-tooltip-content">{children}</div>
        </BaseTooltip.Popup>
      </BaseTooltip.Positioner>
    </BaseTooltip.Portal>
  )
}

/** What the card says: the words, and the shortcut after them in one cap, 6px on. */
function Words({ content, keys }: Omit<Shown, 'side'>) {
  if (!keys) return content
  return (
    <span className="wren-tooltip-words">
      {content}
      <Kbd keys={keys} compact />
    </span>
  )
}

/** How far, in pixels, the card may glide from one trigger to the next before it pops up afresh instead. */
const FAR_SWITCH = 280

/** The short entrance the card plays where it pops up afresh, on its fade's curve. */
const REPOP_KEYFRAMES: Keyframe[] = [
  { opacity: 0, scale: 0.97 },
  { opacity: 1, scale: 1 },
]

function centreOf(element: Element) {
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

/**
 * One card for every Tooltip inside, for controls that stand together, as a toolbar's do. Once
 * it is open, moving to a neighbour shows that one's words without the wait: the card glides
 * there on a spring, its box growing or shrinking to the new words while the old and the new
 * crossfade, each leaving towards where the pointer came from. Across more than 280px it pops
 * up afresh at the new trigger instead. If the trigger it is shown for leaves the page or is
 * hidden, the card is made anew, so it never stays behind over nothing.
 */
export function TooltipGroup({ children }: { children: React.ReactNode }) {
  const [{ handle, key }, setHandle] = useState(() => ({ handle: BaseTooltip.createHandle<Shown>(), key: 0 }))
  /** The trigger the card is shown for, as Base UI reports it on each open and each move to another. */
  const [trigger, setTrigger] = useState<Element | null>(null)
  const destroy = () => {
    setTrigger(null)
    setHandle(({ key }) => ({ handle: BaseTooltip.createHandle<Shown>(), key: key + 1 }))
  }
  useDestroyOnLostTrigger(trigger, destroy)
  const popupRef = useRef<HTMLDivElement>(null)
  const repop = useRepopOnFarSwitch(trigger, popupRef) || undefined
  const { root } = useTooltipParts((open, { trigger }) => setTrigger(open ? (trigger ?? null) : null))
  return (
    <GROUP value={handle}>
      {/* The triggers stand outside Root: a new handle remounts Root, and they must outlive it. */}
      {children}
      <BaseTooltip.Root handle={handle} key={key} {...root}>
        {({ payload }) =>
          payload && (
            <BaseTooltip.Portal>
              <BaseTooltip.Positioner
                side={payload.side}
                sideOffset={6}
                data-repop={repop}
                className="wren-tooltip-positioner wren-tooltip-positioner-glide"
              >
                <BaseTooltip.Popup ref={popupRef} data-repop={repop} className="wren-tooltip wren-tooltip-glide">
                  <BaseTooltip.Viewport data-repop={repop} className="wren-tooltip-content wren-tooltip-viewport">
                    <Words content={payload.content} keys={payload.keys} />
                  </BaseTooltip.Viewport>
                </BaseTooltip.Popup>
              </BaseTooltip.Positioner>
            </BaseTooltip.Portal>
          )
        }
      </BaseTooltip.Root>
    </GROUP>
  )
}

/**
 * Calls `destroy` once the trigger leaves the document or is hidden, by a stylesheet as much as
 * by the document, so the card does not linger anchored to where the trigger was. Either takes
 * the trigger's box away, which its ResizeObserver reports.
 */
function useDestroyOnLostTrigger(trigger: Element | null, destroy: () => void) {
  const lost = useEffectEvent(destroy)
  useEffect(() => {
    if (!trigger) return
    const observer = new ResizeObserver(() => {
      if (!trigger.checkVisibility()) lost()
    })
    observer.observe(trigger)
    return () => observer.disconnect()
  }, [trigger])
}

/**
 * Whether the card has just moved to a trigger more than 280px from the last. Gliding that far
 * reads as a stray box crossing the page, so the move is made at once and the card plays a
 * short entrance at the new trigger (the `--duration-slow` token, on the card's fade curve).
 */
function useRepopOnFarSwitch(trigger: Element | null, popupRef: React.RefObject<HTMLElement | null>) {
  const last = useRef<{ x: number; y: number } | null>(null)
  const [repop, setRepop] = useState(false)

  useLayoutEffect(() => {
    const previous = last.current
    const centre = trigger ? centreOf(trigger) : null
    last.current = centre
    const far = Boolean(previous && centre && Math.hypot(centre.x - previous.x, centre.y - previous.y) > FAR_SWITCH)
    setRepop(far)
    const popup = popupRef.current
    if (far && popup && !prefersReducedMotion()) {
      const style = getComputedStyle(popup)
      popup.animate(REPOP_KEYFRAMES, {
        duration: Number.parseFloat(style.getPropertyValue('--duration-slow')),
        easing: style.getPropertyValue('--wren-tooltip-fade').trim(),
      })
    }
  }, [popupRef, trigger])

  return repop
}
