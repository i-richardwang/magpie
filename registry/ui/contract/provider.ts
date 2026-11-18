import type { Explain } from './explain'
import type { Labels } from './labels'

/**
 * What an app sets once around itself, whatever style draws it: how it explains a failure
 * (`explain`), and the words the primitives say for themselves (`labels`), English unless
 * given. A style's UiProvider takes these and sets beside them what its own controls share,
 * and the stack its toasts are shown in, which `useToast()` (toast.tsx) needs around it.
 */
export interface UiProviderProps {
  /** How a failure is put in the app's words; where it has none for one, what reports it says only what was being done. */
  explain?: Explain | undefined
  /** The words the primitives say for themselves: `ENGLISH` unless given, `CHINESE`, or the app's own. */
  labels?: Labels | undefined
  children: React.ReactNode
}
