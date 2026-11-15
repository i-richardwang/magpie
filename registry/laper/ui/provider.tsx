import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import type { Explain } from './explain'
import { EXPLAIN, UNEXPLAINED } from './explain'
import type { Labels } from './labels'
import { ENGLISH, LABELS } from './labels'
import { ToastProvider } from './toast'

/**
 * What the controls share across the app, set once around it: a tooltip waits 600ms, and
 * one opened within 300ms of another closing skips the wait (Laper's kP: delayDuration 600,
 * skipDelayDuration 300); the stack toasts are shown in; how the app explains a failure
 * (`explain`); and the words the primitives say for themselves (`labels`), English unless
 * given.
 */
export function UiProvider(props: { explain?: Explain; labels?: Labels; children: React.ReactNode }) {
  const { explain = UNEXPLAINED, labels = ENGLISH, children } = props
  return (
    <EXPLAIN value={explain}>
      <LABELS value={labels}>
        <BaseTooltip.Provider delay={600} timeout={300}>
          <ToastProvider>{children}</ToastProvider>
        </BaseTooltip.Provider>
      </LABELS>
    </EXPLAIN>
  )
}
