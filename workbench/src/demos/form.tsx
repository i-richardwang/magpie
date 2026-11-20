import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import type { DraftState } from '../../../registry/ui/contract/form'
import { useDraft } from '../../../registry/ui/contract/form'
import { Case, wait } from '../demo'
import { AppFrame, AppWindow } from '../frame'

export const title = 'PageForm'
export const group = 'Forms'

const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'Français' },
]

/** A draft held in one state, to show what a footer makes of it. */
const held = (state: Partial<DraftState> = {}): DraftState => ({
  ready: false,
  changed: false,
  saving: false,
  error: null,
  reset: () => {},
  ...state,
})

/** The settings page as an app's route draws it, in the app's frame. */
function SettingsPage({ ui, children }: { ui: Style; children: React.ReactNode }) {
  return (
    <AppFrame ui={ui} className="h-130">
      <ui.Page title="Settings">{children}</ui.Page>
    </AppFrame>
  )
}

/** The fields of the workspace's settings, each change going to `patch`. */
function Fields({
  ui,
  draft,
  patch,
}: {
  ui: Style
  draft: { name: string; language: string }
  patch: (values: Partial<{ name: string; language: string }>) => void
}) {
  return (
    <ui.Section title="Workspace" description="How the workspace is named and read.">
      <ui.FieldGroup>
        <ui.SettingRow label="Name" hint="Shown at the foot of every report." missing="A name is needed.">
          <ui.Input required value={draft.name} onValueChange={(name) => patch({ name })} />
        </ui.SettingRow>
        <ui.SettingRow label="Language" width="select">
          <ui.Select value={draft.language} onValueChange={(language) => patch({ language })} options={LANGUAGES} />
        </ui.SettingRow>
      </ui.FieldGroup>
    </ui.Section>
  )
}

/** The settings saved for a second; a name of "Taken" is refused, to show a failure. */
function Live({ ui }: { ui: Style }) {
  const form = useDraft({ name: 'North office', language: 'en' }, { filled: (draft) => draft.name.trim() !== '' })
  return (
    <SettingsPage ui={ui}>
      <ui.PageForm
        form={form}
        onSubmit={(event) => {
          event.preventDefault()
          if (!form.ready) return
          void form.save(
            async (draft) => {
              await wait(1000)
              if (draft.name.trim() === 'Taken') throw new Error('taken')
            },
            { done: 'Settings saved', failed: 'That name is taken.' },
          )
        }}
      >
        <Fields ui={ui} draft={form.draft} patch={form.patch} />
      </ui.PageForm>
    </SettingsPage>
  )
}

/** The settings held in one state. */
function Held({ ui, form }: { ui: Style; form: DraftState }) {
  return (
    <SettingsPage ui={ui}>
      <ui.PageForm form={form} onSubmit={(event) => event.preventDefault()}>
        <Fields ui={ui} draft={{ name: 'North office', language: 'en' }} patch={() => {}} />
      </ui.PageForm>
    </SettingsPage>
  )
}

/** A project renamed in a dialog, saved for a second. */
function Rename({ ui }: { ui: Style }) {
  const [open, setOpen] = useState(false)
  const [saved, setSaved] = useState('North office')
  return (
    <>
      <ui.Button onClick={() => setOpen(true)}>Rename {saved}</ui.Button>
      <ui.Dialog title="Rename project" open={open} onOpenChange={setOpen}>
        {open && <RenameForm ui={ui} name={saved} onSaved={setSaved} onClose={() => setOpen(false)} />}
      </ui.Dialog>
    </>
  )
}

function RenameForm(props: { ui: Style; name: string; onSaved: (name: string) => void; onClose: () => void }) {
  const { ui } = props
  const form = useDraft({ name: props.name }, { filled: (draft) => draft.name.trim() !== '' })
  return (
    <ui.DialogForm
      onSubmit={(event) => {
        event.preventDefault()
        if (!form.ready) return
        void form.save(
          async (draft) => {
            await wait(1000)
            props.onSaved(draft.name)
          },
          { done: 'Project renamed', failed: "Couldn't rename the project.", leave: props.onClose },
        )
      }}
    >
      <ui.DialogBody>
        <ui.SettingRow label="Name" missing="A name is needed.">
          <ui.Input required value={form.draft.name} onValueChange={(name) => form.patch({ name })} />
        </ui.SettingRow>
      </ui.DialogBody>
      <ui.DialogFormFooter form={form}>Rename</ui.DialogFormFooter>
    </ui.DialogForm>
  )
}

export default function FormDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case
        title="Settings saved by their one Save"
        note="Save is offered once something has changed and the name is filled. Name it Taken to see a save fail."
        layout="wide"
      >
        <AppWindow initial="/overview" shell={() => <Live ui={ui} />} />
      </Case>
      <Case title="Nothing changed" layout="wide">
        <AppWindow initial="/overview" shell={() => <Held ui={ui} form={held()} />} />
      </Case>
      <Case title="Changed, and ready to save" layout="wide">
        <AppWindow initial="/overview" shell={() => <Held ui={ui} form={held({ changed: true, ready: true })} />} />
      </Case>
      <Case title="Saving" layout="wide">
        <AppWindow initial="/overview" shell={() => <Held ui={ui} form={held({ changed: true, saving: true })} />} />
      </Case>
      <Case title="The save failed" layout="wide">
        <AppWindow
          initial="/overview"
          shell={() => (
            <Held ui={ui} form={held({ changed: true, ready: true, error: "Couldn't save the settings." })} />
          )}
        />
      </Case>
      <Case title="While its values are first read" layout="wide">
        <AppWindow
          initial="/overview"
          shell={() => (
            <SettingsPage ui={ui}>
              <ui.PageFormSkeleton>
                <ui.Section title={<ui.Skeleton className="h-4 w-24" />}>
                  <ui.FieldGroup>
                    {['name', 'language'].map((row) => (
                      <ui.SettingRow
                        key={row}
                        label={<ui.Skeleton className="h-3.5 w-24" />}
                        hint={<ui.Skeleton className="h-3 w-36" />}
                      >
                        <ui.Skeleton className="h-9 w-full" />
                      </ui.SettingRow>
                    ))}
                  </ui.FieldGroup>
                </ui.Section>
              </ui.PageFormSkeleton>
            </SettingsPage>
          )}
        />
      </Case>
      <Case
        title="A form in a dialog"
        note="While it holds a form, a press outside does not close the dialog; Escape and Cancel still do."
      >
        <Rename ui={ui} />
      </Case>
    </>
  )
}
