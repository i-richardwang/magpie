// What opens from a control, as Laper's selects and menus are (recipes/popup.css): the class
// names the selects, the menu and the popover share, each adding its own width.

/** The positioner's place: over dialogs, 4px off its trigger (sideOffset), as Laper's are. */
export const POPUP_LAYER = 'z-(--layer-modal) outline-none'
export const POPUP_OFFSET = 4

/** The card's surface: 12px type on 12px corners, never wider than the window leaves it. */
export const POPUP_SURFACE = 'popup max-w-(--available-width) rounded-xl text-caption'
/** The card of a list (options, actions, results): the surface, inset 6px. */
export const POPUP_CARD = `${POPUP_SURFACE} p-1.5`
/** What heads a card edge to edge, a line under it (a search's row): the card's padding undone over it. */
export const POPUP_HEAD = '-mx-1.5 -mt-1.5 mb-1.5 border-b border-line-soft'

/** A list of options in the card, scrolling past 320px or the room the window leaves. */
export const OPTION_LIST = 'max-h-[min(var(--available-height),20rem)] scroll-py-1.5 overflow-y-auto'

/**
 * An option's row, clear on its right of the check that marks the chosen one (OPTION_CHECK),
 * drawn by the popup-item recipe its owner names: a select's lit in the hover grey.
 */
export const OPTION = 'relative flex items-center py-2 pr-8 pl-2'
export const OPTION_CHECK = 'absolute right-2 flex text-ink'
/** Where an option's check would be, the chevron of one that opens what lies in it. */
export const OPTION_OPENS = 'absolute right-2 flex text-ink-3'

/** A chevron that turns over as its popup opens, as Laper's dropdown select's does. */
export const TURNING = 'transition-transform duration-(--duration-quick) ease-standard group-data-popup-open:rotate-180'
