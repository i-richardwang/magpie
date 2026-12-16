import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Form as BaseForm } from '@base-ui/react/form'

import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { SaveFailure, saveButtonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { OverlayFooter } from './overlay'

// The contract's forms that save a draft, drawn by styles/laper2/components/form.css as Laper's
// settings page and its dialogs close theirs: a page's Sections stacked 20px apart over its
// footer, a seam then its one Save at the end; and a dialog's foot, Cancel then Save. Laper has
// no way back to what was saved and no note that the draft is unsaved: a toast says the save
// went through.

/**
 * A page form's footer, as Laper's settings page's: under a seam, its one Save at the end,
 * pressable once the draft is ready and at work while it saves. Why the last save failed stands
 * at the footer's start.
 */
function PageFormFooter({ form }: { form: DraftState }) {
  const labels = useLabels()
  return (
    <div className="laper2-form-footer">
      <SaveFailure form={form} className="laper2-form-failure" />
      <Button {...saveButtonProps(form)} variant="primary">
        {labels.save}
      </Button>
    </div>
  )
}

/** The contract's PageForm: its Sections stacked as Laper's settings page stacks them, then its footer. */
export function PageForm(props: PageFormProps) {
  return (
    <BaseForm onSubmit={props.onSubmit} className="laper2-form-page">
      {props.children}
      <PageFormFooter form={props.form} />
    </BaseForm>
  )
}

/** A PageForm while its values are first read: its Sections held, and no footer, as Laper's settings page waits. */
export function PageFormSkeleton({ children }: PageFormSkeletonProps) {
  return (
    <div aria-hidden="true" className="laper2-form-page">
      {children}
    </div>
  )
}

/**
 * A DialogForm's foot, as Laper's edit dialogs close theirs: Cancel, which closes the dialog
 * and changes nothing, then Save, pressable once the draft is ready, at work while it saves,
 * and both still while it does. Why the last save failed stands at the foot's start.
 */
export function DialogFormFooter({ form, children }: DialogFormFooterProps) {
  const labels = useLabels()
  return (
    <OverlayFooter>
      <span className="laper2-form-dialog-foot">
        <SaveFailure form={form} className="laper2-form-failure" />
        <BaseDialog.Close disabled={form.saving} render={<Button variant="secondary" />}>
          {labels.cancel}
        </BaseDialog.Close>
        <Button {...saveButtonProps(form)} variant="primary">
          {children ?? labels.save}
        </Button>
      </span>
    </OverlayFooter>
  )
}
