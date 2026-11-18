import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'

import {
  Alert,
  AppShell,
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
  DialogForm,
  DialogFormFooter,
  Drawer,
  DrawerBody,
  DrawerFooter,
  Empty,
  Field,
  FieldGroup,
  IconButton,
  IconButtonLink,
  Input,
  Kbd,
  Menu,
  MenuItem,
  MenuLink,
  MenuSeparator,
  Meter,
  NavButton,
  NavLink,
  NumberField,
  Page,
  PageForm,
  PageFormSkeleton,
  PageLink,
  Pagination,
  PasswordInput,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  Row,
  RowButton,
  RowLink,
  RowList,
  RowListSkeleton,
  ScrollArea,
  SearchInput,
  Section,
  SectionEmpty,
  Segmented,
  Select,
  SettingRow,
  Sheet,
  SheetBody,
  SheetFooter,
  SIDEBAR_SCRIPT,
  Sidebar,
  SidebarAccount,
  SidebarSearch,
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
  useDraft,
  useToast,
} from './components/ui'
import './styles.css'

// An app as Magpie meets it, once `bun run fixture` has installed a style here: written
// against the contract alone, so that the same pages are drawn by every style, and with its
// router registered, so that a link drawn as a button is checked against routes whose search
// is typed, as an app's is.

// Restores the sidebar as it was left before anything is drawn, as an app's document head does.
document.head.append(Object.assign(document.createElement('script'), { textContent: SIDEBAR_SCRIPT }))

const Glyph = () => <span aria-hidden="true">•</span>

