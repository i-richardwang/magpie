import { FileArchive } from 'lucide-react'
import { useState } from 'react'

import { DropZone, DropZoneFile } from '../../../../registry/ui/wren/drop-zone'
import { Case } from '../../demo'

export const title = 'Drop zone'

interface Taken {
  id: number
  name: string
  size: number
}

export default function DropZoneDemo() {
  const [taken, setTaken] = useState<Taken[]>([])
  return (
    <>
      <Case
        title="At rest"
        note="The whole box opens the file chooser; under the pointer and while files are held over it, its fill and its line deepen."
        layout="stack"
      >
        <DropZone
          multiple
          description="PDF or Word, up to 10 MB each"
          accept=".pdf,.doc,.docx"
          onFiles={(files) =>
            setTaken((list) => [
              ...list,
              ...files.map((file, index) => ({ id: Date.now() + index, name: file.name, size: file.size })),
            ])
          }
        >
          {taken.map((file) => (
            <DropZoneFile
              key={file.id}
              name={file.name}
              size={file.size}
              status="done"
              note="Ready"
              onRemove={() => setTaken((list) => list.filter((each) => each.id !== file.id))}
            />
          ))}
        </DropZone>
      </Case>
      <Case title="Its own words and icon" layout="stack">
        <DropZone
          icon={<FileArchive />}
          title="Drop the archive here"
          description="One .zip exported from another workspace"
          accept=".zip"
          onFiles={() => {}}
        />
      </Case>
      <Case title="Disabled" layout="stack">
        <DropZone disabled description="Uploads are paused while the index is rebuilt" onFiles={() => {}} />
      </Case>
      <Case
        title="Files taken"
        note="On its way with its bar, there, and turned back with the reason in the danger colour; each taken away by its cross."
        layout="stack"
      >
        <DropZone multiple description="PDF or Word, up to 10 MB each" onFiles={() => {}}>
          <DropZoneFile
            name="weekly-sales.pdf"
            size={2_516_582}
            status="uploading"
            progress={0.42}
            note="42%"
            onRemove={() => {}}
          />
          <DropZoneFile name="readers.docx" size={48_230} status="done" note="Ready" onRemove={() => {}} />
          <DropZoneFile
            name="scan-of-the-signed-contract-from-march.pdf"
            size={14_680_064}
            status="error"
            note="Larger than 10 MB"
            onRemove={() => {}}
          />
        </DropZone>
      </Case>
    </>
  )
}
