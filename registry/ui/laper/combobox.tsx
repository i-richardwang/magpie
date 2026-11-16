import { Combobox } from '@base-ui/react/combobox'
import { useMemo, useRef, useState } from 'react'

import { useLabels } from '../contract/labels'
import { CheckIcon, ChevronRightIcon } from './icons'
import { FIELD_INPUT } from './input'
import { PILL_TRIGGER, PillFace } from './pill'
import { OPTION, OPTION_CHECK, OPTION_LIST, OPTION_OPENS, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { Highlight, SearchClear, SearchField, SearchSkeleton, SearchSpinner, SearchStatus } from './search'
import type { TreeOption } from './tree'
import { browsedLevel, hasChildren, pathTo, searchTree, treeOf } from './tree'

// Choosing one of many, by searching for it: Base UI's Combobox, for a choice that is kept
// (where what is searched for is opened rather than chosen, the command palette's Autocomplete
// is the one). SearchSelect searches what its owner answers with, a step at a time; TreeSelect
// offers options lying within one another, browsed a level at a time or searched all at once.

/** How many options a tree's search lists at most: more is a sign to type on. */
const FOUND_SHOWN = 50

/** An option found: what it is, and a line on it. */
export interface SearchOption {
  value: string
  label: string
  detail?: string
}

/** What every search-select is given, however it is drawn. */
interface Search {
  'aria-label': string
  value: SearchOption | null
  options: SearchOption[]
  onSearch: (term: string) => void
  onValueChange: (value: SearchOption | null) => void
  /** While the options for what was typed are on their way. */
  searching?: boolean
  /** What the list says when the search found nothing. */
  empty: string
}

/** In a form, as wide as its column: the field shows the chosen option and is typed into. */
interface FieldSearch extends Search {
  variant?: 'field'
  /** While a choice is saved: the field holds it, takes no other, fades as a disabled field does and shows a spinner. */
  loading?: boolean
  /** Whether a button at the field's end empties the choice. */
  clearable?: boolean
  placeholder?: string
}

/** In a page's header: a pill naming the choice, the search at the head of the card it opens. */
interface PillSearch extends Search {
  variant: 'pill'
  /** The pill's label while nothing is chosen. */
  placeholder: string
  /** The search's placeholder: what to search by. */
  hint: string
}

/**
 * A choice from a search. Typed into, it searches through `onSearch`, its owner answering with
 * `options`, `searching` while they are on their way. The chosen option stays in the list
 * whatever was searched for, and what the search matched is marked in each. Drawn as a field
 * in a form, or with `variant="pill"` as a pill in a page's header.
 */
export function SearchSelect(props: FieldSearch | PillSearch) {
  return props.variant === 'pill' ? <PillSearchSelect {...props} /> : <FieldSearchSelect {...props} />
}

const sameOption = (a: SearchOption | null, b: SearchOption | null) =>
  a === b || (a !== null && b !== null && a.value === b.value && a.label === b.label && a.detail === b.detail)
const sameOptions = (a: SearchOption[], b: SearchOption[]) =>
  a.length === b.length && a.every((option, index) => sameOption(option, b[index]))

/**
 * `next`, kept as the object it was while it is `equal` to the last one. Base UI tells a new
 * choice, or a new list while nothing has been typed, by reference, and writes the chosen label
 * over the field when either changes; an owner rebuilds both on every render, so each key typed
 * would be written over.
 */
function useSteady<T>(next: T, equal: (a: T, b: T) => boolean): T {
  const [held, setHeld] = useState(next)
  if (held === next || equal(held, next)) return held
  setHeld(next)
  return next
}

/** The options to list: what was found, the chosen one before them where the search did not find it. */
const withChosen = (value: SearchOption | null, options: SearchOption[]) =>
  value && !options.some((option) => option.value === value.value) ? [value, ...options] : options

/**
 * The field shows the chosen option; the list opens under it as one types. Emptying the field
 * only starts a new search: the choice changes on a pick or on Clear, and the field shows it
 * again when it loses focus.
 */
function FieldSearchSelect(props: FieldSearch) {
  const { onSearch, onValueChange, searching = false, loading = false, clearable = false } = props
  const value = useSteady(props.value, sameOption)
  const options = useSteady(props.options, sameOptions)
  const items = useMemo(() => withChosen(value, options), [value, options])
  const [term, setTerm] = useState('')
  return (
    <Combobox.Root
      items={items}
      value={value}
      onValueChange={(next, details) => {
        // Emptying the field starts a new search; only a pick, or Clear, changes the choice.
        if (details.reason === 'input-clear') details.cancel()
        else onValueChange(next)
      }}
      onInputValueChange={(typed, { reason }) => {
        if (reason !== 'input-change' && reason !== 'input-clear') return
        setTerm(typed)
        onSearch(typed)
      }}
      itemToStringLabel={(option: SearchOption) => option.label}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      openOnInputClick={false}
      disabled={loading}
    >
      <Combobox.InputGroup className="relative">
        <Combobox.Input
          aria-label={props['aria-label']}
          aria-busy={loading}
          placeholder={props.placeholder}
          className={`${FIELD_INPUT} truncate pr-9`}
        />
        <span className="absolute inset-y-0 right-1 flex items-center text-ink-3">
          {loading ? <SearchSpinner /> : clearable && value && <SearchClear render={<Combobox.Clear />} />}
        </span>
      </Combobox.InputGroup>
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={POPUP_OFFSET} className={POPUP_LAYER}>
          <Combobox.Popup aria-busy={searching} className={`${POPUP_CARD} w-(--anchor-width) min-w-80`}>
            <Found term={term} searching={searching} found={options.length} empty={props.empty} />
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

/**
 * The pill names the choice and opens a card with the search at its head. What was found last
 * stays until the next options come. The button at the search's end empties the choice.
 */
function PillSearchSelect(props: PillSearch) {
  const labels = useLabels()
  const { value, options, onSearch, onValueChange, searching = false } = props
  const [term, setTerm] = useState('')
  return (
    <Combobox.Root
      items={withChosen(value, options)}
      value={value}
      onValueChange={onValueChange}
      onInputValueChange={(typed, { reason }) => {
        if (reason !== 'input-change' && reason !== 'input-clear' && reason !== 'clear-press') return
        setTerm(typed)
        onSearch(typed)
      }}
      itemToStringLabel={(option: SearchOption) => option.label}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
    >
      <PillTrigger aria-label={props['aria-label']} label={value?.label ?? props.placeholder} />
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={POPUP_OFFSET} align="end" className={POPUP_LAYER}>
          <Combobox.Popup aria-label={props['aria-label']} aria-busy={searching} className={`${POPUP_CARD} w-80`}>
            <SearchField
              look="popup"
              input={<Combobox.Input />}
              inputProps={{ 'aria-label': labels.searchFor(props['aria-label']), placeholder: props.hint }}
              end={searching ? <SearchSpinner /> : value && <SearchClear render={<Combobox.Clear />} />}
            />
            {/* Nothing typed, nothing was searched for: the card opens on its search alone. */}
            <Found term={term} searching={searching} found={options.length} empty={term.trim() && props.empty} />
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

/**
 * What a search found, under what it says of itself to assistive technology: each option with
 * what `term` matched marked in it and the chosen one checked, faded while the next are on
 * their way; skeletons while the first are; and `empty` where it found none.
 */
function Found(props: { term: string; searching: boolean; found: number; empty: React.ReactNode }) {
  const { term, searching } = props
  return (
    <>
      <Combobox.Status className="sr-only">
        <SearchStatus searching={searching} found={props.found} />
      </Combobox.Status>
      <Combobox.Empty>
        {searching ? <SearchSkeleton /> : props.empty && <p className="p-2 text-ink-2">{props.empty}</p>}
      </Combobox.Empty>
      <Combobox.List
        aria-busy={searching}
        className={`${OPTION_LIST} transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60`}
      >
        {(option: SearchOption) => (
          <Combobox.Item key={option.value} value={option} className={OPTION}>
            <span className="min-w-0">
              <span className="block truncate">
                <Highlight text={option.label} term={term} />
              </span>
              {option.detail && (
                <span className="block truncate text-ink-2">
                  <Highlight text={option.detail} term={term} />
                </span>
              )}
            </span>
            <Combobox.ItemIndicator className={OPTION_CHECK}>
              <CheckIcon className="size-4" />
            </Combobox.ItemIndicator>
          </Combobox.Item>
        )}
      </Combobox.List>
    </>
  )
}

/**
 * A choice among options lying within one another (a country, its states, their cities), as a
 * pill naming the choice by its path (Ontario · Toronto), opening a card with a search at its
 * head. Browsed, the card lists a level: what lies in the choice, or beside it where nothing
 * does, under the path to it, each step of which (`root` the first) chooses what it names. A
 * choice applies at once; one with options in it opens them, and one without closes the card.
 * Typed into, the card lists every level's options holding what is typed, each under its path,
 * the first highlighted so Enter takes it; past `FOUND_SHOWN` of them, the shallowest.
 * Backspace in the empty search chooses what the choice lies in.
 */
export function TreeSelect(props: {
  'aria-label': string
  options: readonly TreeOption[]
  value: string | null
  onValueChange: (value: string | null) => void
  /** The pill's label while nothing is chosen. */
  placeholder: string
  /** The first step of every path: everything, chosen by choosing nothing. */
  root: string
  /** The search's placeholder: what to search by. */
  hint: string
  /** What the list says in place of options it does not have: that the search found nothing, or that they could not be read. */
  empty: string
  /** While the options are on their way: skeletons in their place. */
  pending?: boolean
}) {
  const labels = useLabels()
  const { options, value, onValueChange } = props
  const tree = useMemo(() => treeOf(options), [options])
  const [open, setOpen] = useState(false)
  const [term, setTerm] = useState('')
  /** Whether the option just chosen has options in it, so the card stays open on them. */
  const opensLevel = useRef(false)

  const chosen = value === null ? null : (tree.byValue.get(value) ?? null)
  // Until the options are read, a choice is named by its value.
  const label =
    value === null
      ? props.placeholder
      : chosen
        ? pathTo(tree, value)
            .map((step) => step.label)
            .join(' · ')
        : value
  const typed = term.trim() !== ''
  const level = browsedLevel(tree, value)
  const items = typed ? searchTree(tree, term) : (tree.children.get(level) ?? [])
  const steps = [{ value: null, label: props.root }, ...pathTo(tree, level)]

  const choose = (next: string | null) => {
    setTerm('')
    onValueChange(next)
  }

  return (
    <Combobox.Root
      items={items}
      value={chosen}
      onValueChange={(option: TreeOption | null) => {
        opensLevel.current = option !== null && hasChildren(tree, option.value)
        choose(option?.value ?? null)
      }}
      open={open}
      onOpenChange={(next, details) => {
        if (!next && details.reason === 'item-press' && opensLevel.current) {
          details.cancel()
          return
        }
        setOpen(next)
        if (!next) setTerm('')
      }}
      inputValue={term}
      onInputValueChange={(typed, { reason }) => {
        if (reason === 'input-change' || reason === 'input-clear') setTerm(typed)
      }}
      itemToStringLabel={(option: TreeOption) => option.label}
      isItemEqualToValue={(option, other) => option.value === other.value}
      filter={null}
      limit={FOUND_SHOWN}
      autoHighlight
    >
      <PillTrigger aria-label={props['aria-label']} label={label} />
      <Combobox.Portal>
        <Combobox.Positioner sideOffset={POPUP_OFFSET} align="end" className={POPUP_LAYER}>
          <Combobox.Popup aria-label={props['aria-label']} className={`${POPUP_CARD} w-80`}>
            <SearchField
              look="popup"
              input={<Combobox.Input />}
              inputProps={{
                'aria-label': labels.searchFor(props['aria-label']),
                placeholder: props.hint,
                onKeyDown: (event) => {
                  if (event.key === 'Backspace' && term === '' && chosen) choose(chosen.parent)
                },
              }}
              end={value !== null && <SearchClear render={<Combobox.Clear />} />}
            />
            {!typed && level !== null && (
              <nav aria-label={labels.path} className="flex flex-wrap items-center gap-0.5 px-1 pb-1 text-ink-2">
                {steps.map((step, index) => (
                  <span key={step.value ?? ''} className="flex items-center gap-0.5">
                    {index > 0 && <ChevronRightIcon className="size-3 text-ink-3" />}
                    {step.value === value ? (
                      <span aria-current="location" className="px-1 py-0.5 text-ink">
                        {step.label}
                      </span>
                    ) : (
                      <button
                        type="button"
                        // The search keeps the focus, as a press on an option leaves it.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose(step.value)}
                        className="cursor-pointer rounded-md px-1 py-0.5 transition-colors duration-(--duration-fast) ease-standard hover:bg-tray hover:text-ink"
                      >
                        {step.label}
                      </button>
                    )}
                  </span>
                ))}
              </nav>
            )}
            <Combobox.Status className="sr-only">
              {typed && <SearchStatus found={items.length} listed={Math.min(items.length, FOUND_SHOWN)} />}
            </Combobox.Status>
            <Combobox.Empty>
              {props.pending ? <SearchSkeleton /> : <p className="p-2 text-ink-2">{props.empty}</p>}
            </Combobox.Empty>
            <Combobox.List className={`${OPTION_LIST} empty:hidden`}>
              {(option: TreeOption) => (
                <Combobox.Item key={option.value} value={option} className={OPTION}>
                  <span className="flex min-w-0 items-center gap-1">
                    {typed &&
                      pathTo(tree, option.parent).map((step) => (
                        <span key={step.value} className="flex shrink-0 items-center gap-1 text-ink-2">
                          {step.label}
                          <ChevronRightIcon className="size-3 text-ink-3" />
                        </span>
                      ))}
                    <span className="truncate">
                      <Highlight text={option.label} term={term} />
                    </span>
                  </span>
                  {option.value === value ? (
                    <span className={OPTION_CHECK}>
                      <CheckIcon className="size-4" />
                    </span>
                  ) : (
                    hasChildren(tree, option.value) && (
                      <span className={OPTION_OPENS}>
                        <ChevronRightIcon className="size-4" />
                      </span>
                    )
                  )}
                </Combobox.Item>
              )}
            </Combobox.List>
          </Combobox.Popup>
        </Combobox.Positioner>
      </Combobox.Portal>
    </Combobox.Root>
  )
}

/**
 * A pill in a page's header naming the choice, opening a select's card. It is read out as what
 * it chooses, then the choice (Labels.named): a combobox takes no name from what it shows.
 */
function PillTrigger(props: { 'aria-label': string; label: string }) {
  const labels = useLabels()
  return (
    <Combobox.Trigger aria-label={labels.named(props['aria-label'], props.label)} className={PILL_TRIGGER}>
      <PillFace label={props.label} />
    </Combobox.Trigger>
  )
}
