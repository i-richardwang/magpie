import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { useMemo, useRef, useState } from 'react'

import { clearKeys } from '../contract/clearable'
import type { ComboboxOption, ComboboxProps as ContractProps } from '../contract/combobox'
import { ComboboxRoot } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { composing } from '../contract/typing'
import { ChevronRightIcon } from './icons'
import { FieldPlaceholder, PLACEHELD, PLACEHOLDER_STACK } from './input'
import { Kbd } from './kbd'
import { PILL_TRIGGER, PillFace } from './pill'
import { POPUP_CARD, POPUP_LAYER, POPUP_OFFSET } from './popup'
import { ClearButton, SearchSkeleton, SearchSpinner } from './search'
import { FIELD_TRIGGERS, TriggerEnd, triggerClass } from './select'
import type { TreeOption } from './tree'
import { browsedLevel, hasChildren, pathTo, searchTree, treeOf } from './tree'
import { Truncate, TruncateTrigger } from './truncate'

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
  variant?: 'field' | undefined
  /** While a choice is saved: the trigger holds it, takes no other and keeps the focus, busy, faded as a disabled one is, a spinner in place of its chevron. */
  loading?: boolean | undefined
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
 * An option, as the selector's rows are (ln): 12px on 8px corners, its label in medium weight
 * over its line in the secondary ink, the brand's tint under the one the keys or the pointer
 * are on, and the accent's grey under the pointer elsewhere. Laper marks no chosen row: the
 * card opens with it highlighted.
 */
const SELECTOR_OPTION =
  'flex w-full cursor-default flex-col items-start rounded-lg px-2.5 py-2 text-left outline-none select-none transition-colors duration-(--duration-fast) ease-standard not-data-highlighted:hover:bg-hover data-highlighted:bg-brand/10'

/**
 * The selector's card (Xr, jn): its own width whatever its trigger's, as Laper's is under a
 * chip, and at most 240px tall, the list under the search and the key shrinking to fit so the
 * two stay in view. A Combobox's is Laper's 224px; a TreeSelect's 288px, so the path over its
 * level reads whole.
 */
const SELECTOR_CARD = `${POPUP_CARD} flex max-h-[min(var(--available-height),15rem)] flex-col`
/** The search at its head: 36px tall, borderless, over a faint line. */
const SELECTOR_SEARCH = 'mb-1 flex h-9 shrink-0 items-center border-b border-line/30'
const SELECTOR_INPUT = `h-full w-full min-w-0 bg-transparent px-3 text-ellipsis text-ink outline-none ${PLACEHELD}`
/** What holds the search and its placeholder, drawn over it (FieldPlaceholder). */
const SELECTOR_FIELD = `${PLACEHOLDER_STACK} h-full min-w-0 flex-1`
/** The list of what was found, 200px tall at most, fading while the next is on its way. */
const SELECTOR_LIST =
  'flex max-h-50 min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60'

/** The selector's key hint (kn): what Enter does to the highlighted option. */
function SelectorKey() {
  const labels = useLabels()
  return (
    <div aria-hidden="true" className="flex shrink-0 items-center gap-1.5 px-2.5 py-1.5 text-ink-2/60">
      <Kbd keys={['Enter']} />
      <span>{labels.choose}</span>
    </div>
  )
}

/**
 * A choice from a search. The trigger shows the chosen option; pressed, it opens Laper's
 * selector card with the focus in its search, whose text goes to `onTermChange`, its owner
 * answering with `options`, `searching` while they are on their way.
 */
