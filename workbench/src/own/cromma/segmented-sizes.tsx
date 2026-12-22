import { LayoutGrid, List } from 'lucide-react'
import { useState } from 'react'

import { Segmented } from '../../../../registry/ui/cromma/segmented'
import { Select } from '../../../../registry/ui/cromma/select'
import { Case } from '../../demo'

export const title = 'Segmented sizes'

const RANGES = [
  { value: 'day', label: 'Day' },
  { value: 'week', label: 'Week' },
  { value: 'month', label: 'Month' },
]

const VIEWS = [
  { value: 'board', label: 'Board', icon: <LayoutGrid /> },
  { value: 'list', label: 'List', icon: <List /> },
]

const ORDERS = [
  { value: 'activity', label: 'Latest activity' },
  { value: 'newest', label: 'Newest first' },
  { value: 'replies', label: 'Most replies' },
]

export default function SegmentedSizesDemo() {
  const [range, setRange] = useState('week')
  const [view, setView] = useState('board')
  const [order, setOrder] = useState('activity')
  return (
    <>
      <Case title="Usual" note="28px, as a setting offers a choice.">
        <Segmented aria-label="Range" options={RANGES} value={range} onValueChange={setRange} />
      </Case>
      <Case title="Small" note="24px, beside the small keys over a board, a small Select among them.">
        <div className="flex items-center gap-2">
          <Select
            aria-label="Order"
            size="sm"
            options={ORDERS}
            value={order}
            onValueChange={setOrder}
            className="w-32"
          />
          <Segmented aria-label="View" size="sm" options={VIEWS} value={view} onValueChange={setView} />
        </div>
      </Case>
    </>
  )
}
