import { Autocomplete } from '@base-ui/react/autocomplete'
import { Dialog as BaseDialog } from '@base-ui/react/dialog'
import { useId, useRef } from 'react'

import type { CommandGroup, CommandItem, CommandPaletteProps } from '../contract/command'
import { CommandPaletteRoot, openInTab, resultCount, resultProps } from '../contract/command'
import { useLabels } from '../contract/labels'
import { useOverlayParts } from '../contract/overlay'
import { SearchStatus } from '../contract/search'
import { ArrowRightIcon, ChevronRightIcon, CloseIcon } from './icons'
import { Kbd } from './kbd'
import { ScrollArea } from './scroll-area'
import { Highlight, SearchField, SearchSkeleton } from './search'

// The contract's command palette, as Laper's docs search (EP, opened by its Pne and Nne): the
// search's row at the head, what it found under it, each result led by its icon in the grey
// where it has one and by its group's name, and a foot saying what to do and naming the keys
// ("Enter to select, Esc to close").

/**
 * Laper's palette, hung in Base UI's dialog viewport from the top it has centred at its
 * tallest, so the field stays where it is as what was found grows and shrinks under it (D123):
 * what was found last stays, faded, until the next answer comes (D33). Its groups are named in
 * each result, "Guides ›" before the title, as Laper's are, and to assistive technology by the
 * group. On a phone it takes the whole screen, with its close button, and the foot, naming keys
 * a phone has none of, is left out (D32).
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
        <BaseDialog.Backdrop className="fixed inset-0 z-(--layer-modal) bg-command-scrim transition-opacity duration-(--duration-fast) ease-standard starting:opacity-0 data-ending-style:opacity-0" />
        {/* A press on it, round the card, is a press outside the palette. */}
        <BaseDialog.Viewport className="fixed inset-0 z-(--layer-modal) flex items-start justify-center pt-(--command-top) max-md:pt-0">
          <BaseDialog.Popup
            {...popup}
            aria-label={props['aria-label']}
            // The field, however it opened: opened by a touch, Base UI would focus the card and leave the keyboard down.
            initialFocus={input}
            className="flex w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-2xl border border-line bg-page text-ink shadow-xl outline-none transition-[opacity,scale] duration-(--duration-fast) ease-standard starting:scale-90 starting:opacity-0 data-ending-style:scale-90 data-ending-style:opacity-0 max-md:size-full max-md:max-w-none max-md:rounded-none max-md:border-0"
          >
            <CommandPaletteRoot
              term={term}
              onTermChange={props.onTermChange}
              groups={groups}
              onOpenChange={onOpenChange}
            >
              <SearchField
                look="palette"
                input={<Autocomplete.Input ref={input} />}
                inputProps={{
                  'aria-label': props['aria-label'],
                  'aria-describedby': keysNote,
                  placeholder: props.placeholder,
                  enterKeyHint: 'go',
                  onKeyDown: openInTab,
                }}
                end={
                  <BaseDialog.Close
                    aria-label={labels.close}
                    className="flex cursor-pointer rounded-md p-1 transition-colors duration-(--duration-fast) ease-standard hover:text-ink"
                  >
                    <CloseIcon className="size-4" />
                  </BaseDialog.Close>
                }
              />
              <ScrollArea
                scrollRestoration
                className="max-h-(--command-list-height) border-t border-line max-md:max-h-none max-md:flex-1"
              >
                <div className="p-2">
                  <Autocomplete.Status className="sr-only">
                    <SearchStatus searching={searching} found={resultCount(groups)} />
                  </Autocomplete.Status>
                  <Autocomplete.Empty>
                    {searching ? (
                      <SearchSkeleton />
                    ) : (
                      <p className="p-8 text-center text-caption text-ink-2">{typed ? props.empty : props.hint}</p>
                    )}
                  </Autocomplete.Empty>
                  <Autocomplete.List
                    aria-busy={searching || undefined}
                    className="transition-opacity duration-(--duration-fast) ease-standard empty:hidden aria-busy:opacity-60"
                  >
                    {(group: CommandGroup) => (
                      <Autocomplete.Group key={group.key} items={group.items} className="mb-0.5 last:mb-0">
                        <Autocomplete.GroupLabel className="sr-only">{group.label}</Autocomplete.GroupLabel>
                        <Autocomplete.Collection>
                          {(item: CommandItem) => (
                            <Autocomplete.Item
                              key={item.key}
                              {...resultProps(item, onOpenChange)}
                              className="popup-item group/item flex w-full items-center gap-3 px-2 py-1.5 not-last:mb-0.5"
                            >
                              {item.icon && (
                                <span
                                  aria-hidden="true"
                                  className="flex shrink-0 items-center text-ink-2 [&>svg]:size-4"
                                >
                                  {item.icon}
                                </span>
                              )}
                              <span className="flex min-w-0 flex-1 flex-wrap items-center gap-x-2">
                                {/* The group drawn, not written: it is said once, by the group, and the result's name stays its own. */}
                                <span
                                  aria-hidden="true"
                                  data-group={group.label}
                                  className="flex shrink-0 items-center gap-2 text-caption text-ink-2 before:content-[attr(data-group)]"
                                >
                                  <ChevronRightIcon className="size-3.5" />
                                </span>
                                <span className="text-body wrap-anywhere">
                                  <Highlight text={item.title} term={term} />
                                </span>
                                {item.description && (
                                  <>
                                    <span className="shrink-0 text-heading leading-6 text-ink-2">—</span>
                                    <span className="text-caption text-ink-2 wrap-anywhere">
                                      <Highlight text={item.description} term={term} />
                                    </span>
                                  </>
                                )}
                              </span>
                              <ArrowRightIcon className="size-4 shrink-0 text-ink-2 opacity-0 transition-opacity duration-(--duration-fast) ease-standard group-data-highlighted/item:opacity-100" />
                            </Autocomplete.Item>
                          )}
                        </Autocomplete.Collection>
                      </Autocomplete.Group>
                    )}
                  </Autocomplete.List>
                </div>
              </ScrollArea>
              <div className="flex items-center justify-between gap-4 border-t border-line bg-command-foot px-4 py-2 text-caption text-ink-2 max-md:hidden">
                <span id={keysNote} className="sr-only">
                  {labels.paletteKeys}
                </span>
                <span aria-hidden="true" className="truncate">
                  {props.hint}
                </span>
                <span aria-hidden="true" className="flex shrink-0 items-center gap-2">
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
