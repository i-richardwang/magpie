import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { clsx } from 'clsx'
import { useRef, useState } from 'react'

import type { ConfirmDialogProps, DialogProps, DialogSize } from '../contract/dialog'
import type { DialogFormProps } from '../contract/form'
import { DialogFormRoot, DraftsScope } from '../contract/form'
import { useLabels } from '../contract/labels'
import { dismissibleParts, overlayParts } from '../contract/overlay'
import { Button } from './button'
import { PanelBody, PanelFooter, PanelHeader } from './panel'

// Dialogs, drawn by styles/wren/components/dialog.css: a panel on the raised surface, centred
// over a veil of the page's own colour, that grows into place as it opens and shrinks a little
// faster as it goes. It holds a panel's header, body and foot (panel.tsx): the body scrolls
// between the header and the foot.

const SIZES: Record<DialogSize, string | undefined> = {
  md: undefined,
  lg: 'wren-dialog-lg',
}

/**
 * A press round the panel that the dialog refuses shakes the panel, so the press is seen to
 * have landed. Base UI, told not to close on it, reports no such press, so it is read here:
 * one that both went down and came up on the viewport round the panel, not one that bubbled
 * up from inside it or was dragged out of it. `refused` says whether one is refused now; the
 * class plays the shake once, and its end takes the class away for the next one.
 */
function useRefusal(refused: boolean) {
  const [refusing, setRefusing] = useState(false)
  const pressedOutside = useRef(false)
  return {
    viewport: {
      onPointerDown: (event: React.PointerEvent) => {
        pressedOutside.current = event.target === event.currentTarget
      },
      onClick: (event: React.MouseEvent) => {
        if (refused && pressedOutside.current && event.target === event.currentTarget) setRefusing(true)
      },
    },
    className: refusing && 'wren-dialog-refuse',
    onAnimationEnd: (event: React.AnimationEvent) => {
      if (event.animationName === 'wren-dialog-refuse') setRefusing(false)
    },
  }
}

/**
 * A modal over the page. Escape, the close button and a press outside ask to close, unless it
 * is busy; a press outside, while busy, under `disablePointerDismissal` or while it holds a
 * DialogForm, shakes the panel.
 */
export function Dialog(props: DialogProps) {
  const { title, description, size = 'md', busy = false, disablePointerDismissal = false, children } = props
  const [drafts, setDrafts] = useState(false)
  const { root, outside } = dismissibleParts({ ...props, disablePointerDismissal: disablePointerDismissal || drafts })
  const refusal = useRefusal(root.disablePointerDismissal)
  return (
    <BaseDialog.Root {...root}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="wren-dialog-backdrop" />
        <BaseDialog.Viewport {...outside} {...refusal.viewport} className="wren-dialog-viewport">
          <BaseDialog.Popup
            className={clsx('wren-dialog', SIZES[size], refusal.className)}
            onAnimationEnd={refusal.onAnimationEnd}
          >
            <PanelHeader parts={BaseDialog} title={title} description={description} busy={busy} />
            <DraftsScope onHeld={setDrafts}>{children}</DraftsScope>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/** What a dialog shows, a panel's body: it takes the height the panel has left, and scrolls inside it. */
export const DialogBody = PanelBody

/** The dialog's foot, a panel's: the caller's buttons, at its end. */
export const DialogFooter = PanelFooter

/**
 * A dialog's form, its body and its foot (DialogFormFooter, form.tsx), laid in the panel as
 * they are without one, so the body still scrolls between the header and the foot.
 */
export function DialogForm(props: DialogFormProps) {
  return <DialogFormRoot {...props} className="wren-dialog-form" />
}

/**
 * A confirm, 420px wide: the question, what will happen, then Cancel and the action at the
 * end, its only buttons. Cancel has the focus as it opens. Escape answers it as Cancel does,
 * as an alert dialog's keyboard is expected to; a press outside never does, and shakes the
 * panel instead. While busy the action spins and nothing answers it.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const labels = useLabels()
  const { busy = false, title, description, confirmLabel, onConfirm, variant = 'primary' } = props
  const { root, outside } = overlayParts(props)
  const refusal = useRefusal(true)
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root {...root}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="wren-dialog-backdrop" />
        <AlertDialog.Viewport {...outside} {...refusal.viewport} className="wren-dialog-viewport">
          <AlertDialog.Popup
            initialFocus={cancel}
            className={clsx('wren-dialog wren-dialog-confirm', refusal.className)}
            onAnimationEnd={refusal.onAnimationEnd}
          >
            <div className="wren-panel-header">
              <AlertDialog.Title className="wren-panel-title">{title}</AlertDialog.Title>
            </div>
            {description && (
              <AlertDialog.Description className="wren-dialog-confirm-description">
                {description}
              </AlertDialog.Description>
            )}
            <PanelFooter>
              <AlertDialog.Close ref={cancel} disabled={busy} render={<Button />}>
                {labels.cancel}
              </AlertDialog.Close>
              <Button variant={variant} loading={busy} onClick={onConfirm}>
                {confirmLabel}
              </Button>
            </PanelFooter>
          </AlertDialog.Popup>
        </AlertDialog.Viewport>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