export function Combobox(props: ComboboxProps) {
  const labels = useLabels()
  const { value, options, onTermChange, onValueChange, searching = false, clearable = false, disabled = false } = props
  const loading = props.variant !== 'pill' && (props.loading ?? false)
  const pill = props.variant === 'pill'
  const canClear = clearable && value !== null && !disabled && !loading
  const label = props['aria-label']
  const clearOnKeys = clearKeys(canClear, () => onValueChange(null))
  const clear = <ClearButton render={<BaseCombobox.Clear />} />
  return (
    <ComboboxRoot
      options={options}
      value={value}
      onValueChange={onValueChange}
      onTermChange={onTermChange}
      disabled={disabled}
      readOnly={loading}
      name={props.name}
    >
      <span className={`relative ${pill ? 'flex own:w-fit' : 'block'} ${props.className ?? ''}`}>
        {pill ? (
          <PillTrigger aria-label={props['aria-label']} label={value?.label ?? props.placeholder} {...clearOnKeys} />
        ) : (
          <TruncateTrigger>
            <BaseCombobox.Trigger
              aria-label={label}
              aria-busy={loading || undefined}
              {...clearOnKeys}
              className={triggerClass(FIELD_TRIGGERS.md)}
            >
              {/* Room is kept before the chevron for the button that empties a clearable choice, whether or not it shows. */}
              <span className={`min-w-0 flex-1 ${value ? '' : 'text-ink-2'} ${clearable ? 'mr-7' : ''}`}>
                <Truncate>
                  <BaseCombobox.Value placeholder={props.placeholder} />
                </Truncate>
              </span>
              <TriggerEnd variant="field" loading={loading} icon={BaseCombobox.Icon} />
            </BaseCombobox.Trigger>
          </TruncateTrigger>
        )}
        {/* Beside the trigger, as a button may not hold another: for a pointer; the keyboard clears from the trigger. */}
        {canClear && !pill && <span className="absolute inset-y-0 right-9 flex items-center text-ink-3">{clear}</span>}
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner sideOffset={POPUP_OFFSET} align={pill ? 'end' : 'start'} className={POPUP_LAYER}>
          <BaseCombobox.Popup aria-label={label} className={`${SELECTOR_CARD} w-56`}>
            <div className={SELECTOR_SEARCH}>
              <span className={SELECTOR_FIELD}>
                <BaseCombobox.Input
                  aria-label={label && labels.searchFor(label)}
                  placeholder={props.searchPlaceholder ?? props.placeholder}
                  className={SELECTOR_INPUT}
                />
                <FieldPlaceholder text={props.searchPlaceholder ?? props.placeholder} className="px-3 text-ink-2" />
              </span>
              {searching ? <SearchSpinner /> : canClear && pill && clear}
            </div>
            <SelectorKey />
            <BaseCombobox.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseCombobox.Status>
            <BaseCombobox.Empty>
              {searching ? <SearchSkeleton /> : <p className="px-2.5 py-2 text-ink-2">{props.empty}</p>}
            </BaseCombobox.Empty>
            <BaseCombobox.List aria-busy={searching || undefined} className={SELECTOR_LIST}>
              {(option: ComboboxOption) => (
                <BaseCombobox.Item key={option.value} value={option} className={SELECTOR_OPTION}>
                  <span className="max-w-full font-medium text-ink wrap-anywhere">{option.label}</span>
                  {option.detail && <span className="max-w-full text-ink-2 wrap-anywhere">{option.detail}</span>}
                </BaseCombobox.Item>
              )}
            </BaseCombobox.List>
          </BaseCombobox.Popup>
        </BaseCombobox.Positioner>
      </BaseCombobox.Portal>
    </ComboboxRoot>
  )
}

