import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { createContext, use, useLayoutEffect, useRef, useState } from 'react'

import type { ConfirmDialogProps, DialogProps } from '../contract/dialog'
import { useLabels } from '../contract/labels'
import { dismissibleParts, overlayParts } from '../contract/overlay'
import { Button } from './button'
import { OVERLAY_DESCRIPTION, OVERLAY_TITLE, OverlayBody, OverlayFooter, OverlayHeader } from './overlay'

/** Widths, as Laper's: 420 for a confirmation (its alert), 500 by default (its sg), 700 for figures and a chart (Credits History). */
const DIALOG_WIDTH = { sm: 'max-w-105', md: 'max-w-125', lg: 'max-w-175' }

/**
 * The scrim behind a dialog, and the dialog's card: what Dialog and ConfirmDialog share.
 * The scrim is fixed to the window, so it covers what is in view however far the page is
 * scrolled. A dialog's both come in through the modal layer's own fade as well as their
 * own (veil-dialog), from their first frame, since owners mount a dialog already open, where
 * Base UI marks no starting state; they leave by their own fade alone. The card fits a phone
 * (D7).
 */
const DIALOG_SCRIM =
  'veil-dialog fixed inset-0 z-(--layer-modal) bg-scrim transition-opacity duration-(--duration-fast) ease-standard data-ending-style:opacity-0'
const dialogCard = (width: keyof typeof DIALOG_WIDTH, enter = 'veil-dialog') =>
  `${enter} fixed top-1/2 left-1/2 z-(--layer-modal) flex max-h-[90dvh] w-[calc(100%-2rem)] ${DIALOG_WIDTH[width]} -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-line-soft bg-page text-body text-ink shadow-sm outline-none transition-[opacity,scale] duration-(--duration-fast) ease-standard starting:scale-90 data-ending-style:scale-90 data-ending-style:opacity-0`

/**
 * A confirmation's scrim, the alert's own: black at 40%, darker than a dialog's veil, so what
 * is behind is set aside while the question is answered. The alert is no modal layer, so it
 * and its card come in by their own fade alone (starting:).
 */
const CONFIRM_SCRIM =
  'fixed inset-0 z-(--layer-modal) bg-alert-scrim transition-opacity duration-(--duration-fast) ease-standard starting:opacity-0 data-ending-style:opacity-0'
const CONFIRM_ENTER = 'starting:opacity-0'

/** Lets a DialogForm tell the dialog round it that it holds drafts, so a press on the scrim is refused. */
const DialogDrafts = createContext<((has: boolean) => void) | null>(null)

/**
 * A modal over the page, built as Laper's are: the title fixed at the top with a round close
 * button in the corner, a body that scrolls under it (DialogBody), and a foot that stays in
 * view under the same hairline.
 *
 * docs/laper.md, Dialogs: fields that are drafts are a DialogForm, its body and its foot
 * (DialogFormFooter) with the one Save. A dialog holding a DialogForm refuses a press on the
 * scrim, so its drafts are not lost (D11): DialogForm asks for that as `disablePointerDismissal`
 * would. Any other dialog closes on a press on the scrim, as Laper's do, and has no foot, or a
 * DialogFooter of buttons that are not a save of drafts.
 *
 * Its owner holds `open`; Escape, the close button and a scrim press ask to close through
 * onOpenChange, which is not called while busy. onClosed follows once it has faded out, for
 * the owner to unmount it. md is 500px, for a form or a few rows; lg 700px, for figures and a
 * chart.
 */
export function Dialog(props: DialogProps) {
  const { title, description, size = 'md', busy = false, disablePointerDismissal = false, children } = props
  const [drafts, setDrafts] = useState(false)
  const { root, outside } = dismissibleParts({ ...props, disablePointerDismissal: disablePointerDismissal || drafts })
  return (
    <BaseDialog.Root {...root}>
      <BaseDialog.Portal>
        {/* Laper's wrapper shows the hand over the scrim where a press closes. */}
        <BaseDialog.Backdrop
          {...outside}
          className={`${DIALOG_SCRIM} ${root.disablePointerDismissal ? '' : 'cursor-pointer'}`}
        />
        <BaseDialog.Popup className={dialogCard(size)}>
          <OverlayHeader parts={BaseDialog} title={title} description={description} busy={busy} />
          <DialogDrafts value={setDrafts}>{children}</DialogDrafts>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** What a dialog holds, under its title: the card's body (OverlayBody). */
export const DialogBody = OverlayBody

/**
 * A dialog's foot: the caller's own Buttons, under the card's hairline (OverlayFooter). A press
 * on the scrim still closes the dialog, so it is for a dialog whose fields are not drafts; a
 * form's foot, the one Save at its start, is DialogFormFooter, in a DialogForm.
 */
export const DialogFooter = OverlayFooter

/**
 * A dialog's form: its body and its foot (DialogFormFooter), the foot kept in view while the
 * body scrolls. Its fields are drafts until saved, so while it is there the dialog it is in
 * refuses a press on the scrim, as under `disablePointerDismissal` (D11).
 */
export function DialogForm(props: {
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void
  children: React.ReactNode
}) {
  const setDrafts = use(DialogDrafts)
  useLayoutEffect(() => {
    setDrafts?.(true)
    return () => setDrafts?.(false)
  }, [setDrafts])
  return (
    <form noValidate onSubmit={props.onSubmit} className="flex min-h-0 flex-1 flex-col">
      {props.children}
    </form>
  )
}

/**
 * Asks once more before something goes ahead, as Laper's alert (Ba.delete) does before what
 * cannot be undone: 420px, the title and what it will do, then, with no rule above them,
 * Cancel and the action on the right, red (`variant="danger"`) for what cannot be undone.
 * Cancel is focused, so Enter does not destroy anything. It has no close button; a press on
 * the scrim never answers it, and Escape answers it as Cancel. While busy the action spins and
 * nothing answers it. Over another dialog it lays its own scrim over the dialog's.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const labels = useLabels()
  const { busy = false, title, description, confirmLabel, onConfirm, variant = 'primary' } = props
  const { root, outside } = overlayParts(props)
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root {...root}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop {...outside} forceRender className={CONFIRM_SCRIM} />
        <AlertDialog.Popup initialFocus={cancel} className={dialogCard('sm', CONFIRM_ENTER)}>
          <div className="px-6 pt-6">
            <AlertDialog.Title className={OVERLAY_TITLE}>{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className={OVERLAY_DESCRIPTION}>{description}</AlertDialog.Description>
            )}
          </div>
          <div className="flex items-center justify-end gap-3 p-6">
            <AlertDialog.Close ref={cancel} disabled={busy} render={<Button />}>
              {labels.cancel}
            </AlertDialog.Close>
            <Button variant={variant} loading={busy} onClick={onConfirm}>
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