/** The app's frame round every route: its places, a row that acts, its search and who is signed in. */
const root = createRootRoute({
  component: () => (
    <UiProvider labels={CHINESE}>
      <AppShell
        sidebar={
          <Sidebar
            logo={<Link to="/">Reports</Link>}
            search={<SidebarSearch label="Search" onClick={() => {}} />}
            foot={
              <NavLink icon={<Glyph />} render={<Link to="/" search={{ page: 2 }} />}>
                Archive
              </NavLink>
            }
            account={
              <SidebarAccount name="Ada Lin" detail="Editor">
                <MenuLink render={<Link to="/settings" />}>Settings</MenuLink>
                <MenuItem onClick={() => {}}>Sign out</MenuItem>
              </SidebarAccount>
            }
          >
            <NavLink icon={<Glyph />} render={<Link to="/" activeOptions={{ exact: true }} />}>
              Reports
            </NavLink>
            <NavLink icon={<Glyph />} render={<Link to="/settings" />}>
              Settings
            </NavLink>
            <NavButton icon={<Glyph />} onClick={() => {}}>
              New report
            </NavButton>
          </Sidebar>
        }
      >
        <Outlet />
      </AppShell>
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

const READERS = ['Ada Lin', 'Sam Reyes']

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
  const [reader, setReader] = useState('')
  const toast = useToast()
  return (
    // Styled with the contract's role tokens alone, as an app's own pages are.
    <Page
      title={`Reports, page ${page}`}
      status={<Tag tone="success">Sent</Tag>}
      actions={<Button size="sm">Refresh</Button>}
      subpages={
        <>
          <PageLink render={<Link to="/" search={{ page: 1 }} />}>This week</PageLink>
          <PageLink render={<Link to="/" search={{ page: 2 }} />}>Last week</PageLink>
        </>
      }
    >
      <Section title="Unread" description="What no one has opened" actions={<Button size="sm">Mark read</Button>}>
        <SectionEmpty>Nothing unread.</SectionEmpty>
      </Section>
      <Section title="Senders" failure={{ onRetry: () => {}, retrying: false }} />
      <Section
        title="Readers"
        actions={<SearchInput aria-label="Search readers" value={reader} onValueChange={setReader} className="w-60" />}
        content="rows"
      >
        <RowList empty="No one by that name.">
          {READERS.filter((who) => who.toLowerCase().includes(reader.toLowerCase())).map((who) => (
            <Row key={who}>
              <RowLink render={<Link to="/settings" />}>{who}</RowLink>
            </Row>
          ))}
        </RowList>
      </Section>
      <Section title="Last sent" content="rows">
        <RowList>
          <Row label="When">Monday, 09:00</Row>
          <Row
            control={
              <IconButton
                label="Send again"
                icon={<Glyph />}
                keys={['mod', 'Enter']}
                loading={weekly}
                onClick={() => setListed(1)}
              />
            }
          >
            <RowButton onClick={() => setReading(true)}>Weekly numbers</RowButton>
          </Row>
        </RowList>
      </Section>
      <Section title="Next sent" content="rows">
        <RowListSkeleton rows={2} label={<Skeleton className="h-4 w-20" />}>
          <Skeleton className="h-4 w-32" />
        </RowListSkeleton>
      </Section>
      <div className="flex flex-col gap-4 font-sans text-body text-ink">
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
        <Drawer
          open={ordering}
          onOpenChange={setOrdering}
          title="Order copies"
          description="Printed and sent by Friday."
        >
          <DrawerBody>
            <p>Two copies of this week's report.</p>
          </DrawerBody>
          <DrawerFooter>
            <Button variant="primary" onClick={() => setOrdering(false)}>
              Order
            </Button>
          </DrawerFooter>
        </Drawer>
        <p>
          Search from anywhere with <Kbd keys={['mod', 'k']} />.
        </p>
        <IconButtonLink label="Settings" icon={<Glyph />} render={<Link to="/settings" />} />
        <Toolbar aria-label="Report">
          <ToolbarButton label="Send again" icon={<span aria-hidden="true">↻</span>} onClick={() => setListed(1)} />
        </Toolbar>
      </div>
    </Page>
  )
}

const settings = createRoute({
  getParentRoute: () => root,
  path: '/settings',
  component: Settings,
})

/** Waits a moment, as a request to a server does. */
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** The team's settings, saved together, and its name changed in a dialog of its own. */
function Settings() {
  const [read, setRead] = useState(false)
  const [renaming, setRenaming] = useState(false)
  const form = useDraft(
    { name: 'Reports', language: 'en', digest: true },
    { filled: (draft) => draft.name.trim() !== '' },
  )
  if (!read)
    return (
      <Page title="Settings" actions={<Button onClick={() => setRead(true)}>Show</Button>}>
        <PageFormSkeleton>
          <Section title="Team">
            <RowListSkeleton rows={3} label={<Skeleton className="h-4 w-20" />}>
              <Skeleton className="h-8 w-60" />
            </RowListSkeleton>
          </Section>
        </PageFormSkeleton>
      </Page>
    )
  return (
    <Page title="Settings" actions={<Button onClick={() => setRenaming(true)}>Rename</Button>}>
      <PageForm
        form={form}
        onSubmit={(event) => {
          event.preventDefault()
          if (form.ready) void form.save(() => wait(500), { done: 'Settings saved', failed: 'Could not save.' })
        }}
      >
        <Section title="Team">
          <FieldGroup disabled={form.saving}>
            <SettingRow label="Name" hint="Shown on every report." missing="A team needs a name.">
              <Input required value={form.draft.name} onValueChange={(name) => form.patch({ name })} />
            </SettingRow>
            <SettingRow label="Language" width="select">
              <Select
                value={form.draft.language}
                onValueChange={(language) => form.patch({ language })}
                options={[
                  { value: 'en', label: 'English' },
                  { value: 'zh', label: '中文' },
                ]}
              />
            </SettingRow>
            <SettingRow label="Weekly digest" inline>
              <Switch checked={form.draft.digest} onCheckedChange={(digest) => form.patch({ digest })} />
            </SettingRow>
          </FieldGroup>
        </Section>
      </PageForm>
      <Dialog title="Rename the team" open={renaming} onOpenChange={setRenaming}>
        {renaming && <Rename name={form.draft.name} onClose={() => setRenaming(false)} />}
      </Dialog>
    </Page>
  )
}

function Rename(props: { name: string; onClose: () => void }) {
  const form = useDraft({ name: props.name }, { filled: (draft) => draft.name.trim() !== '' })
  return (
    <DialogForm
      onSubmit={(event) => {
        event.preventDefault()
        if (form.ready)
          void form.save(() => wait(500), { done: 'Team renamed', failed: 'Could not rename.', leave: props.onClose })
      }}
    >
      <DialogBody>
        <SettingRow label="Name" missing="A team needs a name.">
          <Input required value={form.draft.name} onValueChange={(name) => form.patch({ name })} />
        </SettingRow>
      </DialogBody>
      <DialogFormFooter form={form}>Rename</DialogFormFooter>
    </DialogForm>
  )
}

const router = createRouter({ routeTree: root.addChildren([reports, settings]) })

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
