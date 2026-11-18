import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'

import {
  Alert,
  Autocomplete,
  Avatar,
  Button,
  ButtonLink,
  CHINESE,
  Checkbox,
  CheckboxGroup,
  Combobox,
  ConfirmDialog,
  CopyButton,
  CopyField,
  Dialog,
  DialogBody,
  DialogFooter,
  Drawer,
  DrawerBody,
  DrawerFooter,
  Empty,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuLink,
  MenuSeparator,
  Meter,
  NumberField,
  Pagination,
  PasswordInput,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  ScrollArea,
  Segmented,
  Select,
  Sheet,
  SheetBody,
  SheetFooter,
  Skeleton,
  Spinner,
  Status,
  Switch,
  Tab,
  TabLink,
  Table,
  TableCell,
  TableHead,
  TableRow,
  TableSkeleton,
  Tabs,
  TabsList,
  TabsPanel,
  Tag,
  Textarea,
  Toolbar,
  ToolbarButton,
  Tooltip,
  UiProvider,
  useToast,
} from './components/ui'
import './styles.css'

// An app as Magpie meets it, once `bun run fixture` has installed a style here: written
// against the contract alone, so that the same pages are drawn by every style, and with its
// router registered, so that a link drawn as a button is checked against routes whose search
// is typed, as an app's is.

const root = createRootRoute({
  component: () => (
    <UiProvider labels={CHINESE}>
      <Outlet />
    </UiProvider>
  ),
})

const reports = createRoute({
  getParentRoute: () => root,
  path: '/',
  validateSearch: (search: Record<string, unknown>): { page?: number } =>
    typeof search.page === 'number' ? { page: search.page } : {},
  component: Reports,
})

const OWNERS = [
  { value: 'ada', label: 'Ada Lin' },
  { value: 'sam', label: 'Sam Reyes' },
]

