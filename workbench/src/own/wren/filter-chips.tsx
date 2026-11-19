import { useState } from 'react'

import {
  FilterButton,
  FilterChip,
  FilterChips,
  FilterChipTrigger,
  FilterToggle,
} from '../../../../registry/ui/wren/filter-chips'
import {
  Menu,
  MenuCheckboxItem,
  MenuItem,
  MenuRadioGroup,
  MenuRadioItem,
  MenuSeparator,
} from '../../../../registry/ui/wren/menu'
import { Case } from '../../demo'

export const title = 'Filter chips'

const CITIES = ['Berlin', 'Lisbon', 'Osaka']

interface Condition {
  id: string
  value: string
  strength: 'required' | 'preferred'
  off: boolean
}

const CONDITIONS: Condition[] = [
  { id: 'design', value: 'Five years in design', strength: 'required', off: false },
  { id: 'remote', value: 'Works remotely', strength: 'preferred', off: false },
  { id: 'german', value: 'Speaks German', strength: 'required', off: true },
]

export default function FilterChipsDemo() {
  const [cities, setCities] = useState<string[]>(['Lisbon'])
  const [level, setLevel] = useState('')
  const [open, setOpen] = useState(false)
  const [conditions, setConditions] = useState(CONDITIONS)
  const change = (id: string, next: Partial<Condition>) =>
    setConditions((list) => list.map((each) => (each.id === id ? { ...each, ...next } : each)))
  return (
    <>
      <Case
        title="Filters over a list"
        note="Each opens the menu of its values, lit while any is chosen; a toggle is lit while on. The row ends in a button that takes every filter off."
      >
        <FilterChips
          label="Filters"
          onClear={() => {
            setCities([])
            setLevel('')
            setOpen(false)
          }}
        >
          <Menu
            trigger={
              <FilterButton
                value={cities.length === 1 ? cities[0] : undefined}
                count={cities.length > 1 ? cities.length : undefined}
              >
                City
              </FilterButton>
            }
          >
            {CITIES.map((city) => (
              <MenuCheckboxItem
                key={city}
                checked={cities.includes(city)}
                onCheckedChange={(checked) =>
                  setCities((list) => (checked ? [...list, city] : list.filter((each) => each !== city)))
                }
              >
                {city}
              </MenuCheckboxItem>
            ))}
            <MenuSeparator />
            <MenuItem onClick={() => setCities([])}>Clear</MenuItem>
          </Menu>
          <Menu trigger={<FilterButton value={level || undefined}>Level</FilterButton>}>
            <MenuRadioGroup value={level} onValueChange={setLevel}>
              <MenuRadioItem value="">Any</MenuRadioItem>
              <MenuRadioItem value="Senior">Senior</MenuRadioItem>
              <MenuRadioItem value="Lead">Lead</MenuRadioItem>
            </MenuRadioGroup>
          </Menu>
          <FilterToggle pressed={open} onPressedChange={setOpen}>
            Open to offers
          </FilterToggle>
        </FilterChips>
      </Case>
      <Case
        title="Conditions asked for"
        note="Each opens the menu that changes it and is taken away by its cross; one kept but not applied is edged by a dashed line."
      >
        <FilterChips label="Conditions">
          {conditions.map((condition) => (
            <FilterChip
              key={condition.id}
              label={condition.value}
              off={condition.off}
              onRemove={() => setConditions((list) => list.filter((each) => each.id !== condition.id))}
            >
              <Menu
                trigger={
                  <FilterChipTrigger note={condition.strength === 'preferred' ? 'Preferred' : undefined}>
                    {condition.value}
                  </FilterChipTrigger>
                }
              >
                <MenuRadioGroup
                  value={condition.strength}
                  onValueChange={(strength) => change(condition.id, { strength: strength as Condition['strength'] })}
                >
                  <MenuRadioItem value="required">Required</MenuRadioItem>
                  <MenuRadioItem value="preferred">Preferred</MenuRadioItem>
                </MenuRadioGroup>
                <MenuSeparator />
                <MenuCheckboxItem checked={!condition.off} onCheckedChange={(on) => change(condition.id, { off: !on })}>
                  Applied
                </MenuCheckboxItem>
              </Menu>
            </FilterChip>
          ))}
        </FilterChips>
      </Case>
    </>
  )
}
