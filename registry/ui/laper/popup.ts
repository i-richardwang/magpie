// What opens from a control, as Laper's selects and menus are (recipes/popup.css): the class
// names the popups share (the selects', the menus', the popover's, the pickers'), each adding
// its own width, and the chevron of a trigger that turns as its popup opens.

/** The positioner's place: over dialogs, 4px off its trigger (sideOffset), as Laper's are. */
export const POPUP_LAYER = 'z-(--layer-modal) outline-none'
export const POPUP_OFFSET = 4

/** The card's surface: 12px type on 12px corners, never wider than the window leaves it. */
export const POPUP_SURFACE = 'popup max-w-(--available-width) rounded-xl text-caption'
/** The card of a list (options, actions, results): the surface, inset 6px. */
export const POPUP_CARD = `${POPUP_SURFACE} p-1.5`

/** A chevron that turns over as its popup opens, as Laper's dropdown select's does. */
export const TURNING = 'transition-transform duration-(--duration-quick) ease-standard group-data-popup-open:rotate-180'
