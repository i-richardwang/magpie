import { Pencil, Trash2 } from 'lucide-react'
import { useState } from 'react'

import type { AccordionProps } from '../../../../registry/ui/wren/accordion'
import { Accordion } from '../../../../registry/ui/wren/accordion'
import { Button } from '../../../../registry/ui/wren/button'
import { Collapsible } from '../../../../registry/ui/wren/collapsible'
import { IconButton } from '../../../../registry/ui/wren/icon-button'
import { ScrollArea } from '../../../../registry/ui/wren/scroll-area'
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

/** Two sections, the first open, its heading long enough to wrap in a narrow column and an action at its end. */
const PAIR = [
  {
    value: 'one',
    title: 'Who can read the reports this workspace sends, and for how long',
    children: 'Every member, for thirty days after a report goes out. The words start where the heading’s do.',
    action: <IconButton label="Edit" icon={<Pencil />} size="sm" />,
  },
  { value: 'two', title: 'Retention', children: 'Ninety days.' },
]

const LOOKS: NonNullable<AccordionProps['variant']>[] = ['borderless', 'filled', 'outlined']
const MARKS: NonNullable<AccordionProps['indicator']>[] = ['start', 'end', 'inline', 'none']

export default function AccordionDemo() {
  const [open, setOpen] = useState<string[]>(['advanced'])
  return (
    <>
      <Case
        title="On the page"
        note="The headings, their marks first, line up with the text above, and an open section's text with its heading's words; the fill under the pointer reaches 8px past the heading. An action shows at a heading's end under the pointer or the focus; a section that cannot be opened is greyed."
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
                'The heading, its mark first, lines up with the text above, and this text with its words, while the fill under the pointer reaches 8px past it, so the target is larger than the heading.',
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
        note="Each heading a faint tile, a step deeper under the pointer; an open section's text starts under its heading's words, as far from its own tile as from the next. Opening one section closes the other."
        layout="stack"
      >
        <Accordion
          variant="filled"
          multiple={false}
          defaultValue={['active']}
          items={[
            {
              value: 'active',
              title: 'Active tasks',
              children:
                'Three tasks are running: the weekly digest, the archive sweep and the export of last month’s reports, which will finish within the hour.',
            },
            { value: 'done', title: 'Completed tasks', children: 'Nothing completed this week.' },
            { value: 'failed', title: 'Failed tasks', children: 'None.' },
          ]}
        />
      </Case>
      <Case title="Edged" note="The sections rows of one rounded box, parted by a line." layout="stack">
        <Accordion variant="outlined" defaultValue={['what']} items={QUESTIONS} />
        <Accordion variant="outlined" indicator="end" defaultValue={['what']} items={QUESTIONS} />
      </Case>
      <Case
        title="Every look, and every place of its mark"
        note="In each, an open section's text starts where its heading's words do; a heading that wraps keeps a mark at its start or its end, and what acts on its section, on its first line's middle, and a mark after its words on their last line."
        layout="wide"
      >
        <div className="grid grid-cols-[repeat(auto-fill,minmax(15rem,1fr))] gap-x-10 gap-y-8">
          {LOOKS.flatMap((look) =>
            MARKS.map((mark) => (
              <div key={`${look}-${mark}`} className="grid gap-2">
                <p className="text-caption text-ink-2">
                  {look}, {mark}
                </p>
                <Accordion variant={look} indicator={mark} defaultValue={['one']} items={PAIR} />
              </div>
            )),
          )}
        </div>
      </Case>
      <Case
        title="A small triangle after the words"
        note="The headings stay within the list, and their words and an open section's text stand as far in from it."
        layout="stack"
      >
        <Accordion
          indicator="inline"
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
        note="An open section cuts off nothing it holds, so a control at its edge shows its ring whole."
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
        <Accordion
          variant="filled"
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
      <Case
        title="One inside another"
        note="An Accordion and a Collapsible in an open section: each lines up with the words of the heading it stands under, and each section folds on its own height."
        layout="stack"
      >
        <Accordion
          variant="outlined"
          defaultValue={['billing']}
          items={[
            {
              value: 'billing',
              title: 'Billing',
              children: (
                <div className="grid gap-2">
                  <p>Invoices go to the owner at the start of each month.</p>
                  <Accordion
                    defaultValue={['card']}
                    items={[
                      { value: 'card', title: 'Card on file', children: 'Visa ending 4242, valid until March.' },
                      { value: 'address', title: 'Billing address', children: '1 Harbour Street, Leith.' },
                    ]}
                  />
                  <Collapsible defaultOpen summary="Past invoices">
                    November · October · September
                  </Collapsible>
                </div>
              ),
            },
            { value: 'plan', title: 'Plan', children: 'Team, ten seats.' },
          ]}
        />
      </Case>
      <Case
        title="In what cuts off at its edge"
        note="Inside a scrolling area a heading's fill stays within it, its words 8px in, and an open section's text starts under them."
        layout="stack"
      >
        <div className="h-64 rounded-lg border border-line">
          <ScrollArea className="h-full">
            <Accordion defaultValue={['one']} items={PAIR} />
            <Accordion indicator="end" defaultValue={['what']} items={QUESTIONS} />
          </ScrollArea>
        </div>
      </Case>
    </>
  )
}
