import { Tooltip } from '@base-ui/react/tooltip'

import { EXPLAIN, UNEXPLAINED } from '../contract/explain'
import { ENGLISH, LABELS } from '../contract/labels'
import type { UiProviderProps } from '../contract/provider'
import { ToastProvider } from './toast'

/**
 * What the controls share across the app, set once around it: what the app gives (how it
 * explains a failure, the words the primitives say for themselves), and wren's own: a tooltip
 * opened within a moment of another closing skips its wait, and the stack toasts are shown in.
 */
export function UiProvider(props: UiProviderProps) {
  const { explain = UNEXPLAINED, labels = ENGLISH, children } = props
  return (
    <EXPLAIN value={explain}>
      <LABELS value={labels}>
        <Tooltip.Provider>
          <ToastProvider>{children}</ToastProvider>
        </Tooltip.Provider>
      </LABELS>
    </EXPLAIN>
  )
}
