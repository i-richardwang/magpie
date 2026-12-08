import { useState } from 'react'

import type { Style } from '../../../registry/ui/contract/components'
import { Case, Icon } from '../demo'

export const title = 'Segmented'
export const group = 'Choices'

type View = 'list' | 'grid' | 'chart'
type Period = 'week' | 'month' | 'quarter' | 'year'

const ListIcon = () => <Icon d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
const GridIcon = () => <Icon d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" strokeLinejoin="round" />
const ChartIcon = () => <Icon d="M4 20V10M10 20V4M16 20v-7M22 20H2" />

export default function SegmentedDemo({ ui }: { ui: Style }) {
  const [period, setPeriod] = useState<Period>('week')
  const [view, setView] = useState<View>('list')
  const [scope, setScope] = useState('mine')
  const [team, setTeam] = useState('design')
  const [sort, setSort] = useState('recent')
  const [stage, setStage] = useState('draft')
  const [alerts, setAlerts] = useState('on')
  return (
    <>
      <Case title="A few labels" note="One stop for Tab; the arrow keys move and choose." layout="stack">
        <ui.Segmented
          aria-label="Period"
          value={period}
          onValueChange={setPeriod}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'quarter', label: 'Quarter' },
            { value: 'year', label: 'Year' },
          ]}
        />
        <p className="text-caption text-ink-2">Value: {period}</p>
      </Case>
      <Case
        title="Two short labels"
        note="With all the room they want: each whole, the track as wide as they are."
        layout="stack"
      >
        <ui.Segmented
          aria-label="Alerts"
          value={alerts}
          onValueChange={setAlerts}
          options={[
            { value: 'on', label: 'On' },
            { value: 'off', label: 'Off' },
          ]}
        />
      </Case>
      <Case title="With icons" layout="stack">
        <ui.Segmented
          aria-label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'list', label: 'List', icon: <ListIcon /> },
            { value: 'grid', label: 'Grid', icon: <GridIcon /> },
            { value: 'chart', label: 'Chart', icon: <ChartIcon /> },
          ]}
        />
        <p className="text-caption text-ink-2">Value: {view}</p>
      </Case>
      <Case title="An option disabled" note="The arrow keys pass over it." layout="stack">
        <ui.Segmented
          aria-label="Reports"
          value={scope}
          onValueChange={setScope}
          options={[
            { value: 'mine', label: 'Mine' },
            { value: 'shared', label: 'Shared', disabled: true },
            { value: 'all', label: 'All' },
          ]}
        />
        <p className="text-caption text-ink-2">Value: {scope}</p>
      </Case>
      <Case title="Block" note="As wide as what holds it, the options sharing it equally." layout="stack">
        <div className="max-w-md">
          <ui.Segmented
            block
            aria-label="Team"
            value={team}
            onValueChange={setTeam}
            options={[
              { value: 'design', label: 'Design' },
              { value: 'sales', label: 'Sales' },
              { value: 'finance', label: 'Finance' },
            ]}
          />
        </div>
      </Case>
      <Case
        title="More options than fit"
        note="Six stages, not set as wide as what holds them, in a column narrower than they are."
      >
        <div className="w-72">
          <ui.Segmented
            aria-label="Stage"
            value={stage}
            onValueChange={setStage}
            options={[
              { value: 'draft', label: 'Draft' },
              { value: 'review', label: 'In review' },
              { value: 'approved', label: 'Approved' },
              { value: 'scheduled', label: 'Scheduled' },
              { value: 'sent', label: 'Sent' },
              { value: 'archived', label: 'Archived' },
            ]}
          />
        </div>
      </Case>
      <Case title="Long labels in a narrow space" note="How a style cuts or wraps a label that does not fit.">
        <div className="w-64">
          <ui.Segmented
            block
            aria-label="Sort by"
            value={sort}
            onValueChange={setSort}
            options={[
              { value: 'recent', label: 'Most recently sent' },
              { value: 'readers', label: 'Most readers this quarter' },
            ]}
          />
        </div>
      </Case>
    </>
  )
}
