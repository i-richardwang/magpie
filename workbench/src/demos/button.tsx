import { Fragment, useState } from 'react'

import type { ButtonSize, ButtonVariant } from '../../../registry/ui/contract/button'
import type { Style } from '../../../registry/ui/contract/components'
import { Case, Plus } from '../demo'

export const title = 'Button'
export const group = 'Actions'

const VARIANTS: ReadonlyArray<ButtonVariant> = ['secondary', 'primary', 'ghost', 'danger']
const SIZES: ReadonlyArray<ButtonSize> = ['sm', 'md', 'lg']

/** Each look in each size, with an icon and without, all at work while Loading is ticked. */
function Loading({ ui }: { ui: Style }) {
  const [loading, setLoading] = useState(false)
  return (
    <Case
      title="Loading in each look and size, with an icon and without"
      note="Tick Loading: each is at work, the sign of work in its icon's place or over its words, and keeps its box."
      layout="stack"
    >
      <ui.Checkbox checked={loading} onCheckedChange={setLoading}>
        Loading
      </ui.Checkbox>
      {SIZES.map((size) => (
        <div key={size} className="flex flex-wrap items-center gap-4">
          {VARIANTS.map((variant) => (
            <Fragment key={variant}>
              <ui.Button variant={variant} size={size} loading={loading}>
                Download
              </ui.Button>
              <ui.Button variant={variant} size={size} loading={loading} icon={<Plus />}>
                New report
              </ui.Button>
            </Fragment>
          ))}
        </div>
      ))}
    </Case>
  )
}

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
        <ui.Button icon={<Plus />}>New report</ui.Button>
        <ui.Button variant="primary" icon={<Plus />}>
          New report
        </ui.Button>
        <ui.Button aria-label="New report" icon={<Plus />} />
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
      <Loading ui={ui} />
      <Case title="A link drawn as a button">
        <ui.ButtonLink href="#/button">Read more</ui.ButtonLink>
        <ui.ButtonLink variant="primary" href="#/button">
          Read more
        </ui.ButtonLink>
      </Case>
    </>
  )
}
