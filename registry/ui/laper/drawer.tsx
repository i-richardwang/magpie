import type { DrawerProps } from '../contract/drawer'
import { EdgePanel, OverlayBody, OverlayFooter } from './overlay'

/**
 * Where the panel stands: over the bottom edge of the screen as a sheet floats by its side,
 * 24px clear of the bottom and the sides and of a phone's home bar, its 24px corners all round.
 * It is 768px wide at most, in the middle, and as tall as what it holds up to 56px from the
 * top, where a sheet starts, under where the app's header ends. It rises from below the screen
 * and follows a swipe by `--drawer-swipe-movement-y`.
 */
const DRAWER_PLACE =
  'inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+1.5rem)] mx-auto max-h-[calc(100dvh-3.5rem-1.5rem-env(safe-area-inset-bottom))] max-w-3xl translate-y-[var(--drawer-swipe-movement-y,0px)] starting:translate-y-[calc(100%+1.5rem)] data-ending-style:translate-y-[calc(100%+1.5rem)]'

/**
 * A panel risen from the bottom of the screen, holding a detail or a short task: a sheet's
 * panel (EdgePanel), with a dialog's title, its round close button in the corner, a body
 * that scrolls under the title (DrawerBody), and a foot that stays in view (DrawerFooter). It
 * is swiped down.
 */
export function Drawer(props: DrawerProps) {
  return <EdgePanel {...props} edge="down" className={DRAWER_PLACE} />
}

/** What a drawer holds, under its title: the card's body (OverlayBody), scrolling once the drawer has risen as high as it goes. */
export const DrawerBody = OverlayBody

/** A drawer's foot, its card's own (OverlayFooter). */
export const DrawerFooter = OverlayFooter
