import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'

export const title = 'Avatar'
export const group = 'Data'

const PEOPLE = [
  { name: 'Ada Lin', role: 'Design lead' },
  { name: 'Sam Reyes', role: 'Sales' },
  { name: 'Kim Osei', role: 'Finance' },
  { name: 'Noor Haddad', role: 'Support' },
]

/** Someone's picture, as an app hands one over: a head and shoulders on a sky. */
const PICTURE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" fill="#9cc7e8"/><circle cx="32" cy="26" r="12" fill="#e9b48a"/><path d="M8 64a24 20 0 0 1 48 0z" fill="#3d6b8c"/></svg>',
)}`

export default function AvatarDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="From the name" note="Drawn from the name alone, so the same name is always drawn the same.">
        <ui.Avatar name="Ada Lin" />
        <ui.Avatar name="Sam Reyes" />
        <ui.Avatar name="kim osei" />
        <ui.Avatar name="Maria José García Pérez" />
        <ui.Avatar name="Cher" />
        <ui.Avatar name="王小明" />
        <ui.Avatar name="  Wide   Spaces  " />
      </Case>
      <Case
        title="Beside the name"
        note="It is hidden from assistive technology: the name written beside it is what is read."
        layout="stack"
      >
        {PEOPLE.map((person) => (
          <div key={person.name} className="flex items-center gap-3">
            <ui.Avatar name={person.name} />
            <div className="grid">
              <span className="text-ink">{person.name}</span>
              <span className="text-caption text-ink-2">{person.role}</span>
            </div>
          </div>
        ))}
      </Case>
      <Case title="Given a picture" note="What it is given is drawn in place of what it draws from the name.">
        <ui.Avatar name="Ada Lin">
          <img src={PICTURE} alt="" className="size-full object-cover" />
        </ui.Avatar>
        <ui.Avatar name="Ada Lin" />
      </Case>
      <Case title="In a line of text">
        <p className="flex items-center gap-2 text-ink">
          <ui.Avatar name="Kim Osei" />
          Kim Osei shared Monthly review with Design.
        </p>
      </Case>
    </>
  )
}
