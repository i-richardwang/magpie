import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { createContext, use, useLayoutEffect, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { Button } from './button'
import { CloseButton } from './close-button'
import { ScrollArea } from './scroll-area'

/** Widths, as Laper's: 420 for a confirmation (its alert), 500 by default (its sg), 700 for figures and a chart (Credits History). */
const DIALOG_WIDTH = { sm: 'max-w-105', md: 'max-w-125', lg: 'max-w-175' }

/**
 * The scrim behind a dialog, and the dialog's card: what Dialog and ConfirmDialog share.
 * Absolute against <body>, which on iOS Safari reaches under the browser's own bars where
 * fixed does not. Both come in from their first frame (starting:), since owners mount a
 * dialog already open, where Base UI marks no starting state. The card fits a phone (D7).
 */
const DIALOG_SCRIM =
  'absolute inset-0 z-(--layer-modal) bg-scrim transition-opacity duration-(--duration-fast) ease-standard starting:opacity-0 data-ending-style:opacity-0'
const dialogCard = (width: keyof typeof DIALOG_WIDTH) =>
  `fixed top-1/2 left-1/2 z-(--layer-modal) flex max-h-[90dvh] w-[calc(100%-2rem)] ${DIALOG_WIDTH[width]} -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl border border-line-soft bg-page text-body text-ink shadow-sm outline-none transition-[opacity,scale] duration-(--duration-fast) ease-standard starting:scale-90 starting:opacity-0 data-ending-style:scale-90 data-ending-style:opacity-0`

/** Keeps focus in the dialog when the scrim is pressed, rather than letting it fall to the page. */
const keepFocus = (event: React.MouseEvent) => event.preventDefault()

/** A dialog's title, as Laper's standalone dialogs title theirs: 20px, regular; and the line under it. */
const DIALOG_TITLE = 'text-headline'
const DIALOG_DESCRIPTION = 'mt-2 text-caption text-ink-2'

/** Lets a DialogForm tell the dialog round it that it holds drafts. */
const DialogDrafts = createContext<((has: boolean) => void) | null>(null)

/**
 * A modal over the page, built as Laper's are: the title fixed at the top with a round close
 * button in the corner, a body that scrolls under it (DialogBody), and, for a form, a foot
 * that stays in view with the one action that saves it (DialogFooter); a form wraps the two
 * in DialogForm.
 *
 * docs/laper.md, Dialogs: a dialog has a footer only when its fields are drafts. One
 * whose controls take effect as they change, or that only shows things, has none. A press
 * on the scrim closes a dialog without a form, as Laper's do; one holding a DialogForm stays
 * open, so its drafts are not lost (D11). Irreversible actions never go in the footer: they
 * are ConfirmButtons in a Section of their own.
 *
 * Its owner holds `open`; Escape, the close button and a scrim press ask to close through
 * onOpenChange, which is not called while busy. onClosed follows once it has faded out, for
 * the owner to unmount it.
 */
export function Dialog(props: {
  title: React.ReactNode
  /** A line under the title on what the dialog shows. */
  description?: React.ReactNode
  /** md (500px) for a form or a few rows; lg (700px) for figures and a chart. */
  size?: 'md' | 'lg'
  open: boolean
  onOpenChange: (open: boolean) => void
  onClosed?: () => void
  busy?: boolean
  children: React.ReactNode
}) {
  const { title, description, size = 'md', open, onOpenChange, onClosed, busy = false, children } = props
  const [drafts, setDrafts] = useState(false)
  return (
    <BaseDialog.Root
      open={open}
      disablePointerDismissal={drafts}
      onOpenChange={(next) => {
        if (!busy) onOpenChange(next)
      }}
      onOpenChangeComplete={(next) => {
        if (!next) onClosed?.()
      }}
    >
      <BaseDialog.Portal>
        {/* Laper's wrapper shows the hand over the scrim where a press closes. */}
        <BaseDialog.Backdrop className={`${DIALOG_SCRIM} ${drafts ? '' : 'cursor-pointer'}`} onMouseDown={keepFocus} />
        <BaseDialog.Popup className={dialogCard(size)}>
          {/* Clear of the close button, which sits in the corner over it. */}
          <header className="shrink-0 px-6 pt-6 pr-16">
            <BaseDialog.Title className={DIALOG_TITLE}>{title}</BaseDialog.Title>
            {description && (
              <BaseDialog.Description className={DIALOG_DESCRIPTION}>{description}</BaseDialog.Description>
            )}
          </header>
          <BaseDialog.Close
            disabled={busy}
            render={<CloseButton className="absolute top-4 right-4 z-(--layer-raised)" />}
          />
          <DialogDrafts value={setDrafts}>{children}</DialogDrafts>
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

/**
 * What a dialog holds, under its title: Sections, a tray each, scrolling when they outgrow the
 * window. It is a container, so what it holds outside a Section lays itself out by the
 * dialog's width (`@lg` …), as what is in a Section does by its card's.
 */
export function DialogBody({ children }: { children: React.ReactNode }) {
  return (
    <ScrollArea className="flex-1">
      <div className="@container flex flex-col gap-4 p-6">{children}</div>
    </ScrollArea>
  )
}

/**
 * A dialog's form: its body and its foot (DialogFooter), the foot kept in view while the body
 * scrolls. Its fields are drafts until saved, so the dialog it is in stays open on a scrim
 * press (D11).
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
 * Asks once more before something that cannot be undone, as Laper's alert (Ba.delete): 420px,
 * the title and what it will do, then, with no rule above them, Cancel and the danger action
 * on the right. Cancel is focused, so Enter does not destroy anything. It has no close
 * button, and neither a press on the scrim nor Escape answers it. Over another dialog it lays
 * the same scrim again rather than a darker one, so a scrim always means the same.
 */
export function ConfirmDialog(props: {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: React.ReactNode
  description?: React.ReactNode
  /** The danger action's label: what it does, in a few words ("Delete project"). */
  confirmLabel: string
  /** Called when the action is pressed; the dialog closes at the same time. */
  onConfirm: () => void
}) {
  const labels = useLabels()
  const { open, onOpenChange, title, description, confirmLabel, onConfirm } = props
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        // Escape leaves a confirm open, as Laper's does: only Cancel or the action answers it.
        if (details.reason === 'escape-key') details.cancel()
        else onOpenChange(next)
      }}
    >
      <AlertDialog.Portal>
        <AlertDialog.Backdrop forceRender className={DIALOG_SCRIM} onMouseDown={keepFocus} />
        <AlertDialog.Popup initialFocus={cancel} className={dialogCard('sm')}>
          <div className="px-6 pt-6">
            <AlertDialog.Title className={DIALOG_TITLE}>{title}</AlertDialog.Title>
            {description && (
              <AlertDialog.Description className={DIALOG_DESCRIPTION}>{description}</AlertDialog.Description>
            )}
          </div>
          <div className="flex items-center justify-end gap-3 p-6">
            <AlertDialog.Close ref={cancel} render={<Button />}>
              {labels.cancel}
            </AlertDialog.Close>
            <Button
              variant="danger"
              onClick={() => {
                onOpenChange(false)
                onConfirm()
              }}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  )
}
