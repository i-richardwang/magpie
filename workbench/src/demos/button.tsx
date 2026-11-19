import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon, Trash } from '../demo'

export const title = 'Button'
export const group = 'Actions'

const Mark = () => <Icon d="M12 5v14M5 12h14" />

export default function ButtonDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Variants">
        <ui.Button>Secondary</ui.Button>
        <ui.Button variant="primary">Primary</ui.Button>
        <ui.Button variant="ghost">Ghost</ui.Button>
        <ui.Button variant="danger">Danger</ui.Button>
      </Case>
      <Case title="Sizes">
        <ui.Button size="sm">Small</ui.Button>
        <ui.Button size="md">Medium</ui.Button>
        <ui.Button size="lg">Large</ui.Button>
      </Case>
      <Case title="With an icon, and an icon alone">
        <ui.Button icon={<Mark />}>New report</ui.Button>
        <ui.Button variant="primary" icon={<Mark />}>
          New report
        </ui.Button>
        <ui.Button aria-label="New report" icon={<Mark />} />
      </Case>
      <Case
        title="Loading and disabled"
        note="Loading or disabled, a button stays in the Tab order, is said to be unavailable, and takes no press; loading, it keeps its place."
      >
        <ui.Button loading>Saving</ui.Button>
        <ui.Button variant="primary" loading>
          Saving
        </ui.Button>
        <ui.Button disabled>Disabled</ui.Button>
        <ui.Button variant="primary" disabled>
          Disabled
        </ui.Button>
        <ui.Button variant="ghost" disabled>
          Disabled
        </ui.Button>
        <ui.Button variant="danger" disabled>
          Disabled
        </ui.Button>
      </Case>
      <Case title="Loading in each look and size, with an icon and without">
        <ui.Button size="sm" loading>
          Download
        </ui.Button>
        <ui.Button size="sm" loading icon={<Mark />}>
          Upload
        </ui.Button>
        <ui.Button variant="ghost" size="sm" loading>
          Load more
        </ui.Button>
        <ui.Button loading icon={<Mark />}>
          New report
        </ui.Button>
        <ui.Button variant="primary" loading icon={<Mark />}>
          New report
        </ui.Button>
        <ui.Button variant="danger" loading icon={<Trash />}>
          Delete
        </ui.Button>
      </Case>
      <Case title="A link drawn as a button">
        <ui.ButtonLink href="#/button">Read more</ui.ButtonLink>
        <ui.ButtonLink variant="primary" href="#/button">
          Read more
        </ui.ButtonLink>
      </Case>
    </>
  )
}
