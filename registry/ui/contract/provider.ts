import type { Explain } from './explain'
import type { Labels } from './labels'

/**
 * What an app sets once around itself, whatever style draws it: how it explains a failure
 * (`explain`), and the words the primitives say for themselves (`labels`), English unless
 * given. A style's UiProvider takes these and sets beside them what its own controls share.
 */
export interface UiProviderProps {
  explain?: Explain
  labels?: Labels
  children: React.ReactNode
}
