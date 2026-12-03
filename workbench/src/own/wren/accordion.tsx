import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'

import { Accordion } from '../../../../registry/ui/wren/accordion'
import { Button } from '../../../../registry/ui/wren/button'
import { IconButton } from '../../../../registry/ui/wren/icon-button'
import { Case } from '../../demo'

export const title = 'Accordion'

const QUESTIONS = [
  {
    value: 'what',
    title: 'What is a workspace?',
    children: 'A workspace keeps the files, readers and settings of one team together, apart from every other team.',
  },
  { value: 'formats', title: 'Which formats are supported?', children: 'PDF, Word, Markdown and plain text.' },
  { value: 'host', title: 'Can I host it myself?', children: 'Yes: one container and a database is all it needs.' },
]

export default function AccordionDemo() {
  const [open, setOpen] = useState<string[]>(['advanced'])
  return (
    <>
      <Case
        title="On the page"
        note="The headings' words line up with the text above; the fill under the pointer reaches 8px past them. An action shows at a heading's end under the pointer or the focus; a section that cannot be opened is greyed."
        layout="stack"
      >
        <p className="text-ink-2">A paragraph of running text, to line the headings below up with.</p>
        <Accordion
          value={open}
          onValueChange={setOpen}
          items={[
            {
              value: 'advanced',
              title: 'Advanced options',
              children:
                'The heading’s words line up with the text above, while the fill under the pointer reaches 8px past them, so the target is larger than the words.',
            },
            {
              value: 'publish',
              title: 'Publish settings',
              children: 'Who can see a page, and when it goes out.',
              action: (
                <>
                  <IconButton label="Rename" icon={<Pencil />} size="sm" />
                  <IconButton label="Delete" icon={<Trash2 />} size="sm" />
                </>
              ),
            },
            { value: 'danger', title: 'Danger zone', children: 'Delete the workspace.', disabled: true },
          ]}
        />
      </Case>
      <Case
        title="On a fill, one open at a time"
        note="Each heading a faint tile, a step deeper under the pointer; opening one section closes the other."
        layout="stack"
      >
        <Accordion
          variant="filled"
          multiple={false}
          defaultValue={['active']}
          items={[
            { value: 'active', title: 'Active tasks', children: 'The section stays outside the heading’s tile.' },
            { value: 'done', title: 'Completed tasks', children: 'Nothing completed this week.' },
          ]}
        />
      </Case>
      <Case title="Edged" note="The sections rows of one rounded box, parted by a line." layout="stack">
        <Accordion variant="outlined" defaultValue={['what']} items={QUESTIONS} />
        <Accordion variant="outlined" indicator="end" defaultValue={['what']} items={QUESTIONS} />
      </Case>
      <Case
        title="A small triangle after the words"
        note="The headings stay within the list, here 4px apart."
        layout="stack"
      >
        <Accordion
          indicator="inline"
          className="gap-1"
          defaultValue={['today', 'yesterday']}
          items={[
            { value: 'today', title: 'Today', children: 'Design review · Roadmap sync · Retro' },
            { value: 'yesterday', title: 'Yesterday', children: 'Usage audit · Release notes' },
            { value: 'week', title: 'This week', children: 'Planning' },
          ]}
        />
      </Case>
      <Case
        title="Holding controls"
        note="An open section cuts off nothing it holds, so a control at its edge shows its ring whole, here where the section has no room of its own round what it holds."
        layout="stack"
      >
        <Accordion
          indicator="inline"
          defaultValue={['members']}
          items={[
            {
              value: 'members',
              title: 'Members',
              children: (
                <div className="flex flex-wrap gap-2">
                  <Button size="sm">Invite</Button>
                  <Button size="sm" variant="ghost">
                    Export the list
                  </Button>
                </div>
              ),
            },
            { value: 'roles', title: 'Roles', children: 'Owner, editor and reader.' },
          ]}
        />
      </Case>
      <Case title="No mark" layout="stack">
        <Accordion
          indicator="none"
          items={[{ value: 'plain', title: 'A heading with no mark', children: 'Opened by its words alone.' }]}
        />
      </Case>
    </>
  )
}
