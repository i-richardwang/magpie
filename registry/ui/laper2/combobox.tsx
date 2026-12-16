import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { useMemo, useRef, useState } from 'react'

import { clearKeys } from '../contract/clearable'
import type { ComboboxOption, ComboboxProps as ContractProps } from '../contract/combobox'
import { ComboboxRoot } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { composing } from '../contract/typing'
import { ClearButton } from './clear-button'
import { ChevronBigDownGlyph, ChevronRightGlyph, TickGlyph } from './glyphs'
import { InputStack } from './input'
import { Kbd } from './kbd'
import { TriggerEnd } from './select'
import { Spinner } from './spinner'
import type { TreeOption } from './tree'
import { browsedLevel, hasChildren, pathTo, searchTree, treeOf } from './tree'
import { triggerBox } from './trigger'
import { Truncate, TruncateTrigger } from './truncate'

// Choosing one of many, by searching for it, on Laper's selector card (its script editor's
// pickers): the search a bare line at the card's head, ruled off under it, the focus in it; the
// key that takes the highlighted option under it; then what was found, each option's line under
// its label. Combobox is the contract's, opened from Laper's select's field or a header's pill
// (styles/laper2/parts/trigger.css); TreeSelect offers options lying within one another, browsed
// a level at a time or searched all at once, from a pill. The card is drawn by listbox.css and
// styles/laper2/components/combobox.css.

/** How many options a tree's search lists at most: more is a sign to type on. */
const FOUND_SHOWN = 50

