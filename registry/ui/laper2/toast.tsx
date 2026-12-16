import { Toast as BaseToast } from '@base-ui/react/toast'

import { useLabels } from '../contract/labels'
import type { ToastMessage as ContractMessage } from '../contract/toast'
import { ToastRoot, toastOptions } from '../contract/toast'
import type { Tone } from '../contract/tone'
import { CrossGlyph, Glyph, TickGlyph } from './glyphs'

// Toasts, drawn by styles/laper2/components/toast.css: Laper's, raised plaques stacked at the
// bottom centre of the window, the newest in front and the older ones peeking out behind it,
// spread out while the pointer or the keyboard's focus is on the stack. Each leads with a disc
// in its kind's colour, then its title in semibold over what it says, and a round close button
// at its end.

/** The kinds Laper's toasts come in, the contract's two among them, which `toast()` takes. */
export type ToastKind = Exclude<Tone, 'neutral'>

/** laper2's own: a message of any of Laper's kinds, which `toast()` takes. */
export interface ToastMessage extends Omit<ContractMessage, 'tone'> {
  /** How it went: the contract's two, or Laper's `info` and `warning` beside them. */
  tone?: ToastKind | undefined
}

/** Each kind's mark, Laper's: a tick, a crossed circle, a speech bubble with an i, a triangle with a bang. */
const MARKS: Record<ToastKind, React.ReactNode> = {
  success: <TickGlyph />,
  danger: <Glyph d="m9 15 3-3m0 0 3-3m-3 3L9 9m3 3 3 3m-3 6.15a9.15 9.15 0 1 1 0-18.3 9.15 9.15 0 0 1 0 18.3Z" />,
  info: (
    <Glyph d="M12 10.501v4M11.993 7h.01m4.573 11.207a1.9 1.9 0 0 0-1.233.616c-.335.37-.61.802-.91 1.2-.825 1.1-1.238 1.651-1.744 1.848a1.9 1.9 0 0 1-1.376 0c-.506-.197-.92-.747-1.745-1.848-.298-.398-.575-.83-.91-1.2a1.9 1.9 0 0 0-1.23-.616c-.572-.053-1.15.035-1.72-.055a3.8 3.8 0 0 1-3.16-3.159c-.047-.295-.047-.648-.047-1.354V9.08c0-2.128 0-3.192.414-4.004a3.8 3.8 0 0 1 1.661-1.66C5.388 3 6.452 3 8.58 3h6.84c2.127 0 3.191 0 4.004.414a3.8 3.8 0 0 1 1.66 1.66c.416.813.416 1.877.416 4.006v4.56c0 .705 0 1.058-.047 1.353a3.8 3.8 0 0 1-3.16 3.16c-.57.09-1.148 0-1.72.054z" />
  ),
  warning: (
    <Glyph d="M12 13V9m0 7.375v.001M10.61 3.284a3.55 3.55 0 0 1 2.78 0c2.651 1.128 8.915 11.138 8.731 13.813a3.63 3.63 0 0 1-1.424 2.645c-2.212 1.677-15.182 1.677-17.394 0a3.63 3.63 0 0 1-1.424-2.645c-.184-2.675 6.08-12.685 8.731-13.813Z" />
  ),
}

/**
 * The app's one manager, which dispatches to the stack UiProvider shows. It keeps no toasts
 * itself: the stack holds them, whether raised through it or through `useToast()`.
 */
const manager = BaseToast.createToastManager()

/**
 * Raises a toast from where a hook cannot reach, as Laper raises its own from anywhere: a
 * request's handler outside any component, `toast({ tone: 'danger', title: 'Could not save' })`.
 * It shows once laper2's UiProvider is mounted, and is lost where none is; a component asks
 * through `useToast()`, which is sure of one.
 */
export const toast = (message: ToastMessage) => void manager.add(toastOptions(message))

/** Where toasts are shown, around everything that raises one. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <ToastRoot toastManager={manager}>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport aria-label={labels.notifications} className="laper2-toast-viewport">
          <ToastStack />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </ToastRoot>
  )
}

function ToastStack() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((item) => <ToastCard key={item.id} item={item} />)
}

function ToastCard({ item }: { item: BaseToast.Root.ToastObject }) {
  const labels = useLabels()
  const kind = (item.type ?? 'success') as ToastKind
  return (
    <BaseToast.Root toast={item} className="laper2-toast">
      <BaseToast.Content className="laper2-toast-content">
        <span aria-hidden="true" className="laper2-toast-mark">
          {MARKS[kind]}
        </span>
        <div className="laper2-toast-words">
          <BaseToast.Title className="laper2-toast-title" />
          <BaseToast.Description className="laper2-toast-description" />
        </div>
        <BaseToast.Close aria-label={labels.close} className="laper2-toast-close">
          <CrossGlyph />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  )
}
