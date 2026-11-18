import { useState } from 'react'

import { Button } from '../../../../registry/ui/laper/button'
import { SettingRow } from '../../../../registry/ui/laper/field'
import { Input } from '../../../../registry/ui/laper/input'
import { Row, RowList } from '../../../../registry/ui/laper/row-list'
import { Section, SectionEmpty } from '../../../../registry/ui/laper/section'
import { Skeleton } from '../../../../registry/ui/laper/skeleton'
import { Case } from '../../demo'

export const title = 'Section'

export default function SectionDemo() {
  const [retrying, setRetrying] = useState(false)
  return (
    <>
      <Case title="A title and the line under it, settings rows in the card" layout="stack">
        <Section title="Basic info" description="How the workspace is named and reached.">
          <div className="divide-y divide-line">
            <SettingRow label="Name">
              <Input defaultValue="North office" />
            </SettingRow>
            <SettingRow label="Address" hint="Where its pages are reached.">
              <Input defaultValue="north.example.com" />
            </SettingRow>
          </div>
        </Section>
      </Case>
      <Case title="An action against the title" note="A small secondary button, as a section's are." layout="stack">
        <Section
          title="Members"
          action={
            <Button variant="secondary" size="sm">
              Invite
            </Button>
          }
        >
          <RowList>
            <Row>Ada Lin</Row>
            <Row>Sam Reyes</Row>
          </RowList>
        </Section>
      </Case>
      <Case title="What cannot be undone" note="Titled in red." layout="stack">
        <Section tone="danger" title="Danger zone" description="What is done here cannot be undone.">
          <div className="flex items-center justify-between gap-4 px-6 py-6">
            <p className="text-caption">Delete the workspace</p>
            <Button variant="danger" size="md">
              Delete
            </Button>
          </div>
        </Section>
      </Case>
      <Case title="Nothing in the card" layout="stack">
        <Section title="Invoices">
          <SectionEmpty>No invoices yet</SectionEmpty>
        </Section>
      </Case>
      <Case
        title="What could not be read"
        note="Press the button to read it again: it spins for two seconds."
        layout="stack"
      >
        <Section
          title="Invoices"
          failure={{
            retrying,
            onRetry: () => {
              setRetrying(true)
              setTimeout(() => setRetrying(false), 2000)
            },
          }}
        />
      </Case>
      <Case title="While its title is read" layout="stack">
        <Section title={<Skeleton className="h-3.5 w-28" />} description={<Skeleton className="h-3 w-52" />}>
          <div className="px-6 py-6">
            <Skeleton className="w-52" />
          </div>
        </Section>
      </Case>
      <Case title="A figure in the card" note="Inset as a settings row is." layout="stack">
        <Section title="This month" content="figure">
          <p className="text-figure">1,284</p>
        </Section>
      </Case>
    </>
  )
}
