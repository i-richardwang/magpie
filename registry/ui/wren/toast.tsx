import { Toast as BaseToast } from '@base-ui/react/toast'
import { CircleCheck, CircleX, X } from 'lucide-react'
import { useMemo } from 'react'

import { useLabels } from '../contract/labels'
import type { Toast, ToastMessage } from '../contract/toast'
import { TOAST, URGENCY } from '../contract/toast'

// Toasts, drawn by styles/wren/components/toast.css: cards stacked at the bottom end of the
// window, the newest in front and the older ones peeking out behind it, spread out while the
// pointer or the keyboard's focus is on the stack. Each has a mark by how it went, its title
// beside its close button, and what it says under them.

/** How long a toast stays, unless the pointer or the keyboard's focus holds the stack. */
const TIMEOUT = 5000

/** How many show at once; older ones wait, hidden, for one in front to go. */
const LIMIT = 5

/** What Base UI's manager is given for a message: the tone as the toast's type, and the urgency it is told with. */
const toToast = ({ tone = 'success', title, description }: ToastMessage) => ({
  type: tone,
  priority: URGENCY[tone],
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
export const toast: Toast = (message) => void manager.add(toToast(message))

/** Where toasts are shown, around everything that raises one. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <BaseToast.Provider timeout={TIMEOUT} limit={LIMIT} toastManager={manager}>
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
  const Mark = item.type === 'danger' ? CircleX : CircleCheck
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
