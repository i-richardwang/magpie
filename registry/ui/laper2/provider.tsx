import { Tooltip } from '@base-ui/react/tooltip'

import type { UiProviderProps } from '../contract/provider'
import { UiScope } from '../contract/provider'
import { ToastProvider } from './toast'

/** How soon after one tooltip closes another opens without the wait, as Laper's (Radix's skipDelayDuration). */
const TOOLTIP_SKIP = 300

/**
 * What the controls share across the app, set once around it: what the app gives (how it
 * explains a failure, the words the primitives say for themselves), and laper2's own: a tooltip
 * opened within 300ms of another closing skips its wait, and the stack toasts are shown in.
 */
export function UiProvider({ children, ...given }: UiProviderProps) {
  return (
    <UiScope {...given}>
      <Tooltip.Provider timeout={TOOLTIP_SKIP}>
        <ToastProvider>{children}</ToastProvider>
      </Tooltip.Provider>
    </UiScope>
  )
}
