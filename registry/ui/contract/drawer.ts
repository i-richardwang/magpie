import type { OverlayBodyProps, OverlayFooterProps, OverlayProps } from './overlay'

// What a drawer is in every style: Base UI's Drawer, a panel risen from the bottom edge of the
// screen over the page, holding a detail or a short task, as a phone's own sheets do. It is as
// tall as what it holds, up to a height that leaves the top of the screen in view, and its body
// scrolls beyond that. Like a dialog it holds the keyboard's focus while it is open and leaves
// what is behind it inert, with its title, a close button named by `Labels.close`, and what the
// caller puts in it: a body, and a foot of the caller's own Buttons where it has actions. A
// swipe down asks to close it, as Escape, the close button and a press outside do, unless it
// is busy. It is controlled, as every overlay is (`overlay.ts`).

/** A drawer: a title over a DrawerBody, and a DrawerFooter where it has actions. */
export type DrawerProps = OverlayProps

/**
 * What a drawer shows, under its title, which scrolls once the drawer has risen as high as it
 * goes. A swipe down that starts in it scrolls it back to its top first, and only then moves
 * the drawer.
 */
export type DrawerBodyProps = OverlayBodyProps

/** A drawer's foot, under its body: the caller's own Buttons. */
export type DrawerFooterProps = OverlayFooterProps

declare module './components' {
  interface Contract {
    Drawer: DrawerProps
    DrawerBody: DrawerBodyProps
    DrawerFooter: DrawerFooterProps
  }
}
