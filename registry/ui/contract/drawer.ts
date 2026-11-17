// What a drawer is in every style: Base UI's Drawer, a panel risen from the bottom edge of the
// screen over the page, holding a detail or a short task, as a phone's own sheets do. It is as
// tall as what it holds, up to a height that leaves the top of the screen in view, and its body
// scrolls beyond that. Like a dialog it holds the keyboard's focus while it is open and leaves
// what is behind it inert, with its title, a close button named by `Labels.close`, and what the
// caller puts in it: a body, and a foot of the caller's own Buttons where it has actions. A
// swipe down asks to close it, as Escape, the close button and a press outside do, unless it
// is busy. It is controlled: it is open while the app says so, and only asks to close.

export interface DrawerProps {
  /** Whether it is open. It is the app's to hold: the drawer never closes itself. */
  open: boolean
  /** Asks to open or close. Closing is asked once for each Escape, close button, press outside or swipe down. */
  onOpenChange: (open: boolean) => void
  /** Called once it has gone from the page, its closing movement done: the time to unmount it or drop what it showed. */
  onClosed?: () => void
  /** What it is called: its heading, and the name a screen reader gives it. */
  title: React.ReactNode
  /** A line under the title on what it is for, read out with its name. */
  description?: React.ReactNode
  /** Work it started is under way: nothing that closes it asks to, a swipe included, until the app says the work is done. */
  busy?: boolean
  /**
   * A press outside does not ask to close, so drafts typed into it are not lost to a stray
   * press; Escape, the close button and a swipe still do. Each style may show that the press
   * was refused.
   */
  disablePointerDismissal?: boolean
  /** What it holds, under the title: a DrawerBody, and a DrawerFooter where it has actions. */
  children: React.ReactNode
}

/**
 * What a drawer shows, under its title, which scrolls once the drawer has risen as high as it
 * goes. While there is more to scroll to, the keyboard reaches it, with the focus ring, so the
 * arrow keys scroll it; while there is not, Tab passes it by. A swipe down that starts in it
 * scrolls it back to its top first, and only then moves the drawer.
 */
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
