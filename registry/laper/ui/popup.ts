// What opens from a control, as Laper's selects and menus are (recipes/popup.css): the class
// names Select, SearchSelect and Menu share, each adding its own width.

/** The positioner's place: over dialogs, 4px off its trigger (sideOffset), as Laper's are. */
export const POPUP_LAYER = 'z-(--layer-modal) outline-none'
export const POPUP_OFFSET = 4

/** The card: 12px type on 12px corners, inset 6px, never wider than the window leaves it. */
export const POPUP_CARD = 'popup max-w-(--available-width) rounded-xl p-1.5 text-caption'

/** A list of options in the card, scrolling past 320px or the room the window leaves. */
export const OPTION_LIST = 'max-h-[min(var(--available-height),20rem)] scroll-py-1.5 overflow-y-auto'

/** An option, clear on its right of the check that marks the chosen one (OPTION_CHECK). */
export const OPTION = 'popup-item relative flex items-center py-2 pr-8 pl-2'
export const OPTION_CHECK = 'absolute right-2 flex text-ink'
