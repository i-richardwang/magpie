import { useState } from 'react'

import { SettingRow } from '../../../../registry/ui/laper/field'
import { DialogFormFooter, PageForm, PageFormSkeleton, useDraft } from '../../../../registry/ui/laper/form'
import { Input } from '../../../../registry/ui/laper/input'
import { Section } from '../../../../registry/ui/laper/section'
import { Skeleton } from '../../../../registry/ui/laper/skeleton'
import { Case, wait } from '../../demo'

export const title = 'Form'

/** A page's frame for a form: the gutter and foot room a page keeps, so the footer reaches its edges. */
function PageFrame({ children }: { children: React.ReactNode }) {
  return (
    <div className="@container relative flex h-96 flex-col overflow-auto rounded-xl border border-line bg-page">
      <div className="page-body flex flex-1 flex-col pt-6 pb-(--page-foot)">{children}</div>
    </div>
  )
}

/** The fields of a workspace's settings, drafts until saved. */
function Fields({ name, onName }: { name: string; onName: (name: string) => void }) {
  return (
    <Section title="Basic info" description="How the workspace is named.">
      <SettingRow label="Name">
        <Input value={name} onValueChange={onName} required />
      </SettingRow>
    </Section>
  )
}

/** A form saved in two seconds: type to make Save pressable, press it, and it spins, then a toast confirms it. */
function SavingForm() {
  const form = useDraft({ name: 'North office' }, { filled: (draft) => draft.name.trim() !== '' })
  return (
    <PageFrame>
      <PageForm
        form={form}
        onSubmit={(event) => {
          event.preventDefault()
          void form.save(() => wait(2000), { done: 'Settings saved', failed: "Couldn't save the settings" })
        }}
      >
        <Fields name={form.draft.name} onName={(name) => form.patch({ name })} />
      </PageForm>
    </PageFrame>
  )
}

/** A form in a state it is held in, to look at. */
function HeldForm({
  ready = false,
  saving = false,
  error = null,
}: {
  ready?: boolean | undefined
  saving?: boolean | undefined
  error?: string | null | undefined
}) {
  const [name, setName] = useState('North office')
  return (
    <PageFrame>
      <PageForm form={{ ready, saving, error }} onSubmit={(event) => event.preventDefault()}>
        <Fields name={name} onName={setName} />
      </PageForm>
    </PageFrame>
  )
}

export default function FormDemo() {
  return (
    <>
      <Case title="A page's form" note="Change the name to press Save; it saves in two seconds." layout="wide">
        <SavingForm />
      </Case>
      <Case title="Nothing changed" layout="wide">
        <HeldForm />
      </Case>
      <Case title="Changed, ready to save" layout="wide">
        <HeldForm ready />
      </Case>
      <Case title="Saving" layout="wide">
        <HeldForm saving />
      </Case>
      <Case title="The save failed" layout="wide">
        <HeldForm error="Couldn't save the settings" />
      </Case>
      <Case title="While the values are read" layout="wide">
        <PageFrame>
          <PageFormSkeleton>
            <Section title={<Skeleton className="h-3.5 w-28" />} description={<Skeleton className="h-3 w-52" />}>
              <div className="px-6 py-6">
                <Skeleton shape="block" className="h-9 w-64" />
              </div>
            </Section>
          </PageFormSkeleton>
        </PageFrame>
      </Case>
      <Case title="A dialog's form footer" note="The same footer, under a dialog's body." layout="stack">
        <div className="rounded-2xl border border-line bg-page">
          <DialogFormFooter form={{ ready: true, saving: false, error: null }} />
        </div>
      </Case>
    </>
  )
}
