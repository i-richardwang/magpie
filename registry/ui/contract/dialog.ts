import type { ButtonVariant } from './button'

// What a dialog is in every style: Base UI's Dialog, a window over the page that holds the
// keyboard's focus while it is open and leaves what is behind it inert, with its title, a
// close button named by `Labels.close`, and what the caller puts in it: a body, and a foot of
// the caller's own Buttons where it has actions. A confirm, the one question that must be
// answered before something goes ahead, is Base UI's AlertDialog, given as one set of props.
// Each is controlled: it is open while the app says so, and only asks to close.

/** How wide a dialog is: a form in one column or a few rows (`md`), a table, figures or two columns (`lg`). */
export type DialogSize = 'md' | 'lg'

/** What a dialog and a confirm share: whether it is open, and what it says when it asks to close. */
interface Controlled {
  /** Whether it is open. It is the app's to hold: the dialog never closes itself. */
  open: boolean
  /** Asks to open or close. Closing is asked once for each Escape, close button or press outside. */
  onOpenChange: (open: boolean) => void
  /** Called once it has gone from the page, its closing movement done: the time to unmount it or drop what it showed. */
  onClosed?: () => void
  /** Work it started is under way: nothing that closes it asks to, until the app says the work is done. */
  busy?: boolean
}

export interface DialogProps extends Controlled {
  /** What it is called: its heading, and the name a screen reader gives it. */
  title: React.ReactNode
  /** A line under the title on what it is for, read out with its name. */
  description?: React.ReactNode
  /** `md` unless given. */
  size?: DialogSize
  /**
   * A press outside does not ask to close, so drafts typed into it are not lost to a stray
   * press; Escape and the close button still do. Each style may show that the press was refused.
   */
  disablePointerDismissal?: boolean
  /** What it holds, under the title: a DialogBody, and a DialogFooter where it has actions. */
  children: React.ReactNode
}

/**
 * What a dialog shows, under its title, which scrolls when it outgrows the window. While there
 * is more to scroll to, the keyboard reaches it, with the focus ring, so the arrow keys scroll
 * it; while there is not, Tab passes it by.
 */
export interface DialogBodyProps {
  children: React.ReactNode
}

/**
 * A dialog's foot, kept in view under its body while that scrolls: the caller's own Buttons,
 * at most one of them `primary`. A form in the body is submitted from here by a Button's
 * `type="submit"` and `form`, naming the form's `id`.
 */
export interface DialogFooterProps {
  children: React.ReactNode
}

/** How a confirm's action looks: the one action (`primary`), or one that cannot be undone (`danger`). */
export type ConfirmDialogVariant = Extract<ButtonVariant, 'primary' | 'danger'>

/**
 * Asks once more before something goes ahead: Base UI's AlertDialog, read out as an alert
 * dialog, which a press outside never answers. It holds the title, what will happen, and its
 * only two buttons: Cancel (`Labels.cancel`), which has the focus as it opens so that Enter
 * changes nothing, and the action. Escape answers it as Cancel does, asking to close, unless
 * it is busy.
 */
export interface ConfirmDialogProps extends Controlled {
  /** The question, as its heading and its name. */
  title: React.ReactNode
  /** What going ahead will do, read out with the question. */
  description?: React.ReactNode
  /** The action's words: what it does, in a few ("Delete project"). */
  confirmLabel: React.ReactNode
  /**
   * Called when the action is pressed. The confirm stays open until the app closes it, so it
   * can be `busy` while the work runs, and stay if the work fails.
   */
  onConfirm: () => void
  /** `primary` unless given. */
  variant?: ConfirmDialogVariant
}
