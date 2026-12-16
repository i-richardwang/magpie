import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useId, useRef } from 'react'

import type { CommandGroup, CommandItem, CommandPaletteProps } from '../contract/command'
import { CommandPaletteRoot, openInTab, resultCount, resultProps } from '../contract/command'
import { useLabels } from '../contract/labels'
import { useOverlayParts } from '../contract/overlay'
import { SearchStatus } from '../contract/search'
import { CrossGlyph, Glyph } from './glyphs'
import { InputStack } from './input'
import { Kbd } from './kbd'
import { ScrollArea } from './scroll-area'
import { Skeleton } from './skeleton'

// The command palette, drawn by styles/laper2/components/command.css: Laper's CommandPalette, a
// card on the menu surface over a veil of the ink, the field typed into at its head with its
// search glass and its close button, what was found under a line, in groups under their names,
// and a foot on the muted ground naming what can be found and the keys that open and close.
// It pops up from 90% as it opens, and back as it goes. While an answer is on its way, what was
// found last stays, faded, until it comes; where nothing has been found yet, rows of
// placeholder stand in its place.

/** Laper's search glass (search-default). */
const GLASS = 'm21 21-6.05-6.05m0 0a7 7 0 1 0-9.9-9.9 7 7 0 0 0 9.9 9.9Z'

/** Laper's arrow (arrow-right), at the highlighted result's end. */
const ARROW =
  'M15.17 6a30.2 30.2 0 0 1 5.62 5.406c.14.174.21.384.21.594m-5.83 6a30.2 30.2 0 0 0 5.62-5.406A.95.95 0 0 0 21 12m0 0H3'

/** The rows of placeholder shown while the first answer is on its way, four as Laper's. */
const PLACEHOLDERS = [1, 2, 3, 4]

function Placeholders() {
  return (
    <div aria-hidden="true" className="laper2-command-placeholders">
      {PLACEHOLDERS.map((at) => (
        <div key={at} className="laper2-command-placeholder">
          <Skeleton className="laper2-command-placeholder-bar" />
        </div>
      ))}
    </div>
  )
}

/**
 * `text` with each place `term` is found in it marked, as Laper marks what was searched for in a
 * result (its HighlightedText), case aside.
 */
function Highlight({ text, term }: { text: string; term: string }) {
  const sought = term.trim().toLowerCase()
  if (!sought) return text
  const parts: React.ReactNode[] = []
  const lower = text.toLowerCase()
  let from = 0
  for (let at = lower.indexOf(sought); at !== -1; at = lower.indexOf(sought, from)) {
    if (at > from) parts.push(text.slice(from, at))
    parts.push(
      <mark key={at} className="laper2-command-mark">
        {text.slice(at, at + sought.length)}
      </mark>,
    )
    from = at + sought.length
  }
  parts.push(text.slice(from))
  return parts
}

/**
 * Laper's palette, hung in Base UI's dialog viewport from the top it has, centred, at its
 * tallest, so the field stays where it is as what was found grows and shrinks under it.
 */
export function CommandPalette(props: CommandPaletteProps) {
  const labels = useLabels()
  const { onOpenChange, term, groups, searching } = props
  const { root, popup } = useOverlayParts(props)
  const keysNote = useId()
  const input = useRef<HTMLInputElement>(null)
  const typed = term.trim() !== ''

  return (
    <BaseDialog.Root {...root}>
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="laper2-command-backdrop" />
        <BaseDialog.Viewport className="laper2-command-viewport">
          <BaseDialog.Popup
            {...popup}
            aria-label={props['aria-label']}
            initialFocus={input}
            className="laper2-chassis laper2-menu-surface laper2-command"
          >
            <CommandPaletteRoot
              term={term}
              onTermChange={props.onTermChange}
              groups={groups}
              onOpenChange={onOpenChange}
            >
              <div className="laper2-command-head">
                <span className="laper2-command-glass">
                  <Glyph d={GLASS} />
                </span>
                <InputStack placeholder={props.placeholder}>
                  <Autocomplete.Input
                    ref={input}
                    aria-label={props['aria-label']}
                    aria-describedby={keysNote}
                    placeholder={props.placeholder}
                    enterKeyHint="go"
                    onKeyDown={openInTab}
                    className="laper2-input-control"
                  />
                </InputStack>
                <BaseDialog.Close aria-label={labels.close} className="laper2-command-close">
                  <CrossGlyph />
                </BaseDialog.Close>
              </div>
              <div className="laper2-command-body">
                <ScrollArea scrollRestoration className="laper2-command-list">
                  <div className="laper2-command-results">
                    <Autocomplete.Status className="sr-only">
                      <SearchStatus searching={searching} found={resultCount(groups)} />
                    </Autocomplete.Status>
                    <Autocomplete.Empty>
                      {searching ? (
                        <Placeholders />
                      ) : (
                        <p className="laper2-command-empty">{typed ? props.empty : props.hint}</p>
                      )}
                    </Autocomplete.Empty>
                    <Autocomplete.List aria-busy={searching || undefined} className="laper2-command-groups">
                      {(group: CommandGroup) => (
                        <Autocomplete.Group key={group.key} items={group.items} className="laper2-command-group">
                          <Autocomplete.GroupLabel className="laper2-command-heading">
                            {group.label}
                          </Autocomplete.GroupLabel>
                          <Autocomplete.Collection>
                            {(item: CommandItem) => (
                              <Autocomplete.Item
                                key={item.key}
                                {...resultProps(item, onOpenChange)}
                                className="laper2-command-item"
                              >
                                {item.icon && (
                                  <span aria-hidden="true" className="laper2-command-icon">
                                    {item.icon}
                                  </span>
                                )}
                                <span className="laper2-command-words">
                                  <span className="laper2-command-title">
                                    <Highlight text={item.title} term={term} />
                                  </span>
                                  {item.description && (
                                    <>
                                      <span aria-hidden="true" className="laper2-command-dash">
                                        —
                                      </span>
                                      <span className="laper2-command-description">{item.description}</span>
                                    </>
                                  )}
                                </span>
                                <span className="laper2-command-arrow">
                                  <Glyph d={ARROW} />
                                </span>
                              </Autocomplete.Item>
                            )}
                          </Autocomplete.Collection>
                        </Autocomplete.Group>
                      )}
                    </Autocomplete.List>
                  </div>
                </ScrollArea>
              </div>
              <div className="laper2-command-foot">
                <span id={keysNote} className="sr-only">
                  {labels.paletteKeys}
                </span>
                <span aria-hidden="true" className="laper2-command-hint">
                  {props.hint}
                </span>
                <span aria-hidden="true" className="laper2-command-keys">
                  <Kbd keys={['Enter']} />
                  {labels.paletteSelect}
                  <Kbd keys={['Escape']} />
                  {labels.paletteClose}
                </span>
              </div>
            </CommandPaletteRoot>
          </BaseDialog.Popup>
        </BaseDialog.Viewport>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  )
}
