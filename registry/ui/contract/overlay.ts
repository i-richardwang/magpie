// What a dialog, a confirm, a sheet and a drawer share in every style: each is a Base UI popup
// over the page that holds the keyboard's focus while it is open, and each is controlled: it is
// open while the app says so, only asks to close, and asks nothing while work it started is
// under way. The props here are theirs alike, and `overlayParts` and `dismissibleParts` turn
// them into what Base UI's parts take, so every style refuses a close, reports one and keeps the
// focus through a press outside the same way. The command palette is controlled as they are,
// with no work of its own to wait on.

/** Whether it is open, and what it says when it asks to close. */
export interface OverlayControl {
  /** Whether it is open. It is the app's to hold: it never closes itself. */
  open: boolean
  /** Asks to open or close: once for each Escape, close button, press outside or swipe away that would close it. */
  onOpenChange: (open: boolean) => void
  /** Called once it has gone from the page, its closing movement done: the time to unmount it or drop what it showed. */
  onClosed?: (() => void) | undefined
  /**
   * Work it started is under way: nothing that closes it asks to, a swipe included, until the
   * app says the work is done; a panel swiped away springs back.
   */
  busy?: boolean | undefined
}

/** What a dialog, a sheet and a drawer take alike: a panel with a title over what the caller puts in it. */
export interface OverlayProps extends OverlayControl {
  /** What it is called: its heading, and the name a screen reader gives it. */
  title: React.ReactNode
  /** A line under the title on what it is for, read out with its name. */
  description?: React.ReactNode | undefined
  /**
   * A press outside does not ask to close, so drafts typed into it are not lost to a stray
   * press; Escape, the close button and a swipe, where it has one, still do. Each style may
   * show that the press was refused.
   */
  disablePointerDismissal?: boolean | undefined
  /** What it holds, under the title: its body, and its footer where it has actions. */
  children: React.ReactNode
}

/**
 * What it shows, under its title, which scrolls when it outgrows the room it has. While there
 * is more to scroll to, the keyboard reaches it, with the focus ring, so the arrow keys scroll
 * it; while there is not, Tab passes it by.
 */
export interface OverlayBodyProps {
  children: React.ReactNode
}

/**
 * Its foot, kept in view under its body while that scrolls: the caller's own Buttons, at most
 * one of them `primary`. A form in the body is submitted from here by a Button's
 * `type="submit"` and `form`, naming the form's `id`.
 */
export interface OverlayFooterProps {
  children: React.ReactNode
}

/**
 * The parts of the Base UI component a dialog, a sheet or a drawer is drawn on (Dialog's, or
 * Drawer's) that a style's header draws them with: the title, the line under it, and the close
 * button.
 */
export interface OverlayHeaderParts {
  Title: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Description: React.ComponentType<{ className?: string | undefined; children?: React.ReactNode | undefined }>
  Close: React.ComponentType<{
    disabled?: boolean | undefined
    'aria-label'?: string | undefined
    className?: string | undefined
    render?: React.ReactElement | undefined
    children?: React.ReactNode | undefined
  }>
}

/**
 * Keeps the focus inside when a press outside lands on the layer round the panel: the browser
 * would move it to the page under the press, and Base UI, which keeps the focus inside while
 * the keyboard moves it, does not take it back from a press it refuses. A press that started
 * inside the panel and bubbled up is left alone.
 */
function keepFocus(event: React.MouseEvent) {
  if (event.target === event.currentTarget) event.preventDefault()
}

/**
 * What a style gives Base UI's parts for a confirm (AlertDialog) and the command palette, and
 * the base of `dismissibleParts`: `root` for the Root, `outside` for the layer a press outside
 * lands on (the viewport the panel is laid in, or the backdrop where there is none); the
 * palette takes `root` alone. A change asked while it is busy is cancelled, so Base UI keeps
 * it open as it was, and a panel swiped away springs back; any other is passed to the app.
 * Once it has closed and its movement has ended, the app hears `onClosed`.
 */
export function overlayParts({ open, onOpenChange, onClosed, busy = false }: OverlayControl) {
  return {
    root: {
      open,
      onOpenChange: (next: boolean, details: { cancel: () => void }) => {
        if (busy) details.cancel()
        else onOpenChange(next)
      },
      onOpenChangeComplete: (next: boolean) => {
        if (!next) onClosed?.()
      },
    },
    outside: { onMouseDown: keepFocus },
  }
}

/**
 * What a style gives Base UI's parts for a sheet or a drawer (a Dialog's, through
 * `useDialogParts`): `overlayParts`', with the Root told to refuse a press outside while it is
 * busy as well as where the caller asks.
 * A style reads `root.disablePointerDismissal` to show where a press outside would close it.
 */
export function dismissibleParts(props: OverlayControl & Pick<OverlayProps, 'disablePointerDismissal'>) {
  const { busy = false, disablePointerDismissal = false } = props
  const { root, outside } = overlayParts(props)
  return { root: { ...root, disablePointerDismissal: busy || disablePointerDismissal }, outside }
}
