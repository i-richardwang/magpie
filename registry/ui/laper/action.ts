import { useState } from 'react'

import { useExplain } from '../contract/explain'
import { useToast } from '../contract/toast'

// A press outside any form, as a page's refresh or a list's inline choice: what is under way,
// as whatever the caller shows it by (a name, or the choice being saved), and on failure a
// toast saying what failed and, when the app can explain it, why, as Laper's requests report
// themselves, while the page keeps what it showed. A form says its failure in place instead,
// through useDraft.

export function useAction<P>() {
  const [pending, setPending] = useState<P | null>(null)
  const toast = useToast()
  const explain = useExplain()
  const run = async (what: P, action: () => Promise<unknown>, failed: string) => {
    setPending(what)
    try {
      await action()
    } catch (cause) {
      toast({ tone: 'danger', title: failed, description: explain(cause) })
    } finally {
      setPending(null)
    }
  }
  return { pending, run }
}
