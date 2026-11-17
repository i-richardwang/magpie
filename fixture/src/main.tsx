import { createRootRoute, createRoute, createRouter, Link, Outlet, RouterProvider } from '@tanstack/react-router'
import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'

import {
  Alert,
  Avatar,
  Button,
  ButtonLink,
  CHINESE,
  Checkbox,
  CheckboxGroup,
  ConfirmDialog,
  Dialog,
  DialogBody,
  DialogFooter,
  Empty,
  Field,
  Input,
  Menu,
  MenuItem,
  MenuLink,
  MenuSeparator,
  Meter,
  Pagination,
  Popover,
  Progress,
  Radio,
  RadioGroup,
  ScrollArea,
  Segmented,
  Select,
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
