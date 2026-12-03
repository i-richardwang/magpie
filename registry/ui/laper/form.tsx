import { Form as BaseForm } from '@base-ui/react/form'

import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { SaveFailure, saveButtonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'

// How a form saves: docs/laper.md → Saving. Typed values are a draft (the contract's useDraft)
// until the one Save, in the form's footer (a dialog's DialogFormFooter or a PageForm's own),
// which is pressable only once the draft has changed and every required field is filled; a
// toast confirms the save. It draws no way back to what was last saved, as Laper has none.

/**
 * A form's footer, as Laper's settings footer is: under a hairline, its one Save on the left,
 * primary and medium, submitting the form, and why it failed beside it. Save is disabled
 * until the draft is ready, and while it saves shows a spinner before its word, as a loading Button does.
 */
function Footer({
  form,
  label,
  className,
  ref,
}: {
  form: DraftState
  label: React.ReactNode
  className: string
  ref?: React.Ref<HTMLDivElement> | undefined
}) {
  return (
    <div ref={ref} className={`flex flex-wrap items-center gap-3 border-t border-line px-6 py-4 ${className}`}>
      <Button {...saveButtonProps(form)} variant="primary" size="md">
        {label}
      </Button>
      <SaveFailure form={form} className="text-caption text-ink-danger" />
    </div>
  )
}

/** The foot of a form in a dialog (DialogForm), kept in view under its body, as Laper's settings Profile tab. `children` is Save's label, where it is not Save. */
export function DialogFormFooter({ form, children }: DialogFormFooterProps) {
  const labels = useLabels()
  return <Footer form={form} label={children ?? labels.save} className="shrink-0" />
}

/**
 * A form on a page, as Laper's settings panel holds one, closed by its one Save: it takes what
 * is left of the page below what comes before it, so its footer rests at the foot of the panel
 * when the form is short, and is pinned there while a long one scrolls under it, the page
 * bringing what the keyboard reaches into view above it (pinFoot).
 */
export function PageForm(props: PageFormProps) {
  const labels = useLabels()
  return (
    <BaseForm onSubmit={props.onSubmit} className={PAGE_FORM}>
      {props.children}
      <Footer ref={pinFoot} form={props.form} label={labels.save} className={PAGE_FOOTER} />
    </BaseForm>
  )
}

/**
 * A ref for a footer pinned over the foot of what scrolls it: the scroller is told how tall the
 * footer stands (`--pinned-foot`), whatever it holds (a reason Save failed, run to a second
 * line), so what the keyboard brings into view there is brought above it (scroll-room).
 */
function pinFoot(footer: HTMLElement | null) {
  let scroller = footer?.parentElement
  while (scroller && !/auto|scroll/.test(getComputedStyle(scroller).overflowY)) scroller = scroller.parentElement
  if (!footer || !scroller) return
  const room = scroller
  const observer = new ResizeObserver(() => room.style.setProperty('--pinned-foot', `${footer.offsetHeight}px`))
  observer.observe(footer)
  return () => {
    observer.disconnect()
    room.style.removeProperty('--pinned-foot')
  }
}

/**
 * A PageForm while its values are first read, hidden from assistive technology: its sections
 * held, and no footer, as Laper's settings panel shows none until the form is there to save.
 */
export function PageFormSkeleton({ children }: PageFormSkeletonProps) {
  return (
    <div aria-hidden="true" className={PAGE_FORM}>
      {children}
    </div>
  )
}

/** A page form's column: its sections a page's gap apart, filling the rest of the page. */
const PAGE_FORM = 'flex flex-1 flex-col gap-4'

/**
 * Where a page form's footer sits: at the foot of the form, so of the panel, and pinned at the
 * bottom of the view while the form scrolls, reaching the page's edges and foot through the
 * page's padding (page-body's --gutter and --page-foot).
 */
const PAGE_FOOTER = 'sticky bottom-0 z-(--layer-sticky) mt-auto -mx-(--gutter) -mb-(--page-foot) bg-page'
