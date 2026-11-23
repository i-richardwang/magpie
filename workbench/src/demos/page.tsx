import { Link } from '@tanstack/react-router'

import type { Style } from '../../../registry/ui/contract/components'
import { Case } from '../demo'
import { AppFrame, AppWindow, PAGES, useFramePath } from '../frame'

export const title = 'Page'
export const group = 'Layout'

const SUBPAGES = [
  { to: '/schedules', label: 'Schedule' },
  { to: '/schedules/history', label: 'History' },
  { to: '/schedules/policy', label: 'Policy' },
] as const

/** A page with sub-pages, the one at the frame's address in view. */
function WithSubpages({ ui }: { ui: Style }) {
  const path = useFramePath()
  const here = SUBPAGES.find((each) => each.to === path) ?? SUBPAGES[0]
  return (
    <AppFrame ui={ui} className="h-130" pages={PAGES}>
      <ui.Page
        title="Schedules"
        status={<ui.Tag tone="success">Running</ui.Tag>}
        actions={
          <>
            <ui.Button size="sm">Pause</ui.Button>
            <ui.Button size="sm" variant="primary">
              Run now
            </ui.Button>
          </>
        }
        subpages={SUBPAGES.map((each) => (
          <ui.PageLink key={each.to} render={<Link to={each.to} activeOptions={{ exact: true }} />}>
            {each.label}
          </ui.PageLink>
        ))}
      >
        <ui.Section title={here.label}>
          <ui.SectionEmpty>Nothing scheduled.</ui.SectionEmpty>
        </ui.Section>
      </ui.Page>
    </AppFrame>
  )
}

/** Enough sections to scroll under the header. */
function Long({ ui }: { ui: Style }) {
  return (
    <AppFrame ui={ui} className="h-130">
      <ui.Page
        title="Usage"
        actions={
          <ui.Segmented
            aria-label="Range"
            value="7d"
            onValueChange={() => {}}
            options={[
              { value: '24h', label: '24h' },
              { value: '7d', label: '7 days' },
              { value: '30d', label: '30 days' },
            ]}
          />
        }
      >
        {['Today', 'This week', 'This month', 'This year'].map((name) => (
          <ui.Section key={name} title={name} description="Requests and what they cost">
            <ui.SectionEmpty>No requests in this range.</ui.SectionEmpty>
          </ui.Section>
        ))}
      </ui.Page>
    </AppFrame>
  )
}

export default function PageDemo({ ui }: { ui: Style }) {
  return (
    <>
      <Case title="Its title, its state, its controls and its sub-pages" layout="wide">
        <AppWindow initial="/schedules" shell={() => <WithSubpages ui={ui} />} />
      </Case>
      <Case title="Content scrolling under the header" layout="wide">
        <AppWindow initial="/overview" shell={() => <Long ui={ui} />} />
      </Case>
      <Case title="Its title alone" layout="wide">
        <AppWindow
          initial="/reports"
          shell={() => (
            <AppFrame ui={ui} className="h-130">
              <ui.Page title="Reports">
                <ui.Section title="All reports">
                  <ui.SectionEmpty>No reports yet.</ui.SectionEmpty>
                </ui.Section>
              </ui.Page>
            </AppFrame>
          )}
        />
      </Case>
    </>
  )
}
