import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, use, useCallback, useState } from 'react'

import type { TooltipProps } from '../contract/tooltip'
import {
  useDestroyOnLostTrigger,
  useMarkPositionerAtOrigin,
  usePopupHandleStore,
  useRepopOnFarSwitch,
} from './popup-handle'

// A short label, drawn by styles/wren/components/tooltip.css: a small card on the raised
// surface, 6px off what it describes, that rises from that side on a spring as it opens and
// sinks back faster as it goes. Inside a TooltipGroup the tooltips share one card, which glides
// from one to the next.

/** How long the pointer rests before it opens, and lingers after leaving before it goes. */
const OPEN_DELAY = 400
const CLOSE_DELAY = 100

/** What a tooltip in a group hands the card they share: its words, and the side to show them on. */
type Shown = Pick<TooltipProps, 'content' | 'side'>

type GroupHandle = ReturnType<typeof BaseTooltip.createHandle<Shown>>

const GROUP = createContext<GroupHandle | null>(null)

/**
 * The element it describes is Base UI's trigger, drawn as that element (`render`), so it keeps
 * its own role, name and behaviour and gains only what opens the tooltip. A tooltip opened
 * within a moment of another closing skips the wait, where a Base UI Tooltip.Provider is
 * around them. In a TooltipGroup, it is one more trigger of the group's card.
 */
export function Tooltip(props: TooltipProps) {
  const { content, side = 'top', children } = props
  const group = use(GROUP)
  if (group) {
    return (
      <BaseTooltip.Trigger
        handle={group}
        payload={{ content, side }}
        delay={OPEN_DELAY}
        closeDelay={CLOSE_DELAY}
        render={children}
      />
    )
  }
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger delay={OPEN_DELAY} closeDelay={CLOSE_DELAY} render={children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner side={side} sideOffset={6} className="wren-tooltip-positioner">
          <BaseTooltip.Popup className="wren-tooltip">
            <div className="wren-tooltip-content">{content}</div>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

/**
 * One card for every Tooltip inside, for controls that stand together, as a toolbar's do. Once
 * it is open, moving to a neighbour shows that one's words without the wait: the card glides
 * there on a spring, its box growing or shrinking to the new words while the old and the new
 * crossfade, each leaving towards where the pointer came from. Across more than 280px it pops
 * up afresh at the new trigger instead. If the trigger it is shown for leaves the page or is
 * hidden, the card is made anew, so it never stays behind over nothing; and while it has no
 * anchor, at the viewport's corner, it is kept out of sight.
 */
export function TooltipGroup({ children }: { children: React.ReactNode }) {
  const [{ handle, key }, setHandle] = useState(() => ({ handle: BaseTooltip.createHandle<Shown>(), key: 0 }))
  const destroy = useCallback(() => {
    setHandle(({ key }) => ({ handle: BaseTooltip.createHandle<Shown>(), key: key + 1 }))
  }, [])
  const store = usePopupHandleStore(handle)
  useDestroyOnLostTrigger(store, destroy)
  useMarkPositionerAtOrigin(store)
  const repop = useRepopOnFarSwitch(store) || undefined
  return (
    <GROUP value={handle}>
      {/* The triggers stand outside Root: a new handle remounts Root, and they must outlive it. */}
      {children}
      <BaseTooltip.Root handle={handle} key={key}>
        {({ payload }) =>
          payload && (
            <BaseTooltip.Portal>
              <BaseTooltip.Positioner
                side={payload.side ?? 'top'}
                sideOffset={6}
                data-repop={repop}
                className="wren-tooltip-positioner wren-tooltip-positioner-glide"
              >
                <BaseTooltip.Popup data-repop={repop} className="wren-tooltip wren-tooltip-glide">
                  <BaseTooltip.Viewport data-repop={repop} className="wren-tooltip-content wren-tooltip-viewport">
                    {payload.content}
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
