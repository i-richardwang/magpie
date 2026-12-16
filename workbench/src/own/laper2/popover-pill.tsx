import { useState } from 'react'

import { Button } from '../../../../registry/ui/laper2/button'
import { Popover, PopoverPill } from '../../../../registry/ui/laper2/popover'
import { Select } from '../../../../registry/ui/laper2/select'
import { Case, Icon } from '../../demo'

export const title = 'PopoverPill'

const ORDERINGS = [
  { value: 'name', label: 'Name' },
  { value: 'age', label: 'Age' },
  { value: 'scenes', label: 'Scenes' },
] as const

type Ordering = (typeof ORDERINGS)[number]['value']

const PROPERTIES = ['Gender', 'Age', 'Scenes', 'Lines'] as const

const SHOWN: string[] = ['Gender', 'Scenes']

/** Laper's sort mark, two chevrons apart. */
const Sort = (props: { className?: string }) => <Icon d="M8 9l4-4 4 4M8 15l4 4 4-4" {...props} />

/** What a band of the popover is about: 10px medium, in the secondary ink, as Laper's display settings name theirs. */
function BandName({ children }: { children: React.ReactNode }) {
  return <span className="text-micro font-medium text-ink-2">{children}</span>
}

export default function PopoverPillDemo() {
  const [ordering, setOrdering] = useState<Ordering>('name')
  const [ascending, setAscending] = useState(true)
  const [shown, setShown] = useState(SHOWN)
  const label = ORDERINGS.find((row) => row.value === ordering)?.label ?? ''
  return (
    <Case
      title="At the end of a page's header"
      note="Laper's header pill, the Button's pill look (the small plaque, 32px tall on a 12px corner), showing the ordering chosen in the display settings it opens, which line up with its end and open inward; read out as what it sets, then what it shows. The settings are laid out as Laper's are: the ordering beside the key that turns it, then each property a small key, on its plaque while it is shown."
      layout="stack"
    >
      <div className="flex w-full items-center justify-between gap-3">
        <span className="text-headline font-medium text-ink">Characters</span>
        <Popover
          aria-label="Display settings"
          align="end"
          trigger={<PopoverPill aria-label="Ordering" label={label} />}
        >
          <div className="flex items-center gap-2">
            <span className="flex w-20 shrink-0 items-center gap-1.5 text-ink-2">
              <Sort className="size-4 shrink-0" />
              <BandName>Ordering</BandName>
            </span>
            <div className="min-w-0 flex-1">
              <Select
                aria-label="Ordering"
                size="sm"
                options={ORDERINGS}
                value={ordering}
                onValueChange={setOrdering}
              />
            </div>
            <Button
              size="sm"
              aria-label={ascending ? 'Sort descending' : 'Sort ascending'}
              icon={<Sort />}
              onClick={() => setAscending(!ascending)}
            />
          </div>
          <div className="grid gap-2">
            <BandName>Properties</BandName>
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset draws a frame; the group is named as one is */}
            <div role="group" aria-label="Properties" className="flex flex-wrap gap-1">
              {PROPERTIES.map((property) => {
                const on = shown.includes(property)
                return (
                  <Button
                    key={property}
                    size="sm"
                    variant={on ? 'secondary' : 'ghost'}
                    aria-pressed={on}
                    onClick={() => setShown(on ? shown.filter((name) => name !== property) : [...shown, property])}
                  >
                    {property}
                  </Button>
                )
              })}
            </div>
          </div>
          <div className="flex justify-end">
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setOrdering('name')
                setAscending(true)
                setShown(SHOWN)
              }}
            >
              Reset
            </Button>
          </div>
        </Popover>
      </div>
    </Case>
  )
}
