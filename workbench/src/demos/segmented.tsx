import { useState } from 'react'

import type { Style } from '../../../testing/styles'
import { Case } from '../demo'

export const title = 'Segmented'
export const group = 'Choices'

const VIEWS = ['list', 'grid', 'chart'] as const
const PERIODS = ['week', 'month', 'quarter', 'year'] as const

const ListIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01" />
  </svg>
)
const GridIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z" />
  </svg>
)
const ChartIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
)

export default function SegmentedDemo({ ui }: { ui: Style }) {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]>('week')
  const [view, setView] = useState<(typeof VIEWS)[number]>('list')
  const [scope, setScope] = useState('mine')
  const [team, setTeam] = useState('design')
  const [sort, setSort] = useState('recent')
  return (
    <>
      <Case title="A few labels" note="One stop for Tab; the arrow keys move and choose." layout="stack">
        <ui.Segmented
          aria-label="Period"
          value={period}
          onValueChange={(chosen) => setPeriod(PERIODS.find((each) => each === chosen) ?? 'week')}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'quarter', label: 'Quarter' },
            { value: 'year', label: 'Year' },
          ]}
        />
        <p className="text-caption text-ink-2">Value: {period}</p>
      </Case>
      <Case title="With icons" layout="stack">
        <ui.Segmented
          aria-label="View"
          value={view}
          onValueChange={(chosen) => setView(VIEWS.find((each) => each === chosen) ?? 'list')}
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
