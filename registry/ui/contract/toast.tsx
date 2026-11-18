import { Toast as BaseToast } from '@base-ui/react/toast'
import { createContext, use, useMemo } from 'react'

import type { Tone } from './tone'

// A word on how something went, said briefly and in passing, in every style: any component
// under the style's UiProvider raises one through `useToast()`. Each style shows them in a
// stack of its own on Base UI's Toast: where on the screen, how they look and move. At most
// three show at once (`TOAST_LIMIT`), the newest in reach and the rest waiting their turn, and
// each stays five seconds (`TOAST_MS`) unless the reader holds the stack. Base UI makes the
// stack a landmark the keyboard reaches with F6, and each toast a dialog named by its title and
// described by what it says under it, with a button that closes it, named by `Labels.close`.

/** How many toasts show at once; a newer one waits, out of reach, for one in front to go. */
export const TOAST_LIMIT = 3

/** How long a toast stays, in milliseconds, unless the pointer or the keyboard's focus holds the stack. */
export const TOAST_MS = 5000

/**
 * How it went: `success` (unless given) for something done, `danger` for something that
 * failed, the contract's word for what is wrong. It picks the toast's mark and colour, and how
 * urgently assistive technology is told of it (`URGENCY`).
 */
export type ToastTone = Extract<Tone, 'success' | 'danger'>

/** What a toast says. */
export interface ToastMessage {
  /** What happened, in a few words: "Copied", "Could not save". */
  title: string
  /** What it was about, or why it failed: the name of what was copied, the server's words. */
  description?: string | undefined
  tone?: ToastTone | undefined
}

/** Raises a toast: `toast({ title: 'Saved' })`, or `toast({ tone: 'danger', title: 'Could not save' })`. */
export type Toast = (message: ToastMessage) => void

/**
 * Base UI's `priority` for each tone. A success is told politely, after what the reader is
 * hearing; a failure is told at once, as an alert, since what the reader did has not happened.
 */
export const URGENCY = {
  success: 'low',
  danger: 'high',
} as const satisfies Record<ToastTone, 'low' | 'high'>

/** The function raising a toast in the style's stack, set by the style's UiProvider. */
const TOAST = createContext<Toast | null>(null)

/**
 * Gives what it holds the contract's toast function, which a style's UiProvider puts inside
 * Base UI's toast provider: a message raised through it is added to that provider's stack, its
 * tone the toast's `type`, by which the style draws it, and told with the tone's `URGENCY`.
 */
export function ToastRaise({ children }: { children: React.ReactNode }) {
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
 * The function that raises a toast. It needs the style's UiProvider around the component that
 * asks, and says so: a toast raised with nowhere to show it would be lost without a word,
 * and with it, often, the only news that something failed.
 */
export function useToast(): Toast {
  const toast = use(TOAST)
  if (!toast) throw new Error('useToast() was called outside UiProvider: wrap the app in its style’s UiProvider.')
  return toast
}
