import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { clsx } from 'clsx'
import { X } from 'lucide-react'
import { useRef, useState } from 'react'

import type {
  ConfirmDialogProps,
  DialogBodyProps,
  DialogFooterProps,
  DialogProps,
  DialogSize,
} from '../contract/dialog'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { useScrollEdges } from './scroll-edges'

// Dialogs, drawn by styles/wren/components/dialog.css: a panel on the raised surface, centred
// over a veil of the page's own colour, that grows into place as it opens and shrinks a little
// faster as it goes. Its header holds the title and a quiet close button, its body scrolls
// between the header and the foot, and the foot sets the caller's buttons at its end.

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

/** The close button in the header's corner, which does nothing while the dialog is busy. */
function CloseButton({ busy }: { busy: boolean }) {
  const labels = useLabels()
  return (
    <BaseDialog.Close disabled={busy} aria-label={labels.close} className="wren-dialog-close">
      <X size={16} aria-hidden="true" />
    </BaseDialog.Close>
  )
}

/**
 * A modal over the page. Escape, the close button and a press outside ask to close, unless it
 * is busy; a press outside, while busy or under `disablePointerDismissal`, shakes the panel.
 */
export function Dialog(props: DialogProps) {
  const {
    title,
    description,
    size = 'md',
    open,
    onOpenChange,
    onClosed,
    busy = false,
    disablePointerDismissal = false,
    children,
  } = props
  const refusal = useRefusal(busy || disablePointerDismissal)
  return (
    <BaseDialog.Root
      open={open}
      disablePointerDismissal={busy || disablePointerDismissal}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="wren-dialog-backdrop" />
        <BaseDialog.Viewport {...refusal.viewport} className="wren-dialog-viewport">
          <BaseDialog.Popup
            className={clsx('wren-dialog', SIZES[size], refusal.className)}
            onAnimationEnd={refusal.onAnimationEnd}
          >
            <div className="wren-dialog-header">
              <div className="wren-dialog-heading">
                <BaseDialog.Title className="wren-dialog-title">{title}</BaseDialog.Title>
                {description && (
                  <BaseDialog.Description className="wren-dialog-description">{description}</BaseDialog.Description>
                )}
              </div>
              <CloseButton busy={busy} />
            </div>
            {children}
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/**
 * What a dialog shows: it takes the height the panel has left, and scrolls inside it, reached
 * by the keyboard while it does. An end with more past it is marked, and the header or the
 * foot beside it is ruled off by a hairline.
 */
export function DialogBody({ children }: DialogBodyProps) {
  const { box, inner, edges, tabIndex } = useScrollEdges()
  return (
    <div
      ref={box}
      tabIndex={tabIndex}
      data-overflow-top={edges.top || undefined}
      data-overflow-bottom={edges.bottom || undefined}
      className="wren-dialog-body"
    >
      <div ref={inner}>{children}</div>
    </div>
  )
}

/** The dialog's foot: the caller's buttons, at its end, a little apart. */
export function DialogFooter({ children }: DialogFooterProps) {
  return <div className="wren-dialog-footer">{children}</div>
}

/**
 * A confirm, 420px wide: the question, what will happen, then Cancel and the action at the
 * end, its only buttons. Cancel has the focus as it opens. Escape answers it as Cancel does,
 * as an alert dialog's keyboard is expected to; a press outside never does, and shakes the
 * panel instead. While busy the action spins and nothing answers it.
 */
export function ConfirmDialog(props: ConfirmDialogProps) {
  const labels = useLabels()
  const {
    open,
    onOpenChange,
    onClosed,
    busy = false,
    title,
    description,
    confirmLabel,
    onConfirm,
    variant = 'primary',
  } = props
  const refusal = useRefusal(true)
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="wren-dialog-backdrop" />
        <AlertDialog.Viewport {...refusal.viewport} className="wren-dialog-viewport">
          <AlertDialog.Popup
            initialFocus={cancel}
            className={clsx('wren-dialog wren-dialog-confirm', refusal.className)}
            onAnimationEnd={refusal.onAnimationEnd}
          >
            <div className="wren-dialog-header">
              <div className="wren-dialog-heading">
                <AlertDialog.Title className="wren-dialog-title">{title}</AlertDialog.Title>
              </div>
            </div>
            {description && (
              <AlertDialog.Description className="wren-dialog-confirm-description">
                {description}
              </AlertDialog.Description>
            )}
            <div className="wren-dialog-footer">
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
