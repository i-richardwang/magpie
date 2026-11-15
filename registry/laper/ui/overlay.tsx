import { AlertDialog } from '@base-ui/react/alert-dialog'
import { Button as BaseButton } from '@base-ui/react/button'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, use, useLayoutEffect, useRef, useState } from 'react'

import { Button } from './button'
import { CloseIcon } from './icons'
import { ScrollArea } from './scroll-area'

// What floats over the page: a word on a control, a dialog over everything, the question
// asked before something that cannot be undone, the panel a phone keeps its menu in, and the
// round button that closes them. Drawn by recipes/overlay.css.

/**
 * A word on what something means, shown above it once the pointer has rested on it for
 * 600ms (UiProvider), as Laper's are: a small card with an arrow at the trigger, 10px off
 * it. It fades out as it goes (Laper's Radix tooltip; its title tooltip just vanishes).
 */
export function Tooltip(props: { content: React.ReactNode; children: React.ReactElement }) {
  return (
    <BaseTooltip.Root>
      <BaseTooltip.Trigger render={props.children} />
      <BaseTooltip.Portal>
        <BaseTooltip.Positioner sideOffset={10} collisionPadding={12} className="z-(--layer-tooltip)">
          <BaseTooltip.Popup className="tooltip flex max-w-70 flex-col px-2.5 py-1.5 text-caption">
            {props.content}
            <BaseTooltip.Arrow className="tooltip-arrow">
              <TooltipArrow />
            </BaseTooltip.Arrow>
          </BaseTooltip.Popup>
        </BaseTooltip.Positioner>
      </BaseTooltip.Portal>
    </BaseTooltip.Root>
  )
}

/** Laper's tooltip arrow (Ez), tip up: the fill of the card, its edge, and the line drawn in the dark scheme. */
function TooltipArrow() {
  return (
    <svg width="20" height="10" viewBox="0 0 20 10" fill="none" aria-hidden="true" className="block">
      <path
        d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z"
        fill="var(--color-page)"
      />
      <path
        d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66436 2.60207L4.77734 7L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z"
        fill="var(--color-tooltip-arrow-edge)"
      />
      <path
        d="M10.3333 3.34539L5.47654 7.71648C4.55842 8.54279 3.36693 9 2.13172 9H0V8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20V9H18.5349C17.2998 9 16.1083 8.54278 15.1901 7.71648L10.3333 3.34539Z"
        fill="var(--color-tooltip-arrow-stroke)"
      />
    </svg>
  )
}

/**
 * The round button that closes what floats over the page, as Laper's Wh: a dialog in its
 * corner (36px, 40px from xl), a toast at its end (`size="lg"`, 40px always, round its timer).
 * Its icon is the full ink, its colours change at once and it grows on a spring. Render it
 * through the closing part: `<Dialog.Close render={<CloseButton />} />`.
 */
export function CloseButton(props: Omit<React.ComponentProps<'button'>, 'children'> & { size?: 'md' | 'lg' }) {
  const { 'aria-label': label = '关闭', size = 'md', className = '', ...rest } = props
  return (
    <Tooltip content={label}>
      <BaseButton
        type="button"
        {...rest}
        aria-label={label}
        className={`press-spring flex shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-page text-ink not-data-disabled:hover:bg-hover data-disabled:cursor-not-allowed data-disabled:opacity-60 ${size === 'lg' ? 'size-10' : 'size-9 xl:size-10'} ${className}`}
      >
        <CloseIcon className={size === 'lg' ? 'size-4.5' : 'size-4 xl:size-4.5'} />
      </BaseButton>
    </Tooltip>
  )
}

/**
 * A panel over the whole screen, slid in from the right over a blurred veil: where a narrow
 * screen keeps what the sidebar holds on a wide one, as Laper's menu does. Its content
 * draws its own top bar, with a DrawerClose where the button that opened it was (D7).
 */
export function Drawer(props: {
  'aria-label': string
  open: boolean
  onOpenChange: (open: boolean) => void
  children: React.ReactNode
}) {
  return (
    <BaseDialog.Root open={props.open} onOpenChange={props.onOpenChange}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-overlay) bg-drawer-scrim backdrop-blur-sm transition-opacity duration-(--duration-drawer) ease-appear data-ending-style:opacity-0 data-starting-style:opacity-0" />
        <BaseDialog.Popup
          aria-label={props['aria-label']}
          className="fixed inset-0 z-(--layer-modal) flex flex-col bg-page text-body text-ink outline-none transition-transform duration-(--duration-drawer) ease-drawer data-ending-style:translate-x-full data-starting-style:translate-x-full"
        >
          {props.children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}

export const DrawerClose = BaseDialog.Close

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
 * docs/design-system.md, Dialogs: a dialog has a footer only when its fields are drafts. One
 * whose controls take effect as they change, or that only shows things, has none. A press
 * on the scrim closes a dialog without a form, as Laper's do; one holding a DialogForm stays
 * open, so its drafts are not lost (D11). Irreversible actions never go in the footer: they
 * are ConfirmButtons in a 危险操作 Section.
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
  /** The danger action's label: what it does, in a few words ("删除设备"). */
  confirmLabel: string
  /** Called when the action is pressed; the dialog closes at the same time. */
  onConfirm: () => void
}) {
  const { open, onOpenChange, title, description, confirmLabel, onConfirm } = props
  const cancel = useRef<HTMLButtonElement>(null)
  return (
    <AlertDialog.Root
      open={open}
      onOpenChange={(next, details) => {
        // Escape leaves a confirm open, as Laper's does: only 取消 or the action answers it.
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
              取消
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
