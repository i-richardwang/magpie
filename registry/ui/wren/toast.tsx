import { Toast as BaseToast } from '@base-ui/react/toast'
import { Bell, CircleCheckBig, CircleX, Info, X } from 'lucide-react'
import { useMemo } from 'react'

import { useLabels } from '../contract/labels'
import type { ToastMessage as ContractMessage, Toast } from '../contract/toast'
import { TOAST, TOAST_LIMIT, TOAST_MS, URGENCY } from '../contract/toast'
import type { Tone } from '../contract/tone'

// Toasts, drawn by styles/wren/components/toast.css: cards stacked at the bottom end of the
// window, the newest in front and the older ones peeking out behind it, spread out while the
// pointer or the keyboard's focus is on the stack. Each has a mark by how it went, its title
// beside its close button, and what it says under them.

/** wren's own: a message in any of the contract's tones, which `toast()` takes. */
export interface ToastMessage extends Omit<ContractMessage, 'tone'> {
  /** How it went: the contract's two, or `info`, `warning` and `neutral` beside them. */
  tone?: Tone
}

/** The mark each tone leads with, in its hue (toast.css); a neutral one is the ink's. */
const MARKS: Record<Tone, typeof Info> = {
  success: CircleCheckBig,
  danger: CircleX,
  info: Info,
  warning: Bell,
  neutral: Info,
}

/**
 * What Base UI's manager is given for a message: the tone as the toast's type, and the urgency
 * it is told with, the contract's for its two tones and polite for the others.
 */
const toToast = ({ tone = 'success', title, description }: ToastMessage) => ({
  type: tone,
  priority: tone === 'success' || tone === 'danger' ? URGENCY[tone] : 'low',
  title,
  description,
})

/**
 * The app's one manager, which dispatches to the stack UiProvider shows. It keeps no toasts
 * itself: the stack holds them, whether raised through it or through `useToast()`.
 */
const manager = BaseToast.createToastManager()

/**
 * Raises a toast from where a hook cannot reach, as a request's handler outside any component:
 * `toast({ tone: 'danger', title: 'Could not save' })`. It shows once wren's UiProvider is
 * mounted, and is lost where none is; a component asks through `useToast()`, which is sure of
 * one.
 */
export const toast = (message: ToastMessage) => void manager.add(toToast(message))

/** Where toasts are shown, around everything that raises one. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <BaseToast.Provider timeout={TOAST_MS} limit={TOAST_LIMIT} toastManager={manager}>
      <Raise>{children}</Raise>
      <BaseToast.Portal>
        <BaseToast.Viewport aria-label={labels.notifications} className="wren-toast-viewport">
          <ToastStack />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  )
}

/** Gives what it holds the contract's toast function, adding straight to the stack. */
function Raise({ children }: { children: React.ReactNode }) {
  const { add } = BaseToast.useToastManager()
  const raise = useMemo<Toast>(() => (message) => void add(toToast(message)), [add])
  return <TOAST value={raise}>{children}</TOAST>
}

function ToastStack() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((item) => <ToastCard key={item.id} item={item} />)
}

function ToastCard({ item }: { item: BaseToast.Root.ToastObject }) {
  const labels = useLabels()
  const Mark = MARKS[(item.type ?? 'success') as Tone]
  return (
    <BaseToast.Root toast={item} className="wren-toast">
      <BaseToast.Content className="wren-toast-content">
        <span aria-hidden="true" className="wren-toast-mark">
          <Mark size={18} />
        </span>
        <div className="wren-toast-main">
          <div className="wren-toast-title-row">
            <BaseToast.Title className="wren-toast-title" />
            <BaseToast.Close aria-label={labels.close} className="wren-toast-close">
              <X size={14} aria-hidden="true" />
            </BaseToast.Close>
          </div>
          <BaseToast.Description className="wren-toast-description" />
        </div>
      </BaseToast.Content>
    </BaseToast.Root>
  )
}
