import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { ArrowUpDown, CornerDownLeft } from 'lucide-react'
import { useId, useRef } from 'react'

import type { CommandGroup, CommandItem, CommandPaletteProps } from '../contract/command'
import { CommandPaletteRoot, openInTab, resultCount, resultProps } from '../contract/command'
import { useLabels } from '../contract/labels'
import { useOverlayParts } from '../contract/overlay'
import { useScrollName } from '../contract/scroll-area'
import { SearchStatus } from '../contract/search'
import { InputStack } from './input'
import { Tag } from './tag'

// The command palette, drawn by styles/wren/components/command.css: a card on the raised
// surface hung from 15% down the window over a black mask, the field typed into at its head
// with the key that closes it, the results under it in groups, each its icon (16px in a 20px
// box), its title and the line on it under the title, and a foot naming the keys that open and
// move. While an answer is on its way, what was found last stays, faded, until it comes; where
// nothing has been found yet, rows of placeholder stand in the results' place.

/** The rows of placeholder shown while the first answer is on its way, each a little wider than the last, as the source's. */
const PLACEHOLDERS = [1, 2, 3]

function Placeholders() {
  return (
    <div aria-hidden="true">
      {PLACEHOLDERS.map((at) => (
        <div key={at} className="wren-command-item wren-command-placeholder">
          <span className="wren-command-bar wren-command-bar-icon" />
          <span className="wren-command-details">
            <span className="wren-command-bar" style={{ width: `${60 + at * 10}%` }} />
            <span className="wren-command-bar wren-command-bar-line" style={{ width: `${40 + at * 5}%` }} />
          </span>
        </div>
      ))}
    </div>
  )
}

export function CommandPalette(props: CommandPaletteProps) {
  const labels = useLabels()
  const { onOpenChange, term, groups, searching } = props
  const { root, popup } = useOverlayParts(props)
  const keysNote = useId()
  const input = useRef<HTMLInputElement>(null)
  const typed = term.trim() !== ''
  const found = resultCount(groups)
  const scrollName = useScrollName()

  return (
    <BaseDialog.Root {...root}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="wren-command-backdrop" />
        <BaseDialog.Viewport className="wren-command-viewport">
          <BaseDialog.Popup {...popup} aria-label={props['aria-label']} initialFocus={input} className="wren-command">
            <CommandPaletteRoot
              term={term}
              onTermChange={props.onTermChange}
              groups={groups}
              onOpenChange={onOpenChange}
            >
              <div className="wren-command-head">
                <InputStack placeholder={props.placeholder}>
                  <Autocomplete.Input
                    ref={input}
                    aria-label={props['aria-label']}
                    aria-describedby={keysNote}
                    placeholder={props.placeholder}
                    enterKeyHint="go"
                    onKeyDown={openInTab}
                    className="wren-input-control"
                  />
                </InputStack>
                <Tag aria-hidden="true">ESC</Tag>
              </div>
              <div {...scrollName} className="wren-command-list">
                <Autocomplete.Status className="sr-only">
                  <SearchStatus searching={searching} found={found} />
                </Autocomplete.Status>
                <Autocomplete.Empty>
                  {searching ? (
                    <Placeholders />
                  ) : (
                    <p className="wren-command-empty">{typed ? props.empty : props.hint}</p>
                  )}
                </Autocomplete.Empty>
                <Autocomplete.List aria-busy={searching || undefined} className="wren-command-groups">
                  {(group: CommandGroup) => (
                    <Autocomplete.Group key={group.key} items={group.items}>
                      <Autocomplete.GroupLabel className="wren-command-heading">{group.label}</Autocomplete.GroupLabel>
                      <Autocomplete.Collection>
                        {(item: CommandItem) => (
                          <Autocomplete.Item
                            key={item.key}
                            {...resultProps(item, onOpenChange)}
                            className="wren-command-item"
                          >
                            {item.icon && (
                              <span aria-hidden="true" className="wren-command-icon">
                                {item.icon}
                              </span>
                            )}
                            <span className="wren-command-details">
                              <span className="wren-command-title">{item.title}</span>
                              {item.description && <span className="wren-command-description">{item.description}</span>}
                            </span>
                          </Autocomplete.Item>
                        )}
                      </Autocomplete.Collection>
                    </Autocomplete.Group>
                  )}
                </Autocomplete.List>
              </div>
              <div className="wren-command-foot">
                <span id={keysNote} className="sr-only">
                  {labels.paletteKeys}
                </span>
                <span aria-hidden="true" className="wren-command-key">
                  <CornerDownLeft />
                  {labels.paletteOpen}
                </span>
                <span aria-hidden="true" className="wren-command-key">
                  <ArrowUpDown />
                  {labels.paletteMove}
                </span>
              </div>
            </CommandPaletteRoot>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
