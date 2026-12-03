import type { ContextMenu } from '@base-ui/react/context-menu'
import type { BaseUIEvent } from '@base-ui/react/types'
import { useRef, useState } from 'react'

import { typedAt } from './kbd'
import { usePopupParts } from './overlay'
import { composing } from './typing'

// The actions on a thing, opened where the pointer is, in every style: Base UI's ContextMenu,
// which a style dresses. A right click on the area it covers (a long press on a touch screen)
// opens it at the pointer, and Shift+F10 or the ContextMenu key opens it at what has the focus
// there; the area is laid out as if the menu were not there, so it covers a card or a row as it
// stands. Its rows are a Menu's (MenuItem, MenuLink, MenuSeparator, and what a style adds to a
// Menu), as Base UI's ContextMenu is made of its Menu's parts, so a row does here what it does
// in a Menu: the arrow keys move through them, typing a row's first letters goes to it, Enter
// chooses, and choosing one or Escape closes the menu. While open it is modal: a press outside
// only closes it.
//
// It is a shortcut, never the only way to an action: nothing shows that a right click would
// open it, and a touch screen or a keyboard reaches it only where a reader knows it is there.
// So every action in it is also on a control in view: a Menu behind a "more" IconButton on the
// row or the card, or the page it opens. The app lays that button out; the menu adds none.

export interface ContextMenuProps {
  /** Its rows: MenuItem, MenuLink, MenuSeparator, and what the style's Menu adds. */
  menu: React.ReactNode
  /** The area a right click opens it over: a card, a row, laid out as it would be without it. */
  children: React.ReactNode
  /** A right click on the area or its keys open nothing of this, and the browser's own menu shows. */
  disabled?: boolean | undefined
  /** Whether it is open, where the app holds that; it opens and closes by itself unless given. */
  open?: boolean | undefined
  /** It was opened or closed, by a right click or its keys, a choice, Escape or a press outside: whether it is open now. */
  onOpenChange?: ContextMenu.Root.Props['onOpenChange'] | undefined
}

/**
 * Whether an event the area hears happened in it on the page, and not in a popup opened from
 * within it (a row's own Menu), which is drawn elsewhere but whose events React passes up to it.
 */
function inArea(event: React.SyntheticEvent) {
  return event.target instanceof Node && event.currentTarget.contains(event.target)
}

/** A right click or a touch the area hears: Base UI's own handler opens the menu on it only where it was made in the area. */
function onlyInArea(event: BaseUIEvent<React.SyntheticEvent>) {
  if (!inArea(event)) event.preventBaseUIHandler()
}

/** Whether a key asks for the context menu of what has the focus: the ContextMenu key, or Shift+F10. */
function asksForMenu(event: React.KeyboardEvent) {
  if (event.altKey || event.ctrlKey || event.metaKey) return false
  return event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)
}

/**
 * Where it stands when its keys opened it, by what had the focus as a Menu by its trigger: under
 * it, and turned above it where the window ends too soon, as Base UI places a dropdown. At the
 * pointer, Base UI slides a context menu along instead, which here would cover what had the focus.
 */
const BY_THE_FOCUS = { side: 'bottom', collisionAvoidance: { side: 'flip', fallbackAxisSide: 'none' } } as const

/** A row of the menu that can be chosen: an action, a link, a check or a choice, and not a disabled one. */
const ENABLED_ROW = '[role^="menuitem"]:not([aria-disabled="true"])'

/**
 * What a style gives Base UI's ContextMenu parts: `root` for the Root and `popup` for the Popup,
 * as every popup's (`usePopupParts`), `trigger` for the Trigger and `positioner` for the
 * Positioner, spread after the style's own placement.
 *
 * It answers only what happens in its area on the page (`inArea`): a right click, a long press
 * or a key in a popup opened from within it (a row's own Menu), whose events React passes up to
 * it, is that popup's, and the browser's.
 *
 * With the focus in the area, Shift+F10 or the ContextMenu key opens it, but not while a word is
 * composed, nor where keys are typed, which keeps the browser's own menu of edits. Base UI opens a
 * context menu on the `contextmenu` event alone, so the keys fire one at what has the focus, as
 * browsers on Windows and Linux do for them and on macOS do not, and hold back the browser's own;
 * where nothing takes it (the menu is disabled), the browser's own shows. With no pointer to
 * stand it by, it stands by what had the focus as a Menu stands by its trigger: under it, at its
 * start, or above it where the window ends too soon. And it opens as a Menu opened from its
 * trigger's keys does, its first row that can be chosen lit. Base UI lights a row as a Menu
 * opens only from keys its trigger heard, which a context menu's area is not, and lights the row
 * that has the focus: so the focus Base UI gives the opening menu goes on to that row. As it
 * closes, the focus goes back to what had it, or on to its neighbour where that has gone (a row
 * the menu's Delete removed).
 *
 * While it is open no other menu shows over it: a right click on it opens nothing more, nor does
 * the release of the ContextMenu key, which browsers on Windows answer with a `contextmenu` event
 * of their own, where the focus by then is.
 */
export function useContextMenuParts(onOpenChange?: ContextMenuProps['onOpenChange']) {
  /** What had the focus as the keys last opened it; none where the pointer did. */
  const [opener, setOpener] = useState<Element | null>(null)
  /** What has the focus while the event its keys fire is heard. */
  const asking = useRef<Element | null>(null)
  const { root, popup } = usePopupParts<ContextMenu.Root.ChangeEventDetails>((open, details) => {
    if (open) setOpener(asking.current)
    onOpenChange?.(open, details)
  })
  return {
    root,
    trigger: {
      onContextMenu: onlyInArea,
      onTouchStart: onlyInArea,
      onKeyDown: (event: React.KeyboardEvent) => {
        const at = event.target
        if (!(at instanceof Element) || !inArea(event) || !asksForMenu(event)) return
        if (event.repeat || event.defaultPrevented || composing(event) || typedAt(at)) return
        const box = at.getBoundingClientRect()
        const asked = new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: box.left + box.width / 2,
          clientY: box.top + box.height / 2,
        })
        asking.current = at
        at.dispatchEvent(asked)
        asking.current = null
        if (asked.defaultPrevented) event.preventDefault()
      },
    },
    positioner: opener ? { anchor: opener, ...BY_THE_FOCUS } : {},
    popup: {
      ...popup,
      onFocus: (event: React.FocusEvent<HTMLElement>) => {
        const menu = event.currentTarget
        if (opener && event.target === menu && !menu.contains(event.relatedTarget))
          menu.querySelector<HTMLElement>(ENABLED_ROW)?.focus()
      },
      onContextMenu: (event: React.MouseEvent) => event.preventDefault(),
    },
  }
}

declare module './components' {
  interface Contract {
    ContextMenu: ContextMenuProps
  }
}
