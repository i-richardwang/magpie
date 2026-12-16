import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { clsx } from 'clsx'
import { useRef } from 'react'

import type { ConfirmDialogProps, DialogProps, DialogSize } from '../contract/dialog'
import { DraftsScope, useDialogParts } from '../contract/dialog'
import type { DialogFormProps } from '../contract/form'
import { DialogFormRoot } from '../contract/form'
import { useLabels } from '../contract/labels'
import { useOverlayParts } from '../contract/overlay'
import { Button } from './button'
import { OverlayBody, OverlayFooter, OverlayHeader } from './overlay'

// Dialogs, drawn by styles/laper2/components/dialog.css: Laper's ModalShell (overlay.tsx),
// centred over the veil, popping up from a little smaller as it opens and back as it goes.

const SIZES: Record<DialogSize, string | undefined> = {
  md: undefined,
  lg: 'laper2-dialog-lg',
}

/**
 * A modal over the page, 500px wide, 700px at `lg`. Escape, the close key and a press outside
 * ask to close, unless it is busy; a press outside does not while busy, under
 * `disablePointerDismissal` or while it holds a DialogForm, and the pointer is the hand round
 * the card only where one would.
 */
export function Dialog(props: DialogProps) {
  const { title, description, size = 'md', busy = false, children } = props
  const { root, outside, popup, drafts } = useDialogParts(props)
  return (
    <BaseDialog.Root {...root}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="laper2-overlay-backdrop" />
        <BaseDialog.Viewport
          {...outside}
          className={clsx(
            'laper2-overlay-viewport laper2-dialog-viewport',
            !root.disablePointerDismissal && 'laper2-overlay-viewport-dismissible',
          )}
        >
          <BaseDialog.Popup
            {...popup}
            className={clsx('laper2-chassis laper2-overlay-card laper2-dialog', SIZES[size])}
          >
            <OverlayHeader parts={BaseDialog} title={title} description={description} busy={busy} />
            <DraftsScope {...drafts}>{children}</DraftsScope>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** What a dialog shows, the card's body: it takes the height the card has left, and scrolls inside it. */
export const DialogBody = OverlayBody

/** The dialog's foot, the card's, under its seam: the caller's buttons, at its end. */
export const DialogFooter = OverlayFooter

/**
 * A dialog's form, its body and its foot (DialogFormFooter, form.tsx), laid in the card as
 * they are without one, so the body still scrolls between the header and the foot.
 */
export function DialogForm(props: DialogFormProps) {
  return <DialogFormRoot {...props} className="laper2-overlay-content" />
}

/**
 * A confirm, as Laper's alert asks one: the card 420px wide over a darker veil, the question and
 * what will happen, then, 24px under them with no seam, Cancel and the action at the end, its
 * only buttons, and no close key. Cancel has the focus as it opens. Escape answers it as
 * Cancel does; a press outside never does. While busy the action spins and nothing answers it.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const labels = useLabels()
  const { busy = false, title, description, confirmLabel, onConfirm, variant = 'primary' } = props
  const { root, outside, popup } = useOverlayParts(props)
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root {...root}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="laper2-overlay-backdrop laper2-dialog-confirm-backdrop" />
        <AlertDialog.Viewport {...outside} className="laper2-overlay-viewport laper2-dialog-viewport">
          <AlertDialog.Popup
            {...popup}
            initialFocus={cancel}
            className="laper2-chassis laper2-overlay-card laper2-dialog laper2-dialog-confirm"
          >
            <div className="laper2-overlay-header laper2-dialog-confirm-header">
              <AlertDialog.Title className="laper2-overlay-title">{title}</AlertDialog.Title>
              {description && (
                <AlertDialog.Description className="laper2-overlay-description">{description}</AlertDialog.Description>
              )}
            </div>
            <div className="laper2-overlay-footer laper2-dialog-confirm-footer">
              <AlertDialog.Close ref={cancel} disabled={busy} render={<Button />}>
                {labels.cancel}
              </AlertDialog.Close>
              <Button variant={variant} loading={busy} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </div>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