/** In a form, as wide as its column: Laper's select's field showing the chosen option. */
interface FieldProps extends ContractProps {
  variant?: 'field' | undefined
  /**
   * While a choice is saved: the trigger holds it, takes no other and keeps the focus, busy,
   * Laper's loader in place of its chevron.
   */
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
 * The selector's key hint: what Enter does to the highlighted option. The sheet takes it away
 * while nothing is listed.
 */
function SelectorKey() {
  const labels = useLabels()
  return (
    <div aria-hidden="true" className="laper2-combobox-keys">
      <Kbd keys={['Enter']} />
      <span>{labels.choose}</span>
    </div>
  )
}

/**
 * Brings the chosen option to the list's middle as the card opens: Base UI highlights it there,
 * but scrolls a list only as the keys move through it, and the card's is a few rows tall.
 */
function showChosen(list: HTMLElement | null) {
  const chosen = list?.querySelector<HTMLElement>('[data-selected]')
  if (!list || !chosen) return
  const from = chosen.getBoundingClientRect().top - list.getBoundingClientRect().top
  list.scrollTop += from - (list.clientHeight - chosen.offsetHeight) / 2
}

/** The search at the card's head, a bare line, and what stands at its end. */
function SelectorSearch(props: {
  'aria-label': string | undefined
  placeholder: string | undefined
  onKeyDown?: React.KeyboardEventHandler<HTMLInputElement> | undefined
  children?: React.ReactNode | undefined
}) {
  return (
    <div className="laper2-combobox-search">
      <InputStack placeholder={props.placeholder}>
        <BaseCombobox.Input
          aria-label={props['aria-label']}
          placeholder={props.placeholder}
          onKeyDown={props.onKeyDown}
          className="laper2-input-control"
        />
      </InputStack>
      {props.children}
    </div>
  )
}

/**
 * A choice from a search. The trigger shows the chosen option; pressed, it opens the selector
 * card with the focus in its search, whose text goes to `onTermChange`, its owner answering
 * with `options`, `searching` while they are on their way. The chosen option is ticked.
 */
export function Combobox(props: ComboboxProps) {
  const labels = useLabels()
  const { value, options, onTermChange, onValueChange, searching = false, clearable = false, disabled = false } = props
  const pill = props.variant === 'pill'
  const loading = props.variant !== 'pill' && (props.loading ?? false)
  const canClear = clearable && value !== null && !disabled && !loading
  const label = props['aria-label']
  const searchPlaceholder = props.searchPlaceholder ?? props.placeholder
  const clearOnKeys = clearKeys(canClear, () => onValueChange(null))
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
      <span className={clsx(triggerBox('md', pill ? 'pill' : 'field', canClear && !pill), props.className)}>
        {pill ? (
          <PillTrigger aria-label={props['aria-label']} label={value?.label ?? props.placeholder} {...clearOnKeys} />
        ) : (
          <TruncateTrigger>
            <BaseCombobox.Trigger
              aria-label={label}
              aria-busy={loading || undefined}
              {...clearOnKeys}
              className="laper2-trigger-control"
            >
              <span className="laper2-trigger-value" data-placeholder={value === null || undefined}>
                <Truncate>
                  <BaseCombobox.Value placeholder={props.placeholder} />
                </Truncate>
              </span>
              <TriggerEnd look="field" loading={loading} icon={BaseCombobox.Icon} />
            </BaseCombobox.Trigger>
          </TruncateTrigger>
        )}
        {canClear && !pill && (
          // Beside the trigger, not in it, as a button may not hold another.
          <ClearButton render={<BaseCombobox.Clear />} className="laper2-trigger-clear" />
        )}
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner
          side="bottom"
          align={pill ? 'end' : 'start'}
          sideOffset={4}
          className="laper2-listbox-positioner"
        >
          <BaseCombobox.Popup
            aria-label={label}
            className="laper2-chassis laper2-menu-surface laper2-listbox laper2-combobox-popup"
          >
            <SelectorSearch aria-label={label && labels.searchFor(label)} placeholder={searchPlaceholder}>
              {searching ? <Spinner size="sm" /> : canClear && pill && <ClearButton render={<BaseCombobox.Clear />} />}
            </SelectorSearch>
            <SelectorKey />
            <BaseCombobox.Status className="sr-only">
              <SearchStatus searching={searching} found={options.length} />
            </BaseCombobox.Status>
            <BaseCombobox.Empty className="laper2-listbox-empty">
              {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
              {searching ? <span aria-hidden="true">{labels.searching}</span> : props.empty}
            </BaseCombobox.Empty>
            <BaseCombobox.List
              ref={showChosen}
              aria-busy={searching || undefined}
              className="laper2-listbox-list laper2-combobox-list"
            >
              {(option: ComboboxOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  className="laper2-listbox-item laper2-combobox-item"
                >
                  <span className="laper2-listbox-item-text">
                    <span className="laper2-listbox-item-label laper2-combobox-label">{option.label}</span>
                    {option.detail && <span className="laper2-listbox-item-detail">{option.detail}</span>}
                  </span>
                  <BaseCombobox.ItemIndicator className="laper2-combobox-tick">
                    <TickGlyph />
                  </BaseCombobox.ItemIndicator>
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
 * pill naming the choice by its path (Ontario · Toronto), opening the selector card: the search
 * at its head, the key that takes the highlighted option under it, and the options, lined up
 * with the pill's start. Browsed, the card lists a level: what lies in the choice, or beside it
 * where nothing does, under the path to it, each step of which (`root` the first) chooses what
 * it names; an option with options in it ends in a chevron. A choice applies at once; one with
 * options in it opens them, and one without closes the card. As Laper's selector, the card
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
  /** While the options are on their way: a line saying so in their place. */
  searching?: boolean | undefined
}) {
  const labels = useLabels()
  const { options, value, onValueChange, searching = false } = props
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
      <span className={triggerBox('md', 'pill')}>
        <PillTrigger aria-label={props['aria-label']} label={label} />
      </span>
      <BaseCombobox.Portal>
        <BaseCombobox.Positioner side="bottom" align="start" sideOffset={4} className="laper2-listbox-positioner">
          <BaseCombobox.Popup
            aria-label={props['aria-label']}
            className="laper2-chassis laper2-menu-surface laper2-listbox laper2-combobox-popup laper2-combobox-tree"
          >
            <SelectorSearch
              aria-label={labels.searchFor(props['aria-label'])}
              placeholder={props.searchPlaceholder}
              onKeyDown={(event) => {
                // A press, not a key held down, and none of a word being composed, which the term does not show yet.
                if (event.key !== 'Backspace' || term !== '' || !chosen || event.repeat || composing(event)) return
                choose(chosen.parent)
              }}
            >
              {searching ? <Spinner size="sm" /> : value !== null && <ClearButton render={<BaseCombobox.Clear />} />}
            </SelectorSearch>
            <SelectorKey />
            {!typed && level !== null && (
              <nav aria-label={labels.path} className="laper2-combobox-path">
                {/* One line: the steps above the level give way, cut short, before the level's own. */}
                {steps.map((step, index) => (
                  <span
                    key={step.value ?? ''}
                    className="laper2-combobox-step"
                    data-level={step.value === level || undefined}
                  >
                    {index > 0 && (
                      <span className="laper2-combobox-step-chevron">
                        <ChevronRightGlyph />
                      </span>
                    )}
                    {step.value === value ? (
                      <span aria-current="location" className="laper2-combobox-step-name">
                        {step.label}
                      </span>
                    ) : (
                      <button
                        type="button"
                        // The search keeps the focus, as a press on an option leaves it.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => choose(step.value)}
                        className="laper2-combobox-step-name"
                      >
                        {step.label}
                      </button>
                    )}
                  </span>
                ))}
              </nav>
            )}
            <BaseCombobox.Status className="sr-only">
              {(typed || searching) && (
                <SearchStatus searching={searching} found={items.length} listed={Math.min(items.length, FOUND_SHOWN)} />
              )}
            </BaseCombobox.Status>
            <BaseCombobox.Empty className="laper2-listbox-empty">
              {searching ? <span aria-hidden="true">{labels.searching}</span> : props.empty}
            </BaseCombobox.Empty>
            <BaseCombobox.List
              ref={showChosen}
              aria-busy={searching || undefined}
              className="laper2-listbox-list laper2-combobox-list"
            >
              {(option: TreeOption) => (
                <BaseCombobox.Item
                  key={option.value}
                  value={option}
                  className="laper2-listbox-item laper2-combobox-item"
                >
                  {/* Its path read first, as the pill names a choice; drawn under its label, as the selector's line. */}
                  <span className="laper2-listbox-item-text laper2-combobox-found">
                    {typed && option.parent !== null && (
                      <span className="laper2-listbox-item-detail laper2-combobox-found-path">
                        {pathTo(tree, option.parent).map((step, index) => (
                          <span key={step.value} className="laper2-combobox-step">
                            {index > 0 && (
                              <span className="laper2-combobox-step-chevron">
                                <ChevronRightGlyph />
                              </span>
                            )}
                            {step.label}
                          </span>
                        ))}
                      </span>
                    )}
                    <span className="laper2-listbox-item-label laper2-combobox-label">{option.label}</span>
                  </span>
                  {hasChildren(tree, option.value) && (
                    <span className="laper2-combobox-opens">
                      <ChevronRightGlyph />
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
 * The header's pill naming the choice, opening the selector card. It is read out as what it
 * chooses, then the choice (Labels.named): a combobox takes no name from what it shows.
 */
function PillTrigger(props: BaseCombobox.Trigger.Props & { 'aria-label': string; label: string }) {
  const labels = useLabels()
  const { 'aria-label': what, label, ...rest } = props
  return (
    <TruncateTrigger>
      <BaseCombobox.Trigger {...rest} aria-label={labels.named(what, label)} className="laper2-trigger-control">
        <span className="laper2-trigger-value">
          <Truncate>{label}</Truncate>
        </span>
        <span className="laper2-trigger-chevron">
          <ChevronBigDownGlyph />
        </span>
      </BaseCombobox.Trigger>
    </TruncateTrigger>
  )
}
