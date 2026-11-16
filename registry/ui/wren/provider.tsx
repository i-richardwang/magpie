import { EXPLAIN, UNEXPLAINED } from '../contract/explain'
import { ENGLISH, LABELS } from '../contract/labels'
import type { UiProviderProps } from '../contract/provider'

/**
 * What the controls share across the app, set once around it: what the app gives, how it
 * explains a failure and the words the primitives say for themselves.
 */
export function UiProvider(props: UiProviderProps) {
  const { explain = UNEXPLAINED, labels = ENGLISH, children } = props
  return (
    <EXPLAIN value={explain}>
      <LABELS value={labels}>{children}</LABELS>
    </EXPLAIN>
  )
}
