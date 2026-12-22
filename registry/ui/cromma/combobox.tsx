import { Combobox as BaseCombobox } from '@base-ui/react/combobox'
import { clsx } from 'clsx'
import { useRef } from 'react'

import { clearKeys } from '../contract/clearable'
import type { ComboboxOption, ComboboxProps } from '../contract/combobox'
import { ComboboxRoot } from '../contract/combobox'
import { useLabels } from '../contract/labels'
import { SearchStatus } from '../contract/search'
import { ClearButton } from './clear-button'
import { ChevronDownGlyph, SearchGlyph, TickGlyph } from './glyphs'
import { InputStack } from './input'
import { OptionWords } from './listbox'
import { PopupAlign } from './popup-align'
import { PopupArea } from './popup-area'
import { Spinner } from './spinner'
import { triggerBox } from './trigger'
import { Truncate, TruncateTrigger } from './truncate'

// Choosing one of many, by searching for it, as CrommaCode's settings choose a font: the key a
// choice is shown on (styles/cromma/parts/trigger.css), and under it a card headed by the search,
// the focus in it, ruled off from what was found (listbox.css and
// styles/cromma/components/combobox.css), each option's line under its label.

/**
 * Brings the chosen option to the list's middle as the card opens: Base UI highlights it there,
 * but scrolls a list only as the keys move through it. A frame on, once the card is placed and as
 * wide as it stands, its rows are as tall as they are to be.
 */
function showChosen(area: HTMLElement | null) {
  const frame = requestAnimationFrame(() => {
    const chosen = area?.querySelector<HTMLElement>('[data-selected]')
    if (!area || !chosen) return
    const from = chosen.getBoundingClientRect().top - area.getBoundingClientRect().top
    area.scrollTop += from - (area.clientHeight - chosen.offsetHeight) / 2
  })
  return () => cancelAnimationFrame(frame)
}

/**
 * A choice from a search. The trigger shows the chosen option; pressed, it opens the card with
 * the focus in its search, whose text goes to `onTermChange`, its owner answering with
 * `options`, `searching` while they are on their way. The chosen option is ticked.
 */
export function Combobox(props: ComboboxProps) {
  const labels = useLabels()
  const box = useRef<HTMLSpanElement>(null)
  const { value, options, onTermChange, onValueChange, searching = false, clearable = false, disabled = false } = props
  const canClear = clearable && value !== null && !disabled
  const label = props['aria-label']
  const searchPlaceholder = props.searchPlaceholder ?? props.placeholder
  return (
    <ComboboxRoot
      options={options}
      value={value}
      onValueChange={onValueChange}
      onTermChange={onTermChange}
      disabled={disabled}
      name={props.name}
    >
      <span ref={box} className={clsx(triggerBox('md', canClear), props.className)}>
        <TruncateTrigger>
          <BaseCombobox.Trigger
            aria-label={label}
            {...clearKeys(canClear, () => onValueChange(null))}
            className="cromma-trigger-control"
          >
            <span className="cromma-trigger-value" data-placeholder={value === null || undefined}>
              <Truncate>
                <BaseCombobox.Value placeholder={props.placeholder} />
              </Truncate>
            </span>
            <BaseCombobox.Icon className="cromma-trigger-chevron">
              <ChevronDownGlyph />
            </BaseCombobox.Icon>
          </BaseCombobox.Trigger>
        </TruncateTrigger>
        {canClear && (
          // Beside the trigger, not in it, as a button may not hold another.
          <ClearButton render={<BaseCombobox.Clear />} className="cromma-trigger-clear" />
        )}
      </span>
      <BaseCombobox.Portal>
        <PopupAlign box={box}>
          {(align) => (
            <BaseCombobox.Positioner side="bottom" align={align} sideOffset={5} className="cromma-listbox-positioner">
              <BaseCombobox.Popup
                aria-label={label}
                className="cromma-menu-surface cromma-listbox cromma-combobox-popup"
              >
                <div className="cromma-combobox-head">
                  <div className="cromma-combobox-search">
                    <span className="cromma-combobox-glass">
                      <SearchGlyph />
                    </span>
                    <InputStack placeholder={searchPlaceholder}>
                      <BaseCombobox.Input
                        aria-label={label && labels.searchFor(label)}
                        placeholder={searchPlaceholder}
                        className="cromma-input-control"
                      />
                    </InputStack>
                    {searching && <Spinner size="sm" />}
                  </div>
                </div>
                <BaseCombobox.Status className="sr-only">
                  <SearchStatus searching={searching} found={options.length} />
                </BaseCombobox.Status>
                <BaseCombobox.Empty className="cromma-listbox-empty">
                  {/* The status says it is searching; this line shows it, where nothing is listed yet. */}
                  {searching ? <span aria-hidden="true">{labels.searching}</span> : props.empty}
                </BaseCombobox.Empty>
                <PopupArea ref={showChosen} className="cromma-combobox-area">
                  <BaseCombobox.List aria-busy={searching || undefined} className="cromma-listbox-list">
                    {(option: ComboboxOption) => (
                      <BaseCombobox.Item key={option.value} value={option} className="cromma-listbox-item">
                        <OptionWords label={option.label} detail={option.detail} />
                        <BaseCombobox.ItemIndicator className="cromma-listbox-item-tick">
                          <TickGlyph />
                        </BaseCombobox.ItemIndicator>
                      </BaseCombobox.Item>
                    )}
                  </BaseCombobox.List>
                </PopupArea>
              </BaseCombobox.Popup>
            </BaseCombobox.Positioner>
          )}
        </PopupAlign>
      </BaseCombobox.Portal>
    </ComboboxRoot>
  )
}
