import { useCallback, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'

import { prefersLessMotion } from './transitions'

// For a popup shared by several triggers through a Base UI handle (a toolbar's one tooltip).
// The handle's typings leave out `store` and `subscribeStore`, which its detached triggers rely
// on: the handle points at an inert store until a Root attaches in an effect, so the store is
// read through a subscription, never captured once.

interface PopupStore {
  state: {
    activeTriggerElement?: Element | null
    open?: boolean
    popupElement?: HTMLElement | null
    positionerElement?: HTMLElement | null
  }
  useState: (key: string) => unknown
}

interface PopupHandle {
  store: PopupStore
  subscribeStore: (listener: () => void) => () => void
}

/** The store a handle points at now: its Root's once one is attached. */
export function usePopupHandleStore(handle: object): PopupStore {
  const typed = handle as PopupHandle
  const subscribe = useCallback((listener: () => void) => typed.subscribeStore(listener), [typed])
  const get = useCallback(() => typed.store, [typed])
  return useSyncExternalStore(subscribe, get, get)
}

/** Gone from the document, or under something with `display: none`. */
function isLost(element: Element | null | undefined) {
  if (!element?.isConnected) return true
  for (let node: Element | null = element; node; node = node.parentElement) {
    if (getComputedStyle(node).display === 'none') return true
  }
  return false
}

/**
 * Calls `destroy` once the open popup's trigger leaves the document or is hidden, so the popup
 * does not linger over nothing, anchored to where the trigger was. It looks every frame while
 * open, since a stylesheet can hide the trigger without touching the document.
 */
export function useDestroyOnLostTrigger(store: PopupStore, destroy: () => void) {
  const open = Boolean(store.useState('open'))
  useLayoutEffect(() => {
    if (!open) return
    let frame = 0
    const look = () => {
      if (isLost(store.state.activeTriggerElement)) {
        destroy()
        return
      }
      frame = requestAnimationFrame(look)
    }
    look()
    return () => cancelAnimationFrame(frame)
  }, [destroy, open, store])
}

/** How near the viewport's corner, in pixels, counts as at it. */
const ORIGIN_SLACK = 0.5

/**
 * Marks the positioner `data-zero-origin` while it sits at the viewport's top left corner,
 * where it lands for a frame when it has no anchor, so its sheet can keep it out of sight.
 */
export function useMarkPositionerAtOrigin(store: PopupStore) {
  const open = Boolean(store.useState('open'))
  const positioner = store.useState('positionerElement') as HTMLElement | null | undefined
  useLayoutEffect(() => {
    const current = () => store.state.positionerElement ?? positioner
    if (!open || !current()) return
    let frame = 0
    const look = () => {
      const node = current()
      if (!node) return
      const rect = node.getBoundingClientRect()
      if (Math.abs(rect.left) <= ORIGIN_SLACK && Math.abs(rect.top) <= ORIGIN_SLACK) node.dataset.zeroOrigin = 'true'
      else delete node.dataset.zeroOrigin
      frame = requestAnimationFrame(look)
    }
    look()
    return () => {
      cancelAnimationFrame(frame)
      const node = current()
      if (node) delete node.dataset.zeroOrigin
    }
  }, [open, positioner, store])
}

/** How far, in pixels, the popup may glide from one trigger to the next before it pops up afresh instead. */
const FAR_SWITCH = 280

const REPOP_KEYFRAMES: Keyframe[] = [
  { opacity: 0, scale: 0.97 },
  { opacity: 1, scale: 1 },
]

function centreOf(element: Element) {
  const rect = element.getBoundingClientRect()
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
}

/**
 * Whether the popup has just moved to a trigger more than 280px from the last. Gliding that
 * far reads as a stray box crossing the page, so the move is made at once and the popup plays
 * a short entrance at the new trigger (its sheet's `--duration-slow`, on its fade's curve).
 */
export function useRepopOnFarSwitch(store: PopupStore) {
  const trigger = (store.useState('activeTriggerElement') as Element | null | undefined) ?? null
  const open = Boolean(store.useState('open'))
  const popup = (store.useState('popupElement') as HTMLElement | null | undefined) ?? null
  const last = useRef<{ centre: { x: number; y: number } | null; element: Element | null }>({
    centre: null,
    element: null,
  })
  const [repop, setRepop] = useState(false)

  useLayoutEffect(() => {
    if (!open) {
      last.current = { centre: null, element: null }
      setRepop(false)
      return
    }
    const previous = last.current
    if (trigger === previous.element) return
    const centre = trigger ? centreOf(trigger) : null
    const far = Boolean(
      previous.element &&
        previous.centre &&
        centre &&
        Math.hypot(centre.x - previous.centre.x, centre.y - previous.centre.y) > FAR_SWITCH,
    )
    last.current = { centre, element: trigger }
    setRepop(far)
    if (far && popup && !prefersLessMotion()) {
      const style = getComputedStyle(popup)
      popup.animate?.(REPOP_KEYFRAMES, {
        duration: Number.parseFloat(style.getPropertyValue('--duration-slow')),
        easing: style.getPropertyValue('--wren-tooltip-fade').trim(),
      })
    }
  }, [open, popup, trigger])

  return repop
}