/**
 * A choice among options lying within one another (a country, its states, their cities), as a
 * pill naming the choice by its path (Ontario · Toronto), opening the Combobox's selector card:
 * the search at its head, the key that takes the highlighted option under it, and the options,
 * lined up with the pill's start as Laper's selector is with its chip's.
 * Browsed, the card lists a level: what lies in the choice, or beside it where nothing does,
 * under the path to it, each step of which (`root` the first) chooses what it names; an option
 * with options in it ends in a chevron. A choice applies at once; one with options in it opens
 * them, and one without closes the card. As Laper's selector, the card marks no chosen row: it
 * opens with the choice highlighted. Typed into, the card lists every level's options holding
 * what is typed, each over its path, the first highlighted so Enter takes it; past
 * `FOUND_SHOWN` of them, the shallowest. Backspace in the empty search chooses what the choice
 * lies in, a level for each press.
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
  /** What the empty search shows: what to search by. */
  searchPlaceholder: string
  /** What the list says in place of options it does not have: that the search found nothing, or that they could not be read. */
  empty: string
  /** While the options are on their way: skeletons in their place. */
  searching?: boolean | undefined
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
        <BaseCombobox.Positioner sideOffset={POPUP_OFFSET} align="start" className={POPUP_LAYER}>
          <BaseCombobox.Popup aria-label={props['aria-label']} className={`${SELECTOR_CARD} w-72`}>
            <div className={SELECTOR_SEARCH}>
              <span className={SELECTOR_FIELD}>
                <BaseCombobox.Input
                  aria-label={labels.searchFor(props['aria-label'])}
                  placeholder={props.searchPlaceholder}
                  onKeyDown={(event) => {
                    // A press, not a key held down, and none of a word being composed, which the term does not show yet.
                    if (event.key !== 'Backspace' || term !== '' || !chosen || event.repeat || composing(event)) return
                    choose(chosen.parent)
                  }}
                  className={SELECTOR_INPUT}
                />
                <FieldPlaceholder text={props.searchPlaceholder} className="px-3 text-ink-2" />
              </span>
              {value !== null && <ClearButton render={<BaseCombobox.Clear />} />}
            </div>
            <SelectorKey />
            {!typed && level !== null && (
              <nav
                aria-label={labels.path}
                className="flex min-w-0 shrink-0 items-center gap-0.5 px-1.5 pb-1 text-ink-2"
              >
                {/* One line: the steps above the level give way, cut short, before the level's own. */}
                {steps.map((step, index) => (
                  <span
                    key={step.value ?? ''}
                    className={`flex min-w-0 items-center gap-0.5 ${step.value === level ? 'shrink-0' : ''}`}
                  >
                    {index > 0 && <ChevronRightIcon className="size-3 shrink-0 text-ink-3" />}
                    {step.value === value ? (
                      <span aria-current="location" className="truncate px-1 py-0.5 font-medium text-ink">
                        {step.label}
                      </span>
                    ) : (
                      <button
                        type="button"
                        // The search keeps the focus, as a press on an option leaves it.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose(step.value)}
                        className="min-w-0 cursor-default truncate rounded-md px-1 py-0.5 transition-colors duration-(--duration-fast) ease-standard hover:bg-hover hover:text-ink"
                      >
                        {step.label}
                      </button>
                    )}
                  </span>
                ))}
              </nav>
            )}
            <BaseCombobox.Status className="sr-only">
              {(typed || props.searching) && (
                <SearchStatus
                  searching={props.searching}
                  found={items.length}
                  listed={Math.min(items.length, FOUND_SHOWN)}
                />
              )}
            </BaseCombobox.Status>
            <BaseCombobox.Empty>
              {props.searching ? <SearchSkeleton /> : <p className="px-2.5 py-2 text-ink-2">{props.empty}</p>}
            </BaseCombobox.Empty>
            <BaseCombobox.List aria-busy={props.searching || undefined} className={SELECTOR_LIST}>
              {(option: TreeOption) => (
                <BaseCombobox.Item key={option.value} value={option} className={`relative ${SELECTOR_OPTION} pr-8`}>
                  {/* Its path read first, as the pill names a choice; drawn under its label, as the selector's line. */}
                  <span className="flex max-w-full min-w-0 flex-col-reverse items-start">
                    {typed && option.parent !== null && (
                      <span className="flex max-w-full min-w-0 flex-wrap items-center gap-0.5 text-ink-2">
                        {pathTo(tree, option.parent).map((step, index) => (
                          <span key={step.value} className="flex min-w-0 items-center gap-0.5">
                            {index > 0 && <ChevronRightIcon className="size-3 shrink-0 text-ink-3" />}
                            <span className="wrap-anywhere">{step.label}</span>
                          </span>
                        ))}
                      </span>
                    )}
                    <span className="max-w-full font-medium text-ink wrap-anywhere">{option.label}</span>
                  </span>
                  {hasChildren(tree, option.value) && (
                    <span className="absolute top-1/2 right-2 flex -translate-y-1/2 text-ink-3">
                      <ChevronRightIcon className="size-4" />
                    </span>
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
 * A pill in a page's header naming the choice, opening the selector's card. It is read out as
 * what it chooses, then the choice (Labels.named): a combobox takes no name from what it shows.
 */
function PillTrigger(props: BaseCombobox.Trigger.Props & { 'aria-label': string; label: string }) {
  const labels = useLabels()
  const { 'aria-label': what, label, ...rest } = props
  return (
    <TruncateTrigger>
      <BaseCombobox.Trigger {...rest} aria-label={labels.named(what, label)} className={PILL_TRIGGER}>
        <PillFace label={label} />
      </BaseCombobox.Trigger>
    </TruncateTrigger>
  )
}
