import { useState } from 'react'

import { Page, Section } from '../components/ui'
import { Accordion } from '../components/ui/wren/accordion'
import { CodeBlock } from '../components/ui/wren/code-block'
import { Collapsible } from '../components/ui/wren/collapsible'
import { DropZone, DropZoneFile } from '../components/ui/wren/drop-zone'
import { FilterButton, FilterChip, FilterChips, FilterToggle } from '../components/ui/wren/filter-chips'

// What only wren has. Nothing shows it; it is here to be type-checked and built with wren.

export function Imports() {
  const [files, setFiles] = useState<File[]>([])
  const [team, setTeam] = useState<string | null>('Design')
  const [unread, setUnread] = useState(false)
  return (
    <Page title="Imports">
      <Section title="Files">
        <DropZone multiple accept=".csv" onFiles={(taken) => setFiles([...files, ...taken])}>
          {files.map((file) => (
            <DropZoneFile
              key={file.name}
              name={file.name}
              size={file.size}
              status="done"
              onRemove={() => setFiles(files.filter((kept) => kept !== file))}
            />
          ))}
        </DropZone>
      </Section>
      <Section title="Filters">
        <FilterChips label="Filters" onClear={() => setTeam(null)}>
          <FilterButton value={team ?? undefined}>Team</FilterButton>
          <FilterToggle pressed={unread} onPressedChange={setUnread}>
            Unread
          </FilterToggle>
          {team !== null && (
            <FilterChip label="Team" onRemove={() => setTeam(null)}>
              {team}
            </FilterChip>
          )}
        </FilterChips>
      </Section>
      <Section title="How to import">
        <CodeBlock label="The command" language="sh">
          bun run import reports.csv
        </CodeBlock>
        <Collapsible summary="What a row holds">
          <p>A report's name, its team and the day it was sent.</p>
        </Collapsible>
        <Accordion items={[{ value: 'csv', title: 'Which files', children: <p>Comma-separated files.</p> }]} />
      </Section>
    </Page>
  )
}
