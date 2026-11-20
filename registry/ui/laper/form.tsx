import { Form as BaseForm } from '@base-ui/react/form'

import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { saveButtonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'

// How a form saves: docs/laper.md → Saving. Typed values are a draft (the contract's useDraft)
// until the one Save, in the form's footer (a dialog's DialogFormFooter or a PageForm's own),
// which is pressable only once the draft has changed and every required field is filled; a
// toast confirms the save. It draws no way back to what was last saved, as Laper has none.

/** Why a form's last action failed, set beside its Save. */
function FormError({ children }: { children: React.ReactNode }) {
  return (
    <span role="alert" className="text-caption text-ink-danger">
      {children}
    </span>
  )
}

/**
 * A form's footer, as Laper's settings footer is: under a hairline, its one Save on the left,
 * primary and medium, submitting the form, and why it failed beside it. Save is disabled
 * until the draft is ready, and while it saves shows a spinner before its word, as a loading Button does.
 */
function Footer({ form, label, className }: { form: DraftState; label: React.ReactNode; className: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-3 border-t border-line px-6 py-4 ${className}`}>
      <Button {...saveButtonProps(form)} variant="primary" size="md">
        {label}
      </Button>
      {form.error && <FormError>{form.error}</FormError>}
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
 * when the form is short, and is pinned there while a long one scrolls under it.
 */
export function PageForm(props: PageFormProps) {
  const labels = useLabels()
  return (
    <BaseForm onSubmit={props.onSubmit} className={PAGE_FORM}>
      {props.children}
      <Footer form={props.form} label={labels.save} className={PAGE_FOOTER} />
    </BaseForm>
  )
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
