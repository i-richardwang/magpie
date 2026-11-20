import { Tooltip as BaseTooltip } from '@base-ui/react/tooltip'

import type { UiProviderProps } from '../contract/provider'
import { UiScope } from '../contract/provider'
import { ToastProvider } from './toast'

/**
 * What the controls share across the app, set once around it: what the app gives (how it
 * explains a failure, the words the primitives say for themselves), and Laper's own: a tooltip
 * waits Base UI's 600ms, and one opened within 300ms of another closing skips the wait (its kP:
 * delayDuration 600, skipDelayDuration 300), and the stack toasts are shown in.
 */
export function UiProvider({ children, ...given }: UiProviderProps) {
  return (
    <UiScope {...given}>
      <BaseTooltip.Provider timeout={300}>
        <ToastProvider>{children}</ToastProvider>
      </BaseTooltip.Provider>
    </UiScope>
  )
}
