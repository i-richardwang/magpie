import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { Form as BaseForm } from '@base-ui/react/form'

import type { DialogFormFooterProps, DraftState, PageFormProps, PageFormSkeletonProps } from '../contract/form'
import { SaveFailure, saveButtonProps } from '../contract/form'
import { useLabels } from '../contract/labels'
import { Button } from './button'
import { OverlayFooter } from './overlay'

// The contract's forms that save a draft, drawn by styles/cromma/components/form.css: a page's
// Sections over a footer closed as CrommaCode's dialogs are, by a hairline and its one Save; and a
// dialog's foot, Cancel then Save. There is no way back to what was saved and no note that the
// draft is unsaved: a toast says the save went through.

/**
 * A page form's footer: its one Save at the end, pressable once the draft is ready and at work
 * while it saves. Why the last save failed stands at the footer's start.
 */
function PageFormFooter({ form }: { form: DraftState }) {
  const labels = useLabels()
  return (
    <div className="cromma-form-footer">
      <SaveFailure form={form} className="cromma-form-failure" />
      <Button {...saveButtonProps(form)} variant="primary">
        {labels.save}
      </Button>
    </div>
  )
}

export function PageForm(props: PageFormProps) {
  return (
    <BaseForm onSubmit={props.onSubmit} className="cromma-form-page">
      {props.children}
      <PageFormFooter form={props.form} />
    </BaseForm>
  )
}

/** A PageForm while its values are first read: its Sections held, and no footer. */
export function PageFormSkeleton({ children }: PageFormSkeletonProps) {
  return (
    <div aria-hidden="true" className="cromma-form-page">
      {children}
    </div>
  )
}

/**
 * A DialogForm's foot: Cancel, which closes the dialog and changes nothing, then Save, pressable
 * once the draft is ready, at work while it saves, and both still while it does. Why the last
 * save failed stands at the foot's start.
 */
export function DialogFormFooter({ form, children }: DialogFormFooterProps) {
  const labels = useLabels()
  return (
    <OverlayFooter>
      <SaveFailure form={form} className="cromma-form-failure" />
      <BaseDialog.Close disabled={form.saving} render={<Button variant="secondary" />}>
        {labels.cancel}
      </BaseDialog.Close>
      <Button {...saveButtonProps(form)} variant="primary">
        {children ?? labels.save}
      </Button>
    </OverlayFooter>
  )
}
