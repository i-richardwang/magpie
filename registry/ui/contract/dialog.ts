import type { ButtonVariant } from './button'
import type { OverlayBodyProps, OverlayControl, OverlayFooterProps, OverlayProps } from './overlay'

// What a dialog is in every style: Base UI's Dialog, a window over the page that holds the
// keyboard's focus while it is open and leaves what is behind it inert, with its title, a
// close button named by `Labels.close`, and what the caller puts in it: a body, and a foot of
// the caller's own Buttons where it has actions. A confirm, the one question that must be
// answered before something goes ahead, is Base UI's AlertDialog, given as one set of props.
// Each is controlled, as every overlay is (`overlay.ts`).

/** How wide a dialog is: a form in one column or a few rows (`md`), a table, figures or two columns (`lg`). */
export type DialogSize = 'md' | 'lg'

/** A dialog: a title over a DialogBody, and a DialogFooter where it has actions. */
export interface DialogProps extends OverlayProps {
  /** `md` unless given. */
  size?: DialogSize | undefined
}

/** What a dialog shows, under its title, which scrolls when it outgrows the window. */
export type DialogBodyProps = OverlayBodyProps

/** A dialog's foot, under its body: the caller's own Buttons. */
export type DialogFooterProps = OverlayFooterProps

/** How a confirm's action looks: the one action (`primary`), or one that cannot be undone (`danger`). */
export type ConfirmDialogVariant = Extract<ButtonVariant, 'primary' | 'danger'>

/**
 * Asks once more before something goes ahead: Base UI's AlertDialog, read out as an alert
 * dialog, which a press outside never answers. It holds the title, what will happen, and its
 * only two buttons: Cancel (`Labels.cancel`), which has the focus as it opens so that Enter
 * changes nothing, and the action. Escape answers it as Cancel does, asking to close, unless
 * it is busy.
 */
export interface ConfirmDialogProps extends OverlayControl {
  /** The question, as its heading and its name. */
  title: React.ReactNode
  /** What going ahead will do, read out with the question. */
  description?: React.ReactNode | undefined
  /** The action's words: what it does, in a few ("Delete project"). */
  confirmLabel: React.ReactNode
  /**
   * Called when the action is pressed. The confirm stays open until the app closes it, so it
   * can be `busy` while the work runs, and stay if the work fails.
   */
  onConfirm: () => void
  /** `primary` unless given. */
  variant?: ConfirmDialogVariant | undefined
}
