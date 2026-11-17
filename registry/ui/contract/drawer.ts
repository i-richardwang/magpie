// What a drawer is in every style: Base UI's Drawer, a panel slid in over the page from one of
// its edges, holding a detail or a short task beside what was in view. Like a dialog it holds
// the keyboard's focus while it is open and leaves what is behind it inert, with its title, a
// close button named by `Labels.close`, and what the caller puts in it: a body, and a foot of
// the caller's own Buttons where it has actions. A swipe towards its edge asks to close it, as
// Escape, the close button and a press outside do. It is controlled: it is open while the app
// says so, and only asks to close.

/** Which edge of the screen it slides in from, and is swiped back towards. */
export type DrawerSide = 'left' | 'right'

export interface DrawerProps {
  /** Whether it is open. It is the app's to hold: the drawer never closes itself. */
  open: boolean
  /** Asks to open or close. Closing is asked once for each Escape, close button, press outside or swipe away. */
  onOpenChange: (open: boolean) => void
  /** Called once it has gone from the page, its closing movement done: the time to unmount it or drop what it showed. */
  onClosed?: () => void
  /** What it is called: its heading, and the name a screen reader gives it. */
  title: React.ReactNode
  /** A line under the title on what it is for, read out with its name. */
  description?: React.ReactNode
  /** `right` unless given. */
  side?: DrawerSide
  /** What it holds, under the title: a DrawerBody, and a DrawerFooter where it has actions. */
  children: React.ReactNode
}

/** What a drawer shows, under its title, which scrolls when it outgrows the screen's height. */
export interface DrawerBodyProps {
  children: React.ReactNode
}

/**
 * A drawer's foot, kept in view under its body while that scrolls: the caller's own Buttons,
 * at most one of them `primary`. A form in the body is submitted from here by a Button's
 * `type="submit"` and `form`, naming the form's `id`.
 */
export interface DrawerFooterProps {
  children: React.ReactNode
}