function Reports() {
  const { page = 1 } = reports.useSearch()
  const [weekly, setWeekly] = useState(false)
  const [name, setName] = useState('')
  const [period, setPeriod] = useState<'week' | 'month'>('week')
  const [team, setTeam] = useState<'design' | 'sales' | null>(null)
  const [renaming, setRenaming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [sent, setSent] = useState<string[]>(['email'])
  const [format, setFormat] = useState('pdf')
  const [listed, setListed] = useState(1)
  const [copies, setCopies] = useState<number | null>(1)
  const [note, setNote] = useState('')
  const [owner, setOwner] = useState<{ value: string; label: string } | null>(null)
  const [found, setFound] = useState(OWNERS)
  const [subject, setSubject] = useState('')
  const [reading, setReading] = useState(false)
  const [ordering, setOrdering] = useState(false)
  const toast = useToast()
  return (
    // Styled with the contract's role tokens alone, as an app's own pages are.
    <main className="min-h-screen bg-canvas p-6 font-sans text-body text-ink">
      <h1 className="text-title">Reports, page {page}</h1>
      <p className="text-caption text-ink-2">What was sent this week.</p>
      <section className="rounded-lg border border-line bg-page p-4 text-danger">Nothing was sent.</section>
      <Avatar name="Ada Lin" />
      <Segmented
        aria-label="Period"
        value={period}
        onValueChange={setPeriod}
        options={[
          { value: 'week', label: 'Week' },
          { value: 'month', label: 'Month' },
        ]}
      />
      <Skeleton className="h-4 w-40" />
      <Field label="Name" hint="As it is shown on a report." error={name === '' && 'A report needs a name.'}>
        <Input className="max-w-64" value={name} onValueChange={setName} />
      </Field>
      <Field label="Team">
        <Select
          className="max-w-64"
          placeholder="Choose a team"
          value={team}
          onValueChange={setTeam}
          options={[
            { value: null, label: 'Any team' },
            { value: 'design', label: 'Design' },
            { value: 'sales', label: 'Sales' },
          ]}
        />
      </Field>
      <Switch aria-label="Weekly" checked={weekly} onCheckedChange={setWeekly} />
      <Popover aria-label="How often" trigger={<Button>How often</Button>}>
        <Switch aria-label="Weekly" checked={weekly} onCheckedChange={setWeekly} />
      </Popover>
      <Menu trigger={<Button>More</Button>}>
        <MenuItem onClick={() => setRenaming(true)}>Rename</MenuItem>
        <MenuLink render={<Link to="/" search={{ page: 1 }} />}>First page</MenuLink>
        <MenuSeparator />
        <MenuItem variant="danger" onClick={() => setDeleting(true)}>
          Delete
        </MenuItem>
      </Menu>
      <Dialog title="Rename the report" open={renaming} onOpenChange={setRenaming}>
        <DialogBody>
          <Field label="Name">
            <Input value={name} onValueChange={setName} />
          </Field>
        </DialogBody>
        <DialogFooter>
          <Button onClick={() => setRenaming(false)}>Cancel</Button>
          <Button variant="primary" onClick={() => setRenaming(false)}>
            Rename
          </Button>
        </DialogFooter>
      </Dialog>
      <ConfirmDialog
        title="Delete the report?"
        description="It cannot be brought back."
        confirmLabel="Delete report"
        variant="danger"
        open={deleting}
        onOpenChange={setDeleting}
        onConfirm={() => {
          setDeleting(false)
          toast({ title: 'Deleted', description: name })
        }}
      />
      <Tooltip content="Keeps what was typed">
        <Button variant="primary" loading={weekly} onClick={() => toast({ tone: 'danger', title: 'Could not save' })}>
          Save
        </Button>
      </Tooltip>
      <ButtonLink size="sm" render={<Link to="/" search={{ page: page + 1 }} />}>
        Next page
      </ButtonLink>
      <Alert tone="warning" title="Sending is paused" description="Reports are kept until it is turned on again.">
        <Button size="sm">Turn on</Button>
      </Alert>
      <Tabs defaultValue="sent">
        <TabsList aria-label="Reports">
          <Tab value="sent">Sent</Tab>
          <Tab value="drafts">Drafts</Tab>
          <TabLink value="first" render={<Link to="/" search={{ page: 1 }} />}>
            First page
          </TabLink>
        </TabsList>
        <TabsPanel value="sent">
          <Table
            aria-label="Reports sent"
            empty={<Empty title="No reports yet" description="A report shows here once it is sent." />}
            foot={<Pagination page={listed} onPageChange={setListed} total={40} pageSize={10} />}
            head={
              <>
                <TableHead>Report</TableHead>
                <TableHead>State</TableHead>
                <TableHead numeric>Readers</TableHead>
              </>
            }
          >
            <TableRow>
              <TableCell>
                Weekly numbers <Tag tone="info">Beta</Tag>
              </TableCell>
              <TableCell>
                <Status tone="success">Sent</Status>
              </TableCell>
              <TableCell numeric>128</TableCell>
            </TableRow>
            <TableRow>
              <TableCell>Monthly review</TableCell>
              <TableCell>
                <Status tone="danger" aria-label="Failed" />
              </TableCell>
              <TableCell numeric>0</TableCell>
            </TableRow>
          </Table>
        </TabsPanel>
        <TabsPanel value="drafts">
          <TableSkeleton
            rows={3}
            head={
              <>
                <TableHead>Report</TableHead>
                <TableHead numeric>Readers</TableHead>
              </>
            }
          >
            <TableCell>
              <Skeleton className="h-4 w-40" />
            </TableCell>
            <TableCell numeric>
              <Skeleton className="h-4 w-10" />
            </TableCell>
          </TableSkeleton>
        </TabsPanel>
      </Tabs>
      <Field label="Send by">
        <CheckboxGroup value={sent} onValueChange={setSent} className="flex gap-4">
          <Checkbox value="email">Email</Checkbox>
          <Checkbox value="chat">Chat</Checkbox>
        </CheckboxGroup>
      </Field>
      <Field label="Format">
        <RadioGroup value={format} onValueChange={setFormat} className="flex gap-4">
          <Radio value="pdf">PDF</Radio>
          <Radio value="sheet">Spreadsheet</Radio>
        </RadioGroup>
      </Field>
      <Meter aria-label="Storage used" value={82} tone="warning" className="max-w-64" />
      <Progress aria-label="Sending the report" value={40} size="sm" className="max-w-64" />
      <Spinner aria-label="Loading reports" />
      <ScrollArea fade className="h-24 max-w-64">
        <p>Everyone who follows a report is told when it is sent, and again when it is changed.</p>
      </ScrollArea>
      <Field label="Copies">
        <NumberField className="max-w-64" value={copies} onValueChange={setCopies} min={1} max={9} />
      </Field>
      <Field label="Note">
        <Textarea className="max-w-64" rows={3} value={note} onValueChange={setNote} />
      </Field>
      <Field label="Passphrase">
        <PasswordInput className="max-w-64" autoComplete="new-password" />
      </Field>
      <Combobox
        aria-label="Owner"
        className="max-w-64"
        clearable
        placeholder="Choose an owner"
        searchPlaceholder="Search people"
        value={owner}
        onValueChange={setOwner}
        options={found}
        onSearch={(term) =>
          setFound(OWNERS.filter((option) => option.label.toLowerCase().includes(term.toLowerCase())))
        }
        empty="No one by that name."
      />
      <Autocomplete
        aria-label="Subject"
        className="max-w-64"
        value={subject}
        onValueChange={setSubject}
        options={[{ value: 'Weekly report' }, { value: 'Monthly report' }]}
      />
      <CopyField label="Link to this report" value="https://example.com/reports/1" />
      <CopyButton label="Report number" value="R-0001" />
      <Button onClick={() => setReading(true)}>Read the report</Button>
      <Sheet open={reading} onOpenChange={setReading} title="Weekly report" description="Sent on Monday.">
        <SheetBody>
          <p>Everything that was sent this week.</p>
        </SheetBody>
        <SheetFooter>
          <Button variant="primary" onClick={() => setReading(false)}>
            Done
          </Button>
        </SheetFooter>
      </Sheet>
      <Button onClick={() => setOrdering(true)}>Order copies</Button>
      <Drawer open={ordering} onOpenChange={setOrdering} title="Order copies" description="Printed and sent by Friday.">
        <DrawerBody>
          <p>Two copies of this week's report.</p>
        </DrawerBody>
        <DrawerFooter>
          <Button variant="primary" onClick={() => setOrdering(false)}>
            Order
          </Button>
        </DrawerFooter>
      </Drawer>
      <Toolbar aria-label="Report">
        <ToolbarButton label="Send again" icon={<span aria-hidden="true">↻</span>} onClick={() => setListed(1)} />
      </Toolbar>
    </main>
  )
}

const router = createRouter({ routeTree: root.addChildren([reports]) })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>,
)
