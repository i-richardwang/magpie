import { Download } from 'lucide-react'

import { Descriptions, DescriptionsSkeleton } from '../../../../registry/ui/wren/descriptions'
import { IconButton } from '../../../../registry/ui/wren/icon-button'
import { Section } from '../../../../registry/ui/wren/section'
import { Case } from '../../demo'

export const title = 'Descriptions'

const FILE = [
  { key: 'name', label: 'File name', children: 'weekly-sales.pdf' },
  { key: 'size', label: 'Size', children: '2.4 MB' },
  { key: 'uploaded', label: 'Uploaded', children: '2026-09-24 14:03' },
]

const STATS = [
  { key: 'words', label: 'Words', children: '3,482' },
  { key: 'source', label: 'Source', children: 'Upload' },
  { key: 'chars', label: 'Chars', children: '18,904' },
  { key: 'lines', label: 'Lines', children: '1–212' },
]

const TOKEN = [
  { key: 'name', label: 'Name', children: 'Reporting token' },
  { key: 'key', label: 'Key', children: 'tok_••••••••3kQ' },
  { key: 'type', label: 'Type', children: 'OAuth' },
]

const FIGURES = [
  { key: 'epochs', label: 'Epochs', children: '120' },
  { key: 'batch', label: 'Batch size', children: '16' },
  { key: 'rate', label: 'Learning rate', children: '0.0003' },
]

export default function DescriptionsDemo() {
  return (
    <>
      <Case title="Two columns" note="Each name followed by a colon, unless told otherwise." layout="wide">
        <Descriptions items={STATS} column={2} />
      </Case>
      <Case
        title="Under a title, with an action"
        note="Names set in a column of a given width, so lists one under another line up."
        layout="wide"
      >
        <Descriptions
          title="Basic info"
          extra={<IconButton label="Download" icon={<Download />} />}
          items={FILE}
          colon={false}
          labelWidth={120}
        />
      </Case>
      <Case title="Boxed" layout="wide">
        <Descriptions items={TOKEN} bordered />
      </Case>
      <Case title="Boxed, two columns, one across both" layout="wide">
        <Descriptions
          items={[...STATS.slice(0, 2), { key: 'note', label: 'Note', children: 'Read once a week', span: 2 }]}
          column={2}
          bordered
        />
      </Case>
      <Case
        title="Boxed, three columns, with long values"
        note="Every cell ruled from the ones beside and above it; a value with no spaces breaks where it must."
        layout="wide"
      >
        <Descriptions
          items={[
            ...STATS,
            { key: 'path', label: 'Path', children: '/reports/2026/weekly-sales-by-region-and-channel-final-v3.pdf' },
            { key: 'owner', label: 'Owner', children: 'Ada Lin, for the sales team' },
          ]}
          column={3}
          bordered
        />
      </Case>
      <Case
        title="Boxed, in a section's card"
        note="Inside a frame its edge goes, a frame in a frame; its rules and its names' fill stay."
        layout="wide"
      >
        <Section title="Token" content="figure">
          <Descriptions items={TOKEN} bordered />
        </Section>
      </Case>
      <Case title="A list of numbers" note="Each value at the end of its row, in figures of one width." layout="stack">
        <Descriptions items={FIGURES} colon={false} justified />
      </Case>
      <Case title="While it loads" note="Its names and values held in their places." layout="stack">
        <DescriptionsSkeleton rows={3} />
        <DescriptionsSkeleton rows={2} justified />
      </Case>
    </>
  )
}
