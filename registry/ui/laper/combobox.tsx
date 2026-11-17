import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { useMemo, useRef, useState } from 'react'

import type { ComboboxOption, ComboboxProps as ContractProps } from '../contract/combobox'
import { clearKeys } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { CheckIcon, ChevronDownIcon, ChevronRightIcon } from './icons'
import { Kbd } from './indicator'
import { FIELD_INPUT } from './input'
import { PILL_TRIGGER, PillFace } from './pill'
import { OPTION, OPTION_CHECK, OPTION_LIST, OPTION_OPENS, POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { Highlight, SearchClear, SearchField, SearchSkeleton, SearchSpinner, SearchStatus } from './search'
import { Spinner } from './spinner'
import type { TreeOption } from './tree'
import { browsedLevel, hasChildren, pathTo, searchTree, treeOf } from './tree'

// Choosing one of many, by searching for it: Base UI's Combobox, its search inside the card it
// opens, for a choice that is kept (where what is searched for is opened rather than chosen,
// the command palette's Autocomplete is the one). Combobox is the contract's, drawn as Laper's
// selector card (mention-kit): its search at the head, the key that takes the highlighted
// option under it, and what was found; TreeSelect offers options lying within one another,
// browsed a level at a time or searched all at once.

/** How many options a tree's search lists at most: more is a sign to type on. */
const FOUND_SHOWN = 50

/** In a form, as wide as its column: a field showing the chosen option, as Laper's select's trigger is. */
interface FieldProps extends ContractProps {
  variant?: 'field'
  /** While a choice is saved: the trigger holds it, takes no other, fades as a disabled one does and shows a spinner. */
  loading?: boolean
}

/** In a page's header: a pill naming the choice. */
interface PillProps extends ContractProps {
  variant: 'pill'
  /** What the pill and its search are read out as. */
  'aria-label': string
  /** The pill's label while nothing is chosen. */
  placeholder: string
}

/** The contract's Combobox, its trigger a field or a pill. */
export type ComboboxProps = FieldProps | PillProps

/**
 * The trigger in a form: Laper's select's (WN), resting on a fainter edge than its inputs,
 * its chevron 16px in the ink at half strength. Room is kept before the chevron for the
 * button that empties a clearable choice.
 */
const FIELD_TRIGGER = `group flex cursor-default items-center justify-between gap-2 text-left text-ink select-none ${FIELD_INPUT} border-line-soft`

/**
 * An option, as the selector's rows are (ln): 12px on 8px corners, its label in medium weight
 * over its line in the secondary ink, the brand's tint under the one the keys or the pointer
 * are on, and the accent's grey under the pointer elsewhere. Laper marks no chosen row: the
 * card opens with it highlighted.
 */
const SELECTOR_OPTION =
  'flex w-full cursor-default flex-col items-start rounded-lg px-2.5 py-2 text-left outline-none select-none transition-colors duration-(--duration-fast) ease-standard not-data-highlighted:hover:bg-hover data-highlighted:bg-brand/10'

/**
 * A choice from a search. The trigger shows the chosen option; pressed, it opens Laper's
 * selector card with the focus in its search, which searches through `onSearch`, its owner
 * answering with `options`, `searching` while they are on their way.
 */
export function Combobox(props: ComboboxProps) {
  const labels = useLabels()
  const { value, options, onSearch, onValueChange, searching = false, clearable = false, disabled = false } = props
  const loading = props.variant !== 'pill' && (props.loading ?? false)
  const pill = props.variant === 'pill'
  const canClear = clearable && value !== null && !disabled && !loading
  const label = props['aria-label']
  const clear = <SearchClear render={<BaseCombobox.Clear />} />
  return (
    <BaseCombobox.Root
      items={options}
      value={value}
      onValueChange={(next) => onValueChange(next)}
      onInputValueChange={(typed, { reason }) => {
        // Typing searches, and so does the search emptied, by Clear or as the card closes.
        if (reason === 'input-change' || reason === 'input-clear' || reason === 'clear-press') onSearch(typed)
      }}
      itemToStringLabel={(option: ComboboxOption) => option.label}
      itemToStringValue={(option: ComboboxOption) => option.value}
      isItemEqualToValue={(option, chosen) => option.value === chosen.value}
      filter={null}
      autoHighlight
      disabled={disabled || loading}
      name={props.name}
    >
      <span className={`relative ${pill ? 'flex w-fit' : 'block'} ${props.className ?? ''}`}>
        <BaseCombobox.Trigger
          aria-label={label}
          aria-busy={loading || undefined}
          {...clearKeys(canClear, () => onValueChange(null))}
          className={
            pill
              ? PILL_TRIGGER
              : `${FIELD_TRIGGER} ${loading ? '' : 'data-disabled:cursor-not-allowed data-disabled:opacity-60'}`
          }
        >
          {pill ? (
            <PillFace label={value?.label ?? props.placeholder} />
          ) : (
            <>
              <span className={`min-w-0 flex-1 truncate ${value ? '' : 'text-ink-2'} ${canClear ? 'mr-7' : ''}`}>
                <BaseCombobox.Value placeholder={props.placeholder} />
              </span>
              {loading ? (
                <span className="flex shrink-0 text-ink-3">
                  <Spinner />
                </span>
              ) : (
                <BaseCombobox.Icon className="flex shrink-0 opacity-50">
                  <ChevronDownIcon className="size-4" />
                </BaseCombobox.Icon>
              )}
            </>
          )}
        </BaseCombobox.Trigger>
        {/* Beside the trigger, as a button may not hold another: for a pointer; the keyboard clears from the trigger. */}
        {canClear && !pill && <span className="absolute inset-y-0 right-9 flex items-center text-ink-3">{clear}</span>}
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={POPUP_OFFSET} align={pill ? 'end' : 'start'} className={POPUP_LAYER}>
          <BaseCombobox.Popup
            aria-label={label}
            aria-busy={searching || undefined}
            className={`${POPUP_CARD} flex max-h-[min(var(--available-height),15rem)] w-56 min-w-(--anchor-width) flex-col`}
          >
            {/* At most 240px tall, as Laper's card is; the list under the search and the key shrinks to fit, the two staying in view. */}
            <div className="mb-1 flex h-9 shrink-0 items-center border-b border-line/30">
              <BaseCombobox.Input
                aria-label={label && labels.searchFor(label)}
                placeholder={props.searchPlaceholder ?? props.placeholder}
                className="h-full min-w-0 flex-1 bg-transparent px-3 text-ink outline-none placeholder:text-ink-2"
              />
              {searching ? <SearchSpinner /> : canClear && pill && clear}
            </div>
            {/* The selector's key hint (kn): what Enter does to the highlighted option. */}
            <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-ink-2/60">
              <Kbd keys={['Enter']} />
              <span>{labels.choose}</span>
            </div>
            <BaseCombobox.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseCombobox.Status>
            <BaseCombobox.Empty>
              {searching ? <SearchSkeleton /> : <p className="px-2.5 py-2 text-ink-2">{props.empty}</p>}
            </BaseCombobox.Empty>
            <BaseCombobox.List
              aria-busy={searching}
              className="flex max-h-50 min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60"
            >
              {(option: ComboboxOption) => (
                <BaseCombobox.Item key={option.value} value={option} className={SELECTOR_OPTION}>
                  <span className="max-w-full truncate font-medium text-ink">{option.label}</span>
                  {option.detail && <span className="max-w-full truncate text-ink-2">{option.detail}</span>}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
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
    <BaseCombobox.Root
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
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={POPUP_OFFSET} align="end" className={POPUP_LAYER}>
          <BaseCombobox.Popup aria-label={props['aria-label']} className={`${POPUP_CARD} w-80`}>
            <SearchField
              look="popup"
              input={<BaseCombobox.Input />}
              inputProps={{
                'aria-label': labels.searchFor(props['aria-label']),
                placeholder: props.hint,
                onKeyDown: (event) => {
                  if (event.key === 'Backspace' && term === '' && chosen) choose(chosen.parent)
                },
              }}
              end={value !== null && <SearchClear render={<BaseCombobox.Clear />} />}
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
            <BaseCombobox.Status className="sr-only">
              {typed && <SearchStatus found={items.length} listed={Math.min(items.length, FOUND_SHOWN)} />}
            </BaseCombobox.Status>
            <BaseCombobox.Empty>
              {props.pending ? <SearchSkeleton /> : <p className="p-2 text-ink-2">{props.empty}</p>}
            </BaseCombobox.Empty>
            <BaseCombobox.List className={`${OPTION_LIST} empty:hidden`}>
              {(option: TreeOption) => (
                <BaseCombobox.Item key={option.value} value={option} className={OPTION}>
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
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </BaseCombobox.Root>
  )
}

/**
 * A pill in a page's header naming the choice, opening a select's card. It is read out as what
 * it chooses, then the choice (Labels.named): a combobox takes no name from what it shows.
 */
function PillTrigger(props: { 'aria-label': string; label: string }) {
  const labels = useLabels()
  return (
    <BaseCombobox.Trigger aria-label={labels.named(props['aria-label'], props.label)} className={PILL_TRIGGER}>
      <PillFace label={props.label} />
    </BaseCombobox.Trigger>
  )
}
