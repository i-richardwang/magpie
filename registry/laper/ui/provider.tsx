import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'
import { createContext, use } from 'react'

import { ToastProvider } from './toast'

/** A failure's words when the app can explain it, as whoever uses it would put them; nothing for any other error. */
type Explain = (error: unknown) => string | undefined

const EXPLAIN = createContext<Explain>(() => undefined)

/** How the app explains a failure, for what reports one: a form beside its Save, a press in a toast. */
export const useExplain = () => use(EXPLAIN)

/**
 * What the controls share across the app, set once around it: a tooltip waits 600ms, and
 * one opened within 300ms of another closing skips the wait (Laper's kP: delayDuration 600,
 * skipDelayDuration 300); the stack toasts are shown in; and how the app explains a failure
 * (`explain`), which without one is said only by what was being done.
 */
export function UiProvider({ explain, children }: { explain?: Explain; children: React.ReactNode }) {
  const outer = use(EXPLAIN)
  return (
    <EXPLAIN value={explain ?? outer}>
      <BaseTooltip.Provider delay={600} timeout={300}>
        <ToastProvider>{children}</ToastProvider>
      </BaseTooltip.Provider>
    </EXPLAIN>
  )
}
