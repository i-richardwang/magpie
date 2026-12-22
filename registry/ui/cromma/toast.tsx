import { Toast as BaseToast } from '@base-ui/react/toast'

import { useLabels } from '../contract/labels'
import type { ToastTone } from '../contract/toast'
import { ToastRoot } from '../contract/toast'
import { CrossGlyph, Glyph, TickGlyph } from './glyphs'

// Toasts, drawn by styles/cromma/components/toast.css as CrommaCode's: a card at the window's bottom
// right with a raised disc at its start, its title over what it says, and a round close key in a
// ring at its end. Several stand one above another, the newest at the bottom.

/** Each tone's mark: a tick, and CrommaCode's sign for an error. */
const MARKS: Record<ToastTone, React.ReactNode> = {
  success: <TickGlyph />,
  danger: <Glyph d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 8v4.5M12 16v.01" />,
}

/** Where toasts are shown, around everything that raises one. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const labels = useLabels()
  return (
    <ToastRoot>
      {children}
      <BaseToast.Portal>
        <BaseToast.Viewport aria-label={labels.notifications} className="cromma-toast-viewport">
          <ToastStack />
        </BaseToast.Viewport>
      </BaseToast.Portal>
    </ToastRoot>
  )
}

function ToastStack() {
  const { toasts } = BaseToast.useToastManager()
  return toasts.map((item) => <ToastCard key={item.id} item={item} />)
}

function ToastCard({ item }: { item: BaseToast.Root.ToastObject }) {
  const labels = useLabels()
  return (
    <BaseToast.Root toast={item} className="cromma-toast">
      <BaseToast.Content className="cromma-toast-content">
        <span aria-hidden="true" className="cromma-toast-mark">
          {MARKS[(item.type ?? 'success') as ToastTone]}
        </span>
        <div className="cromma-toast-words">
          <BaseToast.Title className="cromma-toast-title" />
          <BaseToast.Description className="cromma-toast-description" />
        </div>
        <BaseToast.Close aria-label={labels.close} className="cromma-toast-close">
          <CrossGlyph />
        </BaseToast.Close>
      </BaseToast.Content>
    </BaseToast.Root>
  )
}
