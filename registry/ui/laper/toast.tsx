import { Toast as BaseToast } from '@base-ui/react/toast'
import { useMemo } from 'react'

import { useLabels } from '../contract/labels'
import type { Toast } from '../contract/toast'
import { TOAST, URGENCY } from '../contract/toast'
import { CloseButton } from './close-button'
import { AlertIcon, CheckIcon } from './icons'

// A word on how something went, at the foot of the screen for a few seconds, as Laper's
// toasts are; drawn by the toast utilities in recipes/overlay.css.

/** How long a toast stays, unless the pointer holds the stack open. */
const TOAST_TIMEOUT_MS = 5000

/** Where toasts are shown, around everything that raises one: a stack at the foot of the screen, centred, as Laper's is. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <BaseToast.Provider timeout={TOAST_TIMEOUT_MS} limit={3}>
      <Raise>{children}</Raise>
      <BaseToast.Portal>
        <BaseToast.Viewport
          aria-label={labels.notifications}
          className="fixed bottom-6 left-1/2 z-(--layer-toast) w-125 max-w-[calc(100vw-2rem)] -translate-x-1/2"
        >
          <ToastStack />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </BaseToast.Provider>
  )
}

/**
 * Gives what it holds the contract's toast function. Laper's toast has two lines: a bold one
 * on how it went, and under it, in a lighter shade, what happened. Its bold line is only the
 * kind ("Success"), which the badge already says, so ours names the outcome instead: the
 * title. The tone picks the badge and colour, and how urgently a screen reader is told.
 */
function Raise({ children }: { children: React.ReactNode }) {
  const { add } = BaseToast.useToastManager()
  const toast = useMemo<Toast>(
    () =>
      ({ tone = 'success', title, description }) =>
        void add({ type: tone, priority: URGENCY[tone], title, description }),
    [add],
  )
  return <TOAST value={toast}>{children}</TOAST>
}

/**
 * Each toast: its badge, what it says, and its close button ringed by the time it has left.
 * Behind the front one only its edge shows, so its content fades out until the stack is
 * spread out.
 */
function ToastStack() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((toast) => (
    <BaseToast.Root
      key={toast.id}
      toast={toast}
      swipeDirection="down"
      className="toast w-max max-w-full min-w-75 px-4 py-3"
      style={{ '--toast-timeout': `${toast.timeout ?? TOAST_TIMEOUT_MS}ms` } as React.CSSProperties}
    >
      <BaseToast.Content className="flex items-center gap-3 transition-opacity duration-(--duration-quick) data-behind:not-data-expanded:pointer-events-none data-behind:not-data-expanded:opacity-0">
        <span aria-hidden="true" className="toast-badge flex size-10 shrink-0 items-center justify-center">
          {toast.type === 'danger' ? <AlertIcon className="size-5.5" /> : <CheckIcon className="size-5.5" />}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <BaseToast.Title className="text-caption/[1.4] font-semibold" />
          <BaseToast.Description className="text-caption/[1.4] text-toast-note" />
        </div>
        <span className="relative shrink-0">
          <svg
            aria-hidden="true"
            viewBox="0 0 40 40"
            className="pointer-events-none absolute inset-0 z-(--layer-raised) size-10 -rotate-90"
          >
            <circle
              cx="20"
              cy="20"
              r="17"
              fill="none"
              strokeWidth="3"
              strokeLinecap="round"
              className="toast-timer opacity-50"
            />
          </svg>
          <BaseToast.Close render={<CloseButton size="lg" className="toast-close" />} />
        </span>
      </BaseToast.Content>
    </BaseToast.Root>
  ))
}
