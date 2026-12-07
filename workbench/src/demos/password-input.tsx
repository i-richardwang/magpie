import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'PasswordInput'
export const group = 'Forms'

export default function PasswordInputDemo({ ui }: { ui: Style }) {
  const [passphrase, setPassphrase] = useState('')
  const tooShort = passphrase !== '' && passphrase.length < 12
  return (
    <>
      <Case
        title="Empty with a placeholder, and filled"
        note="The button at its end shows the text while it is on."
        layout="stack"
      >
        <ui.Field label="Current password">
          <ui.PasswordInput className="max-w-64" autoComplete="current-password" placeholder="Your password" />
        </ui.Field>
        <ui.Field label="Current password">
          <ui.PasswordInput className="max-w-64" autoComplete="current-password" defaultValue="correct horse" />
        </ui.Field>
      </Case>
      <Case
        title="In a form, among other fields"
        note="As tall as the fields round it, on the same corners, in every state."
        layout="stack"
      >
        <ui.Field label="Email">
          <ui.Input className="max-w-64" type="email" autoComplete="username" defaultValue="ada@example.com" />
        </ui.Field>
        <ui.Field label="Password">
          <ui.PasswordInput className="max-w-64" autoComplete="current-password" defaultValue="correct horse" />
        </ui.Field>
      </Case>
      <Case title="Named by aria-label alone">
        <ui.PasswordInput aria-label="API secret" className="w-64" autoComplete="off" defaultValue="sk-demo-0412" />
      </Case>
      <Case title="Disabled" note="Disabled by the field it is in, and its button with it." layout="stack">
        <ui.Field label="Password" hint="Set by your administrator." disabled>
          <ui.PasswordInput className="max-w-64" defaultValue="locked-password" />
        </ui.Field>
      </Case>
      <Case title="Invalid" note="The error stands while the passphrase is shorter than 12 characters." layout="stack">
        <ui.Field
          label="New passphrase"
          hint="At least 12 characters."
          error={tooShort && `${12 - passphrase.length} more characters.`}
        >
          <ui.PasswordInput
            className="max-w-64"
            autoComplete="new-password"
            value={passphrase}
            onValueChange={setPassphrase}
          />
        </ui.Field>
        <p className="text-caption text-ink-2">{passphrase.length} characters</p>
      </Case>
      <Case
        title="A long password and a long placeholder in a narrow input"
        note="The text scrolls under the button, never beneath it; the placeholder is cut with an ellipsis before it, whether or not the input has the focus."
      >
        <ui.PasswordInput
          aria-label="Recovery phrase"
          className="w-48"
          defaultValue="orbit-lantern-meadow-quartz-ember-willow-harbor"
        />
        <ui.PasswordInput
          aria-label="New recovery phrase"
          className="w-48"
          placeholder="Twelve words or more, none of them your name"
        />
      </Case>
    </>
  )
}
